package com.campusfind.features.admin;

import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.notification.NotificationEntityType;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.domain.reputation.ReputationTransactionStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.admin.dto.AdminOversightSummaryResponse;
import com.campusfind.features.admin.dto.AdminOverrideCompleteRequest;
import com.campusfind.features.admin.dto.AdminResolveOverdueRequest;
import com.campusfind.features.audit.AuditService;
import com.campusfind.features.item.FoundItemService;
import com.campusfind.features.item.dto.FoundItemResponse;
import com.campusfind.features.matching.MatchingService;
import com.campusfind.features.notification.NotificationService;
import com.campusfind.features.reputation.ReputationService;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportRepository;
import com.campusfind.infrastructure.persistence.repository.ReputationTransactionRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AdminOversightService {

    private final WorkflowConfigService workflowConfigService;
    private final FoundItemRepository foundItemRepository;
    private final LostReportRepository lostReportRepository;
    private final ClaimRepository claimRepository;
    private final ReputationTransactionRepository reputationTransactionRepository;
    private final UserRepository userRepository;
    private final FoundItemService foundItemService;
    private final ReputationService reputationService;
    private final MatchingService matchingService;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public AdminOversightService(
            WorkflowConfigService workflowConfigService,
            FoundItemRepository foundItemRepository,
            LostReportRepository lostReportRepository,
            ClaimRepository claimRepository,
            ReputationTransactionRepository reputationTransactionRepository,
            UserRepository userRepository,
            FoundItemService foundItemService,
            ReputationService reputationService,
            MatchingService matchingService,
            NotificationService notificationService,
            AuditService auditService) {
        this.workflowConfigService = workflowConfigService;
        this.foundItemRepository = foundItemRepository;
        this.lostReportRepository = lostReportRepository;
        this.claimRepository = claimRepository;
        this.reputationTransactionRepository = reputationTransactionRepository;
        this.userRepository = userRepository;
        this.foundItemService = foundItemService;
        this.reputationService = reputationService;
        this.matchingService = matchingService;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public AdminOversightSummaryResponse getOversightSummary() {
        WorkflowMode activeMode = workflowConfigService.getActiveWorkflowMode();
        long totalLost = lostReportRepository.count();
        long totalFound = foundItemRepository.count();
        long itemsWithFinder = foundItemRepository.countByWorkflowModeAndHandoverStatus(
                WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, HandoverStatus.WITH_FINDER);
        long itemsHandedOverMode2 = foundItemRepository.countByWorkflowModeAndHandoverStatus(
                WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, HandoverStatus.SELF_CONFIRMED);
        long activeClaims = claimRepository.countByStatus(ClaimStatus.PENDING)
                + claimRepository.countByStatus(ClaimStatus.APPROVED);
        long completedClaims = claimRepository.countByStatus(ClaimStatus.COMPLETED);
        long overdueHandovers = foundItemRepository.countByWorkflowModeAndHandoverStatus(
                WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION, HandoverStatus.OVERDUE);
        long unclaimed = foundItemRepository.countByAvailabilityStatus(ItemAvailabilityStatus.UNCLAIMED);
        long reservedPoints = reputationTransactionRepository.sumPointsByStatus(ReputationTransactionStatus.RESERVED);
        long creditedPoints = reputationTransactionRepository.sumPointsByStatus(ReputationTransactionStatus.CREDITED);
        long multipleClaimCases = claimRepository.findFoundItemIdsWithMultiplePendingClaims().size();

        return new AdminOversightSummaryResponse(
                activeMode,
                totalLost,
                totalFound,
                itemsWithFinder,
                itemsHandedOverMode2,
                activeClaims,
                completedClaims,
                overdueHandovers,
                reservedPoints,
                creditedPoints,
                overdueHandovers + unclaimed,
                multipleClaimCases
        );
    }

    @Transactional(readOnly = true)
    public Page<FoundItemResponse> listOversightFoundItems(
            WorkflowMode workflowMode,
            HandoverStatus handoverStatus,
            ItemAvailabilityStatus availabilityStatus,
            boolean attentionOnly,
            String query,
            Pageable pageable) {

        Specification<FoundItemEntity> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (workflowMode != null) {
                predicates.add(cb.equal(root.get("workflowMode"), workflowMode));
            }
            if (handoverStatus != null) {
                predicates.add(cb.equal(root.get("handoverStatus"), handoverStatus));
            }
            if (availabilityStatus != null) {
                predicates.add(cb.equal(root.get("availabilityStatus"), availabilityStatus));
            }
            if (attentionOnly) {
                predicates.add(cb.or(
                        cb.equal(root.get("handoverStatus"), HandoverStatus.OVERDUE),
                        cb.equal(root.get("availabilityStatus"), ItemAvailabilityStatus.UNCLAIMED)
                ));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("title")), pattern),
                        cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern)
                ));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return foundItemService.mapAdminPage(foundItemRepository.findAll(spec, pageable));
    }

    /**
     * Super Admin manual override to close/complete an item (e.g., if owner collected physically
     * but forgot to confirm in Mode 2). Preserves workflow mode snapshot & records audit log without
     * fabricating officer physical verification.
     */
    @Transactional
    public FoundItemResponse overrideCompleteFoundItem(
            UUID foundItemId,
            String adminEmail,
            AdminOverrideCompleteRequest request) {
        UserEntity admin = getUserByEmail(adminEmail);
        FoundItemEntity item = foundItemRepository.findByIdForUpdate(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        if (item.getAvailabilityStatus() == ItemAvailabilityStatus.COMPLETED
                || item.getAvailabilityStatus() == ItemAvailabilityStatus.RETURNED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Found item is already completed/returned");
        }

        Instant now = Instant.now();
        item.setAvailabilityStatus(
                item.getWorkflowMode() == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                        ? ItemAvailabilityStatus.COMPLETED
                        : ItemAvailabilityStatus.RETURNED
        );
        foundItemRepository.save(item);

        List<ClaimEntity> itemClaims = claimRepository.findByFoundItemId(foundItemId);
        ClaimEntity winningClaim = null;
        for (ClaimEntity claim : itemClaims) {
            if (claim.getStatus() == ClaimStatus.CANCELLED || claim.getStatus() == ClaimStatus.REJECTED) {
                continue;
            }
            if (request.winningClaimId() != null && claim.getId().equals(request.winningClaimId())) {
                claim.setStatus(ClaimStatus.COMPLETED);
                claim.setClaimantCollectedAt(now);
                claim.setReviewNotes("Administrative completion override: " + request.reason().trim());
                winningClaim = claimRepository.save(claim);
                matchingService.syncMatchStatusForClaimChange(foundItemId, claim.getClaimant().getId(), ClaimStatus.COMPLETED);
            } else if (claim.getStatus() == ClaimStatus.PENDING || claim.getStatus() == ClaimStatus.APPROVED) {
                claim.setStatus(ClaimStatus.NOT_FULFILLED);
                claim.setReviewNotes("Closed by administrative completion override: " + request.reason().trim());
                claimRepository.save(claim);
                matchingService.syncMatchStatusForClaimChange(foundItemId, claim.getClaimant().getId(), ClaimStatus.NOT_FULFILLED);
            }
        }

        int pointsCredited = 0;
        if (request.creditReservedPoints()
                && item.getWorkflowMode() == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                && item.getHandoverStatus() == HandoverStatus.SELF_CONFIRMED) {
            pointsCredited = reputationService.creditReservedHandoverPoints(item, admin);
            if (pointsCredited > 0) {
                notificationService.createInAppNotification(
                        item.getFinder(),
                        NotificationType.REPUTATION_AWARDED,
                        "Reputation Points Credited",
                        pointsCredited + " reserved points for '" + item.getTitle() + "' have been credited after administrative case resolution.",
                        NotificationEntityType.REPUTATION,
                        item.getId()
                );
            }
        }

        if (winningClaim != null) {
            notificationService.createInAppNotification(
                    winningClaim.getClaimant(),
                    NotificationType.COLLECTION_CONFIRMED,
                    "Item Case Completed",
                    "Your claim for '" + item.getTitle() + "' has been marked completed by platform administration.",
                    NotificationEntityType.CLAIM,
                    winningClaim.getId()
            );
        }

        auditService.recordSuccess(
                admin.getId(),
                admin.getEmail(),
                admin.getRole().name(),
                "ADMIN_OVERRIDE_COMPLETE",
                "FOUND_ITEM",
                item.getId().toString(),
                "Administrative completion override applied (mode=" + item.getWorkflowMode()
                        + ", pointsCredited=" + pointsCredited + "). Reason: " + request.reason().trim()
        );

        return foundItemService.getFoundItemById(item.getId(), adminEmail);
    }

    @Transactional
    public FoundItemResponse resolveOverdueFoundItem(
            UUID foundItemId,
            String adminEmail,
            AdminResolveOverdueRequest request) {
        UserEntity admin = getUserByEmail(adminEmail);
        FoundItemEntity item = foundItemRepository.findByIdForUpdate(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        if (item.getHandoverStatus() != HandoverStatus.OVERDUE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only OVERDUE items can be resolved through this action");
        }

        if (request.markHandedOver()) {
            item.setHandoverStatus(HandoverStatus.SELF_CONFIRMED);
            item.setSelfConfirmedHandoverAt(Instant.now());
            boolean hasActiveClaims = claimRepository.existsByFoundItemIdAndStatus(item.getId(), ClaimStatus.PENDING);
            item.setAvailabilityStatus(hasActiveClaims ? ItemAvailabilityStatus.CLAIMED : ItemAvailabilityStatus.AVAILABLE);
            foundItemRepository.save(item);
            reputationService.reserveHandoverPoints(item, admin);
        } else {
            item.setHandoverStatus(HandoverStatus.CANCELLED);
            item.setAvailabilityStatus(ItemAvailabilityStatus.UNAVAILABLE);
            foundItemRepository.save(item);
            matchingService.cancelPendingMatchesForFoundItem(item.getId());
        }

        auditService.recordSuccess(
                admin.getId(),
                admin.getEmail(),
                admin.getRole().name(),
                "ADMIN_RESOLVE_OVERDUE",
                "FOUND_ITEM",
                item.getId().toString(),
                "Overdue found item resolved (markHandedOver=" + request.markHandedOver() + "). Reason: " + request.reason().trim()
        );

        return foundItemService.getFoundItemById(item.getId(), adminEmail);
    }

    private UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found: " + email));
    }
}
