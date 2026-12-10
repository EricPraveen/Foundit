package com.campusfind.features.matching;

import com.campusfind.common.event.MatchIdentifiedEvent;
import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.lostreport.LostReportStatus;
import com.campusfind.domain.matching.MatchDisplayStatus;
import com.campusfind.features.matching.dto.MatchResponse;
import com.campusfind.features.matching.dto.SafeMatchedFoundItem;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.ItemMatchEntity;
import com.campusfind.infrastructure.persistence.entity.LostReportEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.ItemMatchRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import java.time.Instant;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class MatchingService {

    private static final String REASONS_DELIMITER = "\n";

    private final ItemMatchRepository itemMatchRepository;
    private final LostReportRepository lostReportRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final RuleBasedMatchScorer scorer;
    private final ApplicationEventPublisher eventPublisher;

    public MatchingService(
            ItemMatchRepository itemMatchRepository,
            LostReportRepository lostReportRepository,
            FoundItemRepository foundItemRepository,
            ClaimRepository claimRepository,
            UserRepository userRepository,
            RuleBasedMatchScorer scorer,
            ApplicationEventPublisher eventPublisher) {
        this.itemMatchRepository = itemMatchRepository;
        this.lostReportRepository = lostReportRepository;
        this.foundItemRepository = foundItemRepository;
        this.claimRepository = claimRepository;
        this.userRepository = userRepository;
        this.scorer = scorer;
        this.eventPublisher = eventPublisher;
    }

    @Transactional
    public void matchForLostReport(LostReportEntity lostReport) {
        if (lostReport == null || lostReport.getStatus() != LostReportStatus.ACTIVE) {
            return;
        }
        List<FoundItemEntity> availableItems = foundItemRepository
                .findByAvailabilityStatusAndHandoverStatus(ItemAvailabilityStatus.AVAILABLE, HandoverStatus.CONFIRMED);
        for (FoundItemEntity foundItem : availableItems) {
            evaluateAndUpsert(lostReport, foundItem);
        }
    }

    @Transactional
    public void matchForFoundItem(FoundItemEntity foundItem) {
        if (foundItem == null
                || foundItem.getHandoverStatus() != HandoverStatus.CONFIRMED
                || foundItem.getAvailabilityStatus() != ItemAvailabilityStatus.AVAILABLE) {
            return;
        }
        List<LostReportEntity> activeReports = lostReportRepository.findByStatus(LostReportStatus.ACTIVE);
        for (LostReportEntity lostReport : activeReports) {
            evaluateAndUpsert(lostReport, foundItem);
        }
    }

    @Transactional
    public void reconcileMatchesForStudent(UserEntity student) {
        List<LostReportEntity> activeReports = lostReportRepository
                .findByStudentIdAndStatus(student.getId(), LostReportStatus.ACTIVE);
        if (activeReports.isEmpty()) {
            return;
        }
        List<FoundItemEntity> availableItems = foundItemRepository
                .findByAvailabilityStatusAndHandoverStatus(ItemAvailabilityStatus.AVAILABLE, HandoverStatus.CONFIRMED);
        if (availableItems.isEmpty()) {
            return;
        }
        for (LostReportEntity report : activeReports) {
            for (FoundItemEntity item : availableItems) {
                evaluateAndUpsert(report, item);
            }
        }
    }

    @Transactional
    public Page<MatchResponse> getMyMatches(String studentEmail, UUID lostReportId, Pageable pageable) {
        UserEntity student = getUserByEmail(studentEmail);
        reconcileMatchesForStudent(student);

        Page<ItemMatchEntity> matches;
        if (lostReportId != null) {
            LostReportEntity report = lostReportRepository.findByIdAndStudentId(lostReportId, student.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lost report not found: " + lostReportId));
            matches = itemMatchRepository.findByLostReportStudentIdAndLostReportIdOrderByMatchScoreDescCreatedAtDesc(
                    student.getId(), report.getId(), pageable);
        } else {
            matches = itemMatchRepository.findByLostReportStudentIdOrderByMatchScoreDescCreatedAtDesc(
                    student.getId(), pageable);
        }

        return matches.map(m -> mapToResponse(m, student.getId()));
    }

    @Transactional(readOnly = true)
    public MatchResponse getMyMatchById(UUID matchId, String studentEmail) {
        UserEntity student = getUserByEmail(studentEmail);
        ItemMatchEntity match = itemMatchRepository.findByIdAndLostReportStudentId(matchId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found: " + matchId));
        return mapToResponse(match, student.getId());
    }

    private void evaluateAndUpsert(LostReportEntity lostReport, FoundItemEntity foundItem) {
        Optional<RuleBasedMatchScorer.MatchEvaluation> evaluationOpt = scorer.evaluate(lostReport, foundItem);
        if (evaluationOpt.isEmpty()) {
            return;
        }

        RuleBasedMatchScorer.MatchEvaluation eval = evaluationOpt.get();
        String serializedReasons = String.join(REASONS_DELIMITER, eval.safeReasons());

        Optional<ItemMatchEntity> existingOpt = itemMatchRepository
                .findByLostReportIdAndFoundItemId(lostReport.getId(), foundItem.getId());

        if (existingOpt.isPresent()) {
            ItemMatchEntity existing = existingOpt.get();
            existing.setMatchScore(eval.score());
            existing.setRelevanceLevel(eval.relevance());
            existing.setMatchReasons(serializedReasons);
            itemMatchRepository.save(existing);
            return;
        }

        ItemMatchEntity created = new ItemMatchEntity(
                lostReport,
                foundItem,
                eval.score(),
                eval.relevance(),
                serializedReasons
        );
        created.setNotifiedAt(Instant.now());
        ItemMatchEntity saved = itemMatchRepository.save(created);
        eventPublisher.publishEvent(new MatchIdentifiedEvent(
                saved.getId(),
                lostReport.getStudent().getId(),
                lostReport.getId(),
                lostReport.getTitle(),
                foundItem.getCategory() != null ? foundItem.getCategory().getName() : "Item",
                saved.getRelevanceLevel().name()
        ));
    }

    private MatchResponse mapToResponse(ItemMatchEntity entity, UUID studentId) {
        LostReportEntity lostReport = entity.getLostReport();
        FoundItemEntity foundItem = entity.getFoundItem();

        List<ClaimEntity> studentClaims = claimRepository.findByFoundItemId(foundItem.getId()).stream()
                .filter(c -> c.getClaimant().getId().equals(studentId))
                .sorted(Comparator.comparing(ClaimEntity::getSubmittedAt).reversed())
                .toList();

        ClaimEntity latestClaim = studentClaims.isEmpty() ? null : studentClaims.get(0);
        boolean hasPending = studentClaims.stream().anyMatch(c -> c.getStatus() == ClaimStatus.PENDING);
        boolean hasApproved = studentClaims.stream().anyMatch(c -> c.getStatus() == ClaimStatus.APPROVED);
        boolean hasCompleted = studentClaims.stream().anyMatch(c -> c.getStatus() == ClaimStatus.COMPLETED);

        MatchDisplayStatus status;
        if (foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.RETURNED || hasCompleted) {
            status = MatchDisplayStatus.ITEM_COLLECTED;
        } else if (hasApproved) {
            status = MatchDisplayStatus.CLAIM_APPROVED;
        } else if (hasPending) {
            status = MatchDisplayStatus.CLAIM_SUBMITTED;
        } else if (latestClaim != null && latestClaim.getStatus() == ClaimStatus.REJECTED) {
            status = MatchDisplayStatus.CLAIM_REJECTED;
        } else {
            status = MatchDisplayStatus.POTENTIAL_MATCH;
        }

        boolean isNotFinder = foundItem.getFinder() == null || !foundItem.getFinder().getId().equals(studentId);
        boolean canClaim = foundItem.getHandoverStatus() == HandoverStatus.CONFIRMED
                && foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.AVAILABLE
                && lostReport.getStatus() != LostReportStatus.CANCELLED
                && isNotFinder
                && !hasPending
                && !hasApproved
                && !hasCompleted;

        List<String> reasons = entity.getMatchReasons() == null || entity.getMatchReasons().isBlank()
                ? List.of()
                : Arrays.stream(entity.getMatchReasons().split(REASONS_DELIMITER))
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .toList();

        SafeMatchedFoundItem safeItem = new SafeMatchedFoundItem(
                foundItem.getTitle(),
                foundItem.getDescription(),
                foundItem.getCategory() != null ? foundItem.getCategory().getId() : null,
                foundItem.getCategory() != null ? foundItem.getCategory().getName() : null,
                foundItem.getLocation() != null ? foundItem.getLocation().getId() : null,
                foundItem.getLocation() != null ? foundItem.getLocation().getName() : null,
                foundItem.getFoundAt(),
                foundItem.getAvailabilityStatus()
        );

        return new MatchResponse(
                entity.getId(),
                lostReport.getId(),
                lostReport.getTitle(),
                entity.getRelevanceLevel(),
                entity.getMatchScore(),
                reasons,
                status,
                canClaim,
                latestClaim != null ? latestClaim.getId() : null,
                safeItem,
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with email: " + email));
    }
}
