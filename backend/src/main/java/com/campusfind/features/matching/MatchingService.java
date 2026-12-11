package com.campusfind.features.matching;

import com.campusfind.common.event.MatchIdentifiedEvent;
import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.lostreport.LostReportStatus;
import com.campusfind.domain.matching.MatchDisplayStatus;
import com.campusfind.domain.matching.MatchRelevance;
import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.matching.MatchStatus;
import com.campusfind.features.audit.AuditService;
import com.campusfind.features.matching.dto.LinkedMatchInfo;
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
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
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
    private static final int MAX_MANUAL_MATCHES_PER_DAY = 20;
    private static final int MAX_MANUAL_MATCHES_PER_ITEM = 5;
    private static final String MANUAL_REASON_LABEL = "Identified as a potential match by finder";

    private final ItemMatchRepository itemMatchRepository;
    private final LostReportRepository lostReportRepository;
    private final FoundItemRepository foundItemRepository;
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final RuleBasedMatchScorer scorer;
    private final ApplicationEventPublisher eventPublisher;
    private final AuditService auditService;

    public MatchingService(
            ItemMatchRepository itemMatchRepository,
            LostReportRepository lostReportRepository,
            FoundItemRepository foundItemRepository,
            ClaimRepository claimRepository,
            UserRepository userRepository,
            RuleBasedMatchScorer scorer,
            ApplicationEventPublisher eventPublisher,
            AuditService auditService) {
        this.itemMatchRepository = itemMatchRepository;
        this.lostReportRepository = lostReportRepository;
        this.foundItemRepository = foundItemRepository;
        this.claimRepository = claimRepository;
        this.userRepository = userRepository;
        this.scorer = scorer;
        this.eventPublisher = eventPublisher;
        this.auditService = auditService;
    }

    @Transactional
    public LinkedMatchInfo createManualMatch(String finderEmail, UUID lostReportId, UUID foundItemId) {
        UserEntity finder = getUserByEmail(finderEmail);
        FoundItemEntity foundItem = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        if (!foundItem.getFinder().getId().equals(finder.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Access denied: You can only link your own Found Item reports");
        }

        return createManualMatchForEntity(finder, foundItem, lostReportId);
    }

    @Transactional
    public LinkedMatchInfo createManualMatchForEntity(
            UserEntity finder, FoundItemEntity foundItem, UUID lostReportId) {
        LostReportEntity lostReport = lostReportRepository.findById(lostReportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Lost report not found: " + lostReportId));

        if (lostReport.getStatus() != LostReportStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This lost report is no longer active for matching (status: " + lostReport.getStatus() + ")");
        }

        if (lostReport.getStudent().getId().equals(finder.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "You cannot manually link your own lost report with your own found item");
        }

        boolean awaitingHandover = foundItem.getHandoverStatus() == HandoverStatus.PENDING
                && foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.UNAVAILABLE;
        boolean alreadyAvailable = foundItem.getHandoverStatus() == HandoverStatus.CONFIRMED
                && foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.AVAILABLE;

        if (!awaitingHandover && !alreadyAvailable) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Found item is not eligible for matching in its current state ("
                            + foundItem.getHandoverStatus() + " / " + foundItem.getAvailabilityStatus() + ")");
        }

        Optional<ItemMatchEntity> existingOpt = itemMatchRepository
                .findByLostReportIdAndFoundItemId(lostReport.getId(), foundItem.getId());
        if (existingOpt.isPresent() && existingOpt.get().getMatchStatus() != MatchStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This Found Item report is already linked to the selected Lost Report");
        }

        Instant dayAgo = Instant.now().minus(24, ChronoUnit.HOURS);
        if (itemMatchRepository.countByCreatedByUserIdAndCreatedAtAfter(finder.getId(), dayAgo) >= MAX_MANUAL_MATCHES_PER_DAY) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Daily manual match submission limit reached. Please contact Security Office for assistance.");
        }

        long activeForItem = itemMatchRepository.countByFoundItemIdAndMatchSourceAndMatchStatusNot(
                foundItem.getId(), MatchSource.MANUAL, MatchStatus.CANCELLED);
        if (activeForItem >= MAX_MANUAL_MATCHES_PER_ITEM) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Maximum active manual match links reached for this Found Item report");
        }

        ManualEvaluationResult eval = evaluateManualPair(lostReport, foundItem);

        ItemMatchEntity entity = existingOpt.orElseGet(() -> new ItemMatchEntity(
                lostReport,
                foundItem,
                eval.score(),
                eval.relevance(),
                eval.serializedReasons(),
                MatchSource.MANUAL,
                awaitingHandover ? MatchStatus.AWAITING_HANDOVER : MatchStatus.READY_FOR_OWNER_REVIEW,
                finder
        ));

        entity.setMatchScore(eval.score());
        entity.setRelevanceLevel(eval.relevance());
        entity.setMatchReasons(eval.serializedReasons());
        entity.setMatchSource(MatchSource.MANUAL);
        entity.setCreatedByUser(finder);

        if (awaitingHandover) {
            entity.setMatchStatus(MatchStatus.AWAITING_HANDOVER);
            entity.setVerifiedByHandoverAt(null);
            // Critical privacy & workflow rule: do NOT notify Lost Report owner prior to officer handover verification
        } else {
            Instant confirmedAt = foundItem.getHandoverConfirmedAt() != null
                    ? foundItem.getHandoverConfirmedAt()
                    : Instant.now();
            entity.setMatchStatus(MatchStatus.READY_FOR_OWNER_REVIEW);
            entity.setVerifiedByHandoverAt(confirmedAt);
        }

        ItemMatchEntity saved = itemMatchRepository.save(entity);

        if (alreadyAvailable && saved.getNotifiedAt() == null) {
            saved.setNotifiedAt(Instant.now());
            saved = itemMatchRepository.save(saved);
            publishMatchIdentifiedEvent(saved);
        }

        auditService.recordSuccess(
                finder.getId(),
                finder.getEmail(),
                finder.getRole().name(),
                "MANUAL_MATCH_CREATED",
                "MATCH",
                saved.getId().toString(),
                "Manual potential match linked between foundItem=" + foundItem.getId()
                        + " and lostReport=" + lostReport.getId()
                        + " (status=" + saved.getMatchStatus() + ")");

        return toLinkedMatchInfo(saved);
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

        Instant verifiedAt = foundItem.getHandoverConfirmedAt() != null
                ? foundItem.getHandoverConfirmedAt()
                : Instant.now();

        // 1. Activate any unverified manual matches linked prior to physical handover
        List<ItemMatchEntity> preLinkedMatches = itemMatchRepository.findByFoundItemId(foundItem.getId());
        for (ItemMatchEntity match : preLinkedMatches) {
            if (match.getMatchStatus() == MatchStatus.AWAITING_HANDOVER) {
                LostReportEntity lostReport = match.getLostReport();
                if (lostReport.getStatus() != LostReportStatus.ACTIVE) {
                    match.setMatchStatus(MatchStatus.CANCELLED);
                    itemMatchRepository.save(match);
                    continue;
                }

                ManualEvaluationResult eval = evaluateManualPair(lostReport, foundItem);
                match.setMatchScore(eval.score());
                match.setRelevanceLevel(eval.relevance());
                match.setMatchReasons(eval.serializedReasons());
                match.setMatchStatus(MatchStatus.READY_FOR_OWNER_REVIEW);
                match.setVerifiedByHandoverAt(verifiedAt);

                boolean shouldNotify = match.getNotifiedAt() == null;
                if (shouldNotify) {
                    match.setNotifiedAt(Instant.now());
                }

                ItemMatchEntity saved = itemMatchRepository.save(match);
                if (shouldNotify) {
                    publishMatchIdentifiedEvent(saved);
                }
            }
        }

        // 2. Run rule-based matching for remaining active lost reports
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
            matches = itemMatchRepository.findVisibleByLostReportStudentIdAndLostReportId(
                    student.getId(), report.getId(), pageable);
        } else {
            matches = itemMatchRepository.findVisibleByLostReportStudentId(student.getId(), pageable);
        }

        return matches.map(m -> mapToResponse(m, student.getId()));
    }

    @Transactional(readOnly = true)
    public MatchResponse getMyMatchById(UUID matchId, String studentEmail) {
        UserEntity student = getUserByEmail(studentEmail);
        ItemMatchEntity match = itemMatchRepository.findVisibleByIdAndLostReportStudentId(matchId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found: " + matchId));
        return mapToResponse(match, student.getId());
    }

    @Transactional(readOnly = true)
    public Map<UUID, List<LinkedMatchInfo>> getLinkedMatchesByFoundItemIds(Collection<UUID> foundItemIds) {
        Map<UUID, List<LinkedMatchInfo>> map = new HashMap<>();
        if (foundItemIds == null || foundItemIds.isEmpty()) {
            return map;
        }
        List<ItemMatchEntity> matches = itemMatchRepository.findByFoundItemIdInOrderByCreatedAtDesc(foundItemIds);
        for (ItemMatchEntity match : matches) {
            if (match.getMatchStatus() == MatchStatus.CANCELLED) {
                continue;
            }
            map.computeIfAbsent(match.getFoundItem().getId(), k -> new ArrayList<>())
                    .add(toLinkedMatchInfo(match));
        }
        return map;
    }

    @Transactional
    public void syncMatchStatusForClaimChange(UUID foundItemId, UUID claimantId, ClaimStatus claimStatus) {
        List<ItemMatchEntity> matches = itemMatchRepository
                .findVisibleByLostReportStudentIdAndFoundItemId(claimantId, foundItemId);
        if (matches.isEmpty()) {
            return;
        }

        MatchStatus targetStatus = switch (claimStatus) {
            case PENDING -> MatchStatus.CLAIM_SUBMITTED;
            case APPROVED -> MatchStatus.CLAIM_APPROVED;
            case REJECTED -> MatchStatus.CLAIM_REJECTED;
            case CANCELLED -> MatchStatus.READY_FOR_OWNER_REVIEW;
            case COMPLETED -> MatchStatus.COMPLETED;
        };

        for (ItemMatchEntity match : matches) {
            if (match.getMatchStatus() != MatchStatus.CANCELLED && match.getMatchStatus() != MatchStatus.AWAITING_HANDOVER) {
                match.setMatchStatus(targetStatus);
                itemMatchRepository.save(match);
            }
        }
    }

    @Transactional
    public void cancelPendingMatchesForFoundItem(UUID foundItemId) {
        List<ItemMatchEntity> matches = itemMatchRepository.findByFoundItemId(foundItemId);
        for (ItemMatchEntity match : matches) {
            if (match.getMatchStatus() == MatchStatus.AWAITING_HANDOVER) {
                match.setMatchStatus(MatchStatus.CANCELLED);
                itemMatchRepository.save(match);
            }
        }
    }

    @Transactional
    public void cancelPendingMatchesForLostReport(UUID lostReportId) {
        List<ItemMatchEntity> matches = itemMatchRepository.findByLostReportId(lostReportId);
        for (ItemMatchEntity match : matches) {
            if (match.getMatchStatus() == MatchStatus.AWAITING_HANDOVER) {
                match.setMatchStatus(MatchStatus.CANCELLED);
                itemMatchRepository.save(match);
            }
        }
    }

    private void evaluateAndUpsert(LostReportEntity lostReport, FoundItemEntity foundItem) {
        Optional<ItemMatchEntity> existingOpt = itemMatchRepository
                .findByLostReportIdAndFoundItemId(lostReport.getId(), foundItem.getId());

        if (existingOpt.isPresent()) {
            ItemMatchEntity existing = existingOpt.get();
            if (existing.getMatchSource() == MatchSource.MANUAL || existing.getMatchStatus() == MatchStatus.CANCELLED) {
                return;
            }

            Optional<RuleBasedMatchScorer.MatchEvaluation> evaluationOpt = scorer.evaluate(lostReport, foundItem);
            if (evaluationOpt.isEmpty()) {
                return;
            }
            RuleBasedMatchScorer.MatchEvaluation eval = evaluationOpt.get();
            existing.setMatchScore(eval.score());
            existing.setRelevanceLevel(eval.relevance());
            existing.setMatchReasons(String.join(REASONS_DELIMITER, eval.safeReasons()));
            itemMatchRepository.save(existing);
            return;
        }

        Optional<RuleBasedMatchScorer.MatchEvaluation> evaluationOpt = scorer.evaluate(lostReport, foundItem);
        if (evaluationOpt.isEmpty()) {
            return;
        }

        RuleBasedMatchScorer.MatchEvaluation eval = evaluationOpt.get();
        String serializedReasons = String.join(REASONS_DELIMITER, eval.safeReasons());

        Instant now = Instant.now();
        ItemMatchEntity created = new ItemMatchEntity(
                lostReport,
                foundItem,
                eval.score(),
                eval.relevance(),
                serializedReasons,
                MatchSource.RULE_BASED,
                MatchStatus.READY_FOR_OWNER_REVIEW,
                null
        );
        created.setVerifiedByHandoverAt(foundItem.getHandoverConfirmedAt() != null ? foundItem.getHandoverConfirmedAt() : now);
        created.setNotifiedAt(now);
        ItemMatchEntity saved = itemMatchRepository.save(created);
        publishMatchIdentifiedEvent(saved);
    }

    private void publishMatchIdentifiedEvent(ItemMatchEntity match) {
        LostReportEntity lostReport = match.getLostReport();
        FoundItemEntity foundItem = match.getFoundItem();
        eventPublisher.publishEvent(new MatchIdentifiedEvent(
                match.getId(),
                lostReport.getStudent().getId(),
                lostReport.getId(),
                lostReport.getTitle(),
                foundItem.getCategory() != null ? foundItem.getCategory().getName() : "Item",
                match.getRelevanceLevel().name(),
                match.getMatchSource()
        ));
    }

    private ManualEvaluationResult evaluateManualPair(LostReportEntity lostReport, FoundItemEntity foundItem) {
        Optional<RuleBasedMatchScorer.MatchEvaluation> evalOpt = scorer.evaluate(lostReport, foundItem);
        if (evalOpt.isPresent()) {
            RuleBasedMatchScorer.MatchEvaluation eval = evalOpt.get();
            List<String> reasons = new ArrayList<>();
            reasons.add(MANUAL_REASON_LABEL);
            for (String r : eval.safeReasons()) {
                if (!reasons.contains(r)) {
                    reasons.add(r);
                }
            }
            int score = Math.max(eval.score(), 65);
            MatchRelevance relevance = score >= 70 ? MatchRelevance.HIGH : MatchRelevance.MEDIUM;
            return new ManualEvaluationResult(score, relevance, String.join(REASONS_DELIMITER, reasons));
        }

        List<String> safeReasons = new ArrayList<>();
        safeReasons.add(MANUAL_REASON_LABEL);
        int score = 60;
        if (lostReport.getCategory() != null && foundItem.getCategory() != null
                && lostReport.getCategory().getId().equals(foundItem.getCategory().getId())) {
            safeReasons.add("Same category (" + foundItem.getCategory().getName() + ")");
            score += 10;
        }
        if (lostReport.getLocation() != null && foundItem.getLocation() != null
                && lostReport.getLocation().getId().equals(foundItem.getLocation().getId())) {
            safeReasons.add("Same campus location (" + foundItem.getLocation().getName() + ")");
            score += 5;
        }
        MatchRelevance relevance = score >= 70 ? MatchRelevance.HIGH : MatchRelevance.MEDIUM;
        return new ManualEvaluationResult(score, relevance, String.join(REASONS_DELIMITER, safeReasons));
    }

    private LinkedMatchInfo toLinkedMatchInfo(ItemMatchEntity match) {
        LostReportEntity lost = match.getLostReport();
        return new LinkedMatchInfo(
                match.getId(),
                match.getFoundItem().getId(),
                lost.getId(),
                lost.getTitle(),
                lost.getCategory() != null ? lost.getCategory().getName() : null,
                lost.getLocation() != null ? lost.getLocation().getName() : null,
                lost.getLostAt(),
                match.getMatchSource(),
                match.getMatchStatus(),
                match.getCreatedAt(),
                match.getVerifiedByHandoverAt()
        );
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
                entity.getMatchSource(),
                canClaim,
                latestClaim != null ? latestClaim.getId() : null,
                safeItem,
                entity.getVerifiedByHandoverAt(),
                entity.getCreatedAt(),
                entity.getUpdatedAt()
        );
    }

    private UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with email: " + email));
    }

    private record ManualEvaluationResult(int score, MatchRelevance relevance, String serializedReasons) {}
}
