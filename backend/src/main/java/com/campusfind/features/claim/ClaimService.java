package com.campusfind.features.claim;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.claim.EvidenceType;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.lostreport.LostReportStatus;
import com.campusfind.domain.notification.NotificationEntityType;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.audit.AuditService;
import com.campusfind.features.matching.MatchingService;
import com.campusfind.features.notification.NotificationService;
import com.campusfind.features.claim.dto.ApproveClaimRequest;
import com.campusfind.features.claim.dto.ClaimEvidenceResponse;
import com.campusfind.features.claim.dto.ClaimResponse;
import com.campusfind.features.claim.dto.ClaimSummaryResponse;
import com.campusfind.features.claim.dto.ClaimantSummary;
import com.campusfind.features.claim.dto.DownloadedEvidence;
import com.campusfind.features.claim.dto.RejectClaimRequest;
import com.campusfind.common.event.ClaimApprovedEvent;
import com.campusfind.common.event.ClaimRejectedEvent;
import com.campusfind.common.event.ClaimSubmittedEvent;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import com.campusfind.infrastructure.persistence.entity.ClaimEvidenceEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.ItemMatchEntity;
import com.campusfind.infrastructure.persistence.entity.LostReportEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficerProfileEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.ClaimEvidenceRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.ItemMatchRepository;
import com.campusfind.infrastructure.persistence.repository.LostReportRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficerProfileRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.storage.StorageService;
import com.campusfind.infrastructure.storage.StoredFile;
import jakarta.persistence.criteria.Predicate;
import java.io.IOException;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ClaimService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "application/pdf"
    );

    private final ClaimRepository claimRepository;
    private final ClaimEvidenceRepository claimEvidenceRepository;
    private final FoundItemRepository foundItemRepository;
    private final LostReportRepository lostReportRepository;
    private final ItemMatchRepository itemMatchRepository;
    private final UserRepository userRepository;
    private final SecurityOfficerProfileRepository securityOfficerProfileRepository;
    private final StorageService storageService;
    private final String storageBucket;
    private final ApplicationEventPublisher eventPublisher;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final MatchingService matchingService;

    public ClaimService(
            ClaimRepository claimRepository,
            ClaimEvidenceRepository claimEvidenceRepository,
            FoundItemRepository foundItemRepository,
            LostReportRepository lostReportRepository,
            ItemMatchRepository itemMatchRepository,
            UserRepository userRepository,
            SecurityOfficerProfileRepository securityOfficerProfileRepository,
            StorageService storageService,
            @Value("${app.storage.bucket:campusfind-storage}") String storageBucket,
            ApplicationEventPublisher eventPublisher,
            NotificationService notificationService,
            AuditService auditService,
            MatchingService matchingService) {
        this.claimRepository = claimRepository;
        this.claimEvidenceRepository = claimEvidenceRepository;
        this.foundItemRepository = foundItemRepository;
        this.lostReportRepository = lostReportRepository;
        this.itemMatchRepository = itemMatchRepository;
        this.userRepository = userRepository;
        this.securityOfficerProfileRepository = securityOfficerProfileRepository;
        this.storageService = storageService;
        this.storageBucket = storageBucket;
        this.eventPublisher = eventPublisher;
        this.notificationService = notificationService;
        this.auditService = auditService;
        this.matchingService = matchingService;
    }

    @Transactional
    public ClaimResponse submitClaimForMatch(
            UUID matchId,
            String studentEmail,
            String indexNumber,
            String ownershipDescription,
            MultipartFile studentIdCard,
            MultipartFile ownershipProof,
            MultipartFile additionalProof) {
        return submitClaimForMatch(matchId, studentEmail, indexNumber, ownershipDescription, true,
                studentIdCard, ownershipProof, additionalProof);
    }

    @Transactional
    public ClaimResponse submitClaimForMatch(
            UUID matchId,
            String studentEmail,
            String indexNumber,
            String ownershipDescription,
            boolean intendedCollection,
            MultipartFile studentIdCard,
            MultipartFile ownershipProof,
            MultipartFile additionalProof) {
        UserEntity student = getUserByEmail(studentEmail);
        ItemMatchEntity match = itemMatchRepository.findVisibleByIdAndLostReportStudentId(matchId, student.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Match not found: " + matchId));

        if (match.getLostReport().getStatus() == LostReportStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot submit a claim for a cancelled lost report");
        }

        return submitClaim(
                match.getFoundItem().getId(),
                studentEmail,
                indexNumber,
                ownershipDescription,
                match.getLostReport().getId(),
                intendedCollection,
                studentIdCard,
                ownershipProof,
                additionalProof
        );
    }

    @Transactional
    public ClaimResponse submitClaim(
            UUID foundItemId,
            String studentEmail,
            String indexNumber,
            String ownershipDescription,
            MultipartFile studentIdCard,
            MultipartFile ownershipProof,
            MultipartFile additionalProof) {
        return submitClaim(foundItemId, studentEmail, indexNumber, ownershipDescription, null, true,
                studentIdCard, ownershipProof, additionalProof);
    }

    @Transactional
    public ClaimResponse submitClaim(
            UUID foundItemId,
            String studentEmail,
            String indexNumber,
            String ownershipDescription,
            UUID lostReportId,
            boolean intendedCollection,
            MultipartFile studentIdCard,
            MultipartFile ownershipProof,
            MultipartFile additionalProof) {

        UserEntity student = getUserByEmail(studentEmail);

        FoundItemEntity foundItem = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        // The finder cannot submit an ownership claim on the item they reported finding
        if (foundItem.getFinder().getId().equals(student.getId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot submit a claim for an item you reported finding");
        }

        WorkflowMode itemMode = foundItem.getWorkflowMode();

        if (itemMode == WorkflowMode.SECURITY_MANAGED) {
            // Mode 1: Found Item must be officer-verified and in AVAILABLE status
            if (foundItem.getHandoverStatus() != HandoverStatus.CONFIRMED ||
                    foundItem.getAvailabilityStatus() != ItemAvailabilityStatus.AVAILABLE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item is not currently available for claims");
            }
        } else {
            // Mode 2: Both WITH_FINDER and SELF_CONFIRMED items are publicly visible and eligible for claims
            if (foundItem.getHandoverStatus() == HandoverStatus.CANCELLED
                    || foundItem.getHandoverStatus() == HandoverStatus.OVERDUE
                    || foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.COMPLETED
                    || foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.RETURNED
                    || foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.DISPOSED) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item is not currently available for claims");
            }
            if (foundItem.getHandoverStatus() != HandoverStatus.WITH_FINDER
                    && foundItem.getHandoverStatus() != HandoverStatus.SELF_CONFIRMED) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Item is not currently available for claims");
            }
        }

        // Check for existing active or approved claim by this student on this item
        if (claimRepository.existsByFoundItemIdAndClaimantIdAndStatusIn(
                foundItemId, student.getId(), List.of(ClaimStatus.PENDING, ClaimStatus.APPROVED))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already have an active or approved claim for this item");
        }

        LostReportEntity linkedLostReport = null;
        if (lostReportId != null) {
            linkedLostReport = lostReportRepository.findById(lostReportId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Lost report not found: " + lostReportId));
            if (!linkedLostReport.getStudent().getId().equals(student.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only link your own lost report to a claim");
            }
            if (linkedLostReport.getStatus() != LostReportStatus.ACTIVE) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Linked lost report is not active");
            }
            if (linkedLostReport.getWorkflowMode() != itemMode) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Incompatible workflow modes between the lost report and found item");
            }
        }

        // Validate text fields
        String resolvedIndexNumber = indexNumber != null && !indexNumber.trim().isEmpty()
                ? indexNumber.trim()
                : (itemMode == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                        ? (student.getIndexNumber() != null && !student.getIndexNumber().isBlank() ? student.getIndexNumber().trim() : "N/A")
                        : null);
        if (resolvedIndexNumber == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Index number is required");
        }
        if (ownershipDescription == null || ownershipDescription.trim().length() < 10) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ownership description must be at least 10 characters");
        }

        // Validate required evidence files (strictly mandatory in Mode 1; optional in Mode 2)
        if (itemMode == WorkflowMode.SECURITY_MANAGED) {
            validateEvidenceFile(studentIdCard, "Student ID card image is required");
            validateEvidenceFile(ownershipProof, "Ownership proof document/image is required");
        } else {
            if (studentIdCard != null && !studentIdCard.isEmpty()) {
                validateEvidenceFile(studentIdCard, "Student ID card");
            }
            if (ownershipProof != null && !ownershipProof.isEmpty()) {
                validateEvidenceFile(ownershipProof, "Ownership proof");
            }
        }
        if (additionalProof != null && !additionalProof.isEmpty()) {
            validateEvidenceFile(additionalProof, "Additional proof");
        }

        ClaimEntity claim = new ClaimEntity(
                foundItem,
                student,
                resolvedIndexNumber,
                ownershipDescription.trim()
        );
        claim.setWorkflowMode(itemMode);
        claim.setLostReport(linkedLostReport);
        claim.setIntendedCollection(intendedCollection);

        ClaimEntity savedClaim = claimRepository.save(claim);

        // In Mode 2, transition AVAILABLE item to CLAIMED (preserving WITH_FINDER or SELF_CONFIRMED handover status) while keeping it visible for additional claimants
        if (itemMode == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                && (foundItem.getHandoverStatus() == HandoverStatus.SELF_CONFIRMED
                || foundItem.getHandoverStatus() == HandoverStatus.WITH_FINDER)
                && foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.AVAILABLE) {
            foundItem.setAvailabilityStatus(ItemAvailabilityStatus.CLAIMED);
            foundItemRepository.save(foundItem);
        }

        matchingService.syncMatchStatusForClaimChange(foundItem.getId(), student.getId(), ClaimStatus.PENDING);

        if (studentIdCard != null && !studentIdCard.isEmpty()) {
            storeEvidence(savedClaim, EvidenceType.STUDENT_ID_CARD, studentIdCard);
        }
        if (ownershipProof != null && !ownershipProof.isEmpty()) {
            storeEvidence(savedClaim, EvidenceType.OWNERSHIP_PROOF, ownershipProof);
        }
        if (additionalProof != null && !additionalProof.isEmpty()) {
            storeEvidence(savedClaim, EvidenceType.ADDITIONAL_PROOF, additionalProof);
        }

        if (itemMode == WorkflowMode.SECURITY_MANAGED) {
            eventPublisher.publishEvent(new ClaimSubmittedEvent(savedClaim));
        } else {
            String claimantMsg = foundItem.getHandoverStatus() == HandoverStatus.WITH_FINDER
                    ? "Your claim for '" + foundItem.getTitle() + "' has been submitted. The finder still has the item and has been notified to hand it over to the University Security Office."
                    : "Your claim for '" + foundItem.getTitle() + "' has been submitted. Please visit "
                            + foundItem.getDesignatedSecurityOffice().getName()
                            + " for offline ownership verification and collection, then confirm collection on CampusFind.";
            notificationService.createInAppNotification(
                    student,
                    NotificationType.CLAIM_SUBMITTED,
                    "Ownership Claim Submitted",
                    claimantMsg,
                    NotificationEntityType.CLAIM,
                    savedClaim.getId()
            );

            if (foundItem.getHandoverStatus() == HandoverStatus.WITH_FINDER) {
                notificationService.createInAppNotification(
                        foundItem.getFinder(),
                        NotificationType.HANDOVER_REQUESTED,
                        "Handover Requested for Claimed Item",
                        "A student has submitted a claim for '" + foundItem.getTitle()
                                + "' and intends to collect it. Please hand the item over to "
                                + foundItem.getDesignatedSecurityOffice().getName()
                                + " and confirm handover on CampusFind.",
                        NotificationEntityType.FOUND_ITEM,
                        foundItem.getId()
                );
            } else {
                notificationService.createInAppNotification(
                        foundItem.getFinder(),
                        NotificationType.CLAIM_SUBMITTED,
                        "New Ownership Claim Submitted",
                        "A student has submitted an ownership claim for '" + foundItem.getTitle()
                                + "'. The University Security Team will handle physical ownership verification independently at the office.",
                        NotificationEntityType.FOUND_ITEM,
                        foundItem.getId()
                );
            }
        }

        auditService.recordSuccess(
                student.getId(),
                student.getEmail(),
                "STUDENT",
                "CLAIM_SUBMITTED",
                "CLAIM",
                savedClaim.getId().toString(),
                "Ownership claim submitted for item " + foundItem.getId() + " (mode=" + itemMode + ")");

        return mapToResponse(savedClaim);
    }

    @Transactional(readOnly = true)
    public Page<ClaimSummaryResponse> getMyClaims(String studentEmail, Pageable pageable) {
        UserEntity student = getUserByEmail(studentEmail);
        Page<ClaimEntity> claims = claimRepository.findByClaimantIdOrderBySubmittedAtDesc(student.getId(), pageable);
        return claims.map(this::mapToSummaryResponse);
    }

    @Transactional(readOnly = true)
    public ClaimResponse getClaimById(UUID claimId, String userEmail) {
        UserEntity user = getUserByEmail(userEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (user.getRole() == UserRole.STUDENT) {
            if (!claim.getClaimant().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId);
            }
        } else if (user.getRole() == UserRole.SECURITY_OFFICER) {
            UUID officeId = getOfficerOfficeId(user.getId());
            if (!claim.getFoundItem().getDesignatedSecurityOffice().getId().equals(officeId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the security office for this item");
            }
        }

        return mapToResponse(claim);
    }

    @Transactional
    public ClaimResponse cancelClaim(UUID claimId, String studentEmail) {
        UserEntity student = getUserByEmail(studentEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (!claim.getClaimant().getId().equals(student.getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId);
        }

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot cancel a claim with status: " + claim.getStatus());
        }

        claim.setStatus(ClaimStatus.CANCELLED);
        claim.setCancelledAt(Instant.now());

        ClaimEntity saved = claimRepository.save(claim);
        FoundItemEntity foundItem = saved.getFoundItem();
        if (saved.getWorkflowMode() == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                && (foundItem.getHandoverStatus() == HandoverStatus.SELF_CONFIRMED
                || foundItem.getHandoverStatus() == HandoverStatus.WITH_FINDER)
                && foundItem.getAvailabilityStatus() == ItemAvailabilityStatus.CLAIMED
                && !claimRepository.existsByFoundItemIdAndStatus(foundItem.getId(), ClaimStatus.PENDING)) {
            foundItem.setAvailabilityStatus(ItemAvailabilityStatus.AVAILABLE);
            foundItemRepository.save(foundItem);
        }
        matchingService.syncMatchStatusForClaimChange(saved.getFoundItem().getId(), saved.getClaimant().getId(), ClaimStatus.CANCELLED);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public DownloadedEvidence getEvidenceFile(UUID claimId, UUID evidenceId, String userEmail) {
        UserEntity user = getUserByEmail(userEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (user.getRole() == UserRole.STUDENT) {
            if (!claim.getClaimant().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId);
            }
        } else if (user.getRole() == UserRole.SECURITY_OFFICER) {
            UUID officeId = getOfficerOfficeId(user.getId());
            if (!claim.getFoundItem().getDesignatedSecurityOffice().getId().equals(officeId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the security office for this item");
            }
        }

        ClaimEvidenceEntity evidence = claimEvidenceRepository.findByIdAndClaimId(evidenceId, claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Evidence not found: " + evidenceId));

        byte[] data = storageService.download(storageBucket, evidence.getStoragePath());
        return new DownloadedEvidence(evidence.getOriginalFilename(), evidence.getContentType(), data);
    }

    // --- Officer APIs ---

    @Transactional(readOnly = true)
    public Page<ClaimResponse> officerListClaims(
            String officerEmail,
            ClaimStatus status,
            UUID itemId,
            Pageable pageable) {
        return officerListClaims(officerEmail, status, itemId, null, pageable);
    }

    @Transactional(readOnly = true)
    public Page<ClaimResponse> officerListClaims(
            String officerEmail,
            ClaimStatus status,
            UUID itemId,
            String query,
            Pageable pageable) {

        UserEntity officer = getUserByEmail(officerEmail);
        UUID officeId = null;

        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            officeId = getOfficerOfficeId(officer.getId());
        }

        final UUID finalOfficeId = officeId;

        Specification<ClaimEntity> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Officers can view claims from all workflow modes for oversight (actions remain Mode 1 only).
            if (finalOfficeId != null) {
                predicates.add(cb.equal(root.get("foundItem").get("designatedSecurityOffice").get("id"), finalOfficeId));
            }

            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            if (itemId != null) {
                predicates.add(cb.equal(root.get("foundItem").get("id"), itemId));
            }

            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                var itemJoin = root.join("foundItem", jakarta.persistence.criteria.JoinType.LEFT);
                var claimantJoin = root.join("claimant", jakarta.persistence.criteria.JoinType.LEFT);
                Predicate itemTitleLike = cb.like(cb.lower(cb.coalesce(itemJoin.get("title"), "")), pattern);
                Predicate descLike = cb.like(cb.lower(cb.coalesce(root.get("ownershipDescription"), "")), pattern);
                Predicate claimIndexLike = cb.like(cb.lower(cb.coalesce(root.get("indexNumber"), "")), pattern);
                Predicate claimantNameLike = cb.like(cb.lower(cb.coalesce(claimantJoin.get("fullName"), "")), pattern);
                Predicate claimantEmailLike = cb.like(cb.lower(cb.coalesce(claimantJoin.get("email"), "")), pattern);
                Predicate claimantIndexLike = cb.like(cb.lower(cb.coalesce(claimantJoin.get("indexNumber"), "")), pattern);
                predicates.add(cb.or(
                        itemTitleLike, descLike, claimIndexLike,
                        claimantNameLike, claimantEmailLike, claimantIndexLike));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<ClaimEntity> results = claimRepository.findAll(spec, pageable);
        return results.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public ClaimResponse officerGetClaimById(UUID claimId, String officerEmail) {
        UserEntity officer = getUserByEmail(officerEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            UUID officeId = getOfficerOfficeId(officer.getId());
            if (!claim.getFoundItem().getDesignatedSecurityOffice().getId().equals(officeId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the security office for this item");
            }
        }

        return mapToResponse(claim);
    }

    @Transactional
    public ClaimResponse officerApproveClaim(UUID claimId, String officerEmail, ApproveClaimRequest request) {
        UserEntity officer = getUserByEmail(officerEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            if (claim.getWorkflowMode() == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Security Officers do not approve Mode 2 claims on CampusFind; physical verification occurs offline");
            }
            UUID officeId = getOfficerOfficeId(officer.getId());
            if (!claim.getFoundItem().getDesignatedSecurityOffice().getId().equals(officeId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the security office for this item");
            }
        }

        if (claim.getWorkflowMode() != WorkflowMode.SECURITY_MANAGED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Claims under Mode 2 are handled directly at the University Security Office without officer website approval");
        }

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot approve a claim with status: " + claim.getStatus());
        }

        // Concurrency-safe approval: Pessimistic write lock on the Found Item ensures serialized evaluation
        FoundItemEntity foundItem = foundItemRepository.findByIdForUpdate(claim.getFoundItem().getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found"));

        // Verify that no other active approved claim exists for this item
        if (claimRepository.existsByFoundItemIdAndStatus(foundItem.getId(), ClaimStatus.APPROVED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Another claim has already been approved for this item");
        }

        // Verify found item availability status
        if (foundItem.getAvailabilityStatus() != ItemAvailabilityStatus.AVAILABLE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Found item is no longer available for approval");
        }

        Instant now = Instant.now();
        claim.setStatus(ClaimStatus.APPROVED);
        claim.setReviewingOfficer(officer);
        claim.setReviewedAt(now);
        claim.setReviewNotes(request != null && request.reviewNotes() != null ? request.reviewNotes().trim() : null);

        // Reserve the found item for the approved claimant
        foundItem.setAvailabilityStatus(ItemAvailabilityStatus.CLAIM_PENDING);
        foundItemRepository.save(foundItem);

        ClaimEntity savedClaim = claimRepository.save(claim);
        matchingService.syncMatchStatusForClaimChange(foundItem.getId(), savedClaim.getClaimant().getId(), ClaimStatus.APPROVED);

        // Publish claim approved event
        eventPublisher.publishEvent(new ClaimApprovedEvent(savedClaim, officer));

        auditService.recordSuccess(
                officer.getId(),
                officer.getEmail(),
                officer.getRole().name(),
                "CLAIM_APPROVED",
                "CLAIM",
                savedClaim.getId().toString(),
                "Ownership claim approved for item " + foundItem.getId());

        return mapToResponse(savedClaim);
    }

    @Transactional
    public ClaimResponse officerRejectClaim(UUID claimId, String officerEmail, RejectClaimRequest request) {
        UserEntity officer = getUserByEmail(officerEmail);
        ClaimEntity claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Claim not found: " + claimId));

        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            if (claim.getWorkflowMode() == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Security Officers do not reject Mode 2 claims on CampusFind; physical verification occurs offline");
            }
            UUID officeId = getOfficerOfficeId(officer.getId());
            if (!claim.getFoundItem().getDesignatedSecurityOffice().getId().equals(officeId)) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the security office for this item");
            }
        }

        if (claim.getWorkflowMode() != WorkflowMode.SECURITY_MANAGED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Claims under Mode 2 are handled directly at the University Security Office without officer website rejection");
        }

        if (claim.getStatus() != ClaimStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot reject a claim with status: " + claim.getStatus());
        }

        if (request == null || request.rejectionReason() == null || request.rejectionReason().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required");
        }

        claim.setStatus(ClaimStatus.REJECTED);
        claim.setReviewingOfficer(officer);
        claim.setReviewedAt(Instant.now());
        claim.setRejectionReason(request.rejectionReason().trim());

        ClaimEntity savedClaim = claimRepository.save(claim);
        matchingService.syncMatchStatusForClaimChange(savedClaim.getFoundItem().getId(), savedClaim.getClaimant().getId(), ClaimStatus.REJECTED);

        // Publish claim rejected event
        eventPublisher.publishEvent(new ClaimRejectedEvent(savedClaim, officer, request.rejectionReason().trim()));

        auditService.recordSuccess(
                officer.getId(),
                officer.getEmail(),
                officer.getRole().name(),
                "CLAIM_REJECTED",
                "CLAIM",
                savedClaim.getId().toString(),
                "Ownership claim rejected: " + request.rejectionReason().trim());

        return mapToResponse(savedClaim);
    }

    // --- Helpers ---

    private void validateEvidenceFile(MultipartFile file, String errorContext) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, errorContext);
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported file format for " + errorContext + ". Allowed: JPEG, PNG, WebP, PDF");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File size for " + errorContext + " exceeds 5 MB limit");
        }
    }

    private void storeEvidence(ClaimEntity claim, EvidenceType type, MultipartFile file) {
        String contentType = file.getContentType();
        String extension = getExtension(file.getOriginalFilename(), contentType);
        String storagePath = "claims/" + claim.getId() + "/" + type.name().toLowerCase() + "_" + UUID.randomUUID() + extension;

        try {
            storageService.upload(storageBucket, storagePath, file.getBytes(), contentType);

            ClaimEvidenceEntity evidenceEntity = new ClaimEvidenceEntity(
                    claim,
                    type,
                    file.getOriginalFilename() != null ? file.getOriginalFilename() : type.name() + extension,
                    storagePath,
                    contentType,
                    file.getSize()
            );

            ClaimEvidenceEntity saved = claimEvidenceRepository.save(evidenceEntity);
            claim.getEvidenceList().add(saved);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read evidence file content", e);
        }
    }

    private UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with email: " + email));
    }

    private UUID getOfficerOfficeId(UUID officerId) {
        SecurityOfficerProfileEntity profile = securityOfficerProfileRepository.findById(officerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer profile not configured"));
        return profile.getSecurityOffice().getId();
    }

    private ClaimResponse mapToResponse(ClaimEntity entity) {
        List<ClaimEvidenceResponse> evidenceResponses = entity.getEvidenceList().stream()
                .map(this::mapToEvidenceResponse)
                .toList();

        ClaimantSummary claimantSummary = new ClaimantSummary(
                entity.getClaimant().getId(),
                entity.getClaimant().getFullName(),
                entity.getClaimant().getEmail(),
                entity.getClaimant().getPhoneNumber(),
                entity.getIndexNumber()
        );

        return new ClaimResponse(
                entity.getId(),
                entity.getFoundItem().getId(),
                entity.getFoundItem().getTitle(),
                entity.getFoundItem().getDesignatedSecurityOffice().getId(),
                entity.getFoundItem().getDesignatedSecurityOffice().getName(),
                claimantSummary,
                entity.getOwnershipDescription(),
                entity.getStatus(),
                entity.getReviewingOfficer() != null ? entity.getReviewingOfficer().getId() : null,
                entity.getReviewingOfficer() != null ? entity.getReviewingOfficer().getFullName() : null,
                entity.getReviewNotes(),
                entity.getRejectionReason(),
                entity.getSubmittedAt(),
                entity.getReviewedAt(),
                entity.getCancelledAt(),
                evidenceResponses,
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getWorkflowMode(),
                entity.getFoundItem().getHandoverStatus(),
                entity.getFoundItem().getAvailabilityStatus(),
                entity.getLostReport() != null ? entity.getLostReport().getId() : null,
                entity.getLostReport() != null ? entity.getLostReport().getTitle() : null,
                entity.getClaimantCollectedAt(),
                entity.isIntendedCollection()
        );
    }

    private ClaimSummaryResponse mapToSummaryResponse(ClaimEntity entity) {
        return new ClaimSummaryResponse(
                entity.getId(),
                entity.getFoundItem().getId(),
                entity.getFoundItem().getTitle(),
                entity.getStatus(),
                entity.getSubmittedAt(),
                entity.getReviewedAt(),
                entity.getWorkflowMode(),
                entity.getFoundItem().getHandoverStatus(),
                entity.getFoundItem().getAvailabilityStatus(),
                entity.getLostReport() != null ? entity.getLostReport().getId() : null,
                entity.getLostReport() != null ? entity.getLostReport().getTitle() : null,
                entity.getClaimantCollectedAt()
        );
    }

    private ClaimEvidenceResponse mapToEvidenceResponse(ClaimEvidenceEntity entity) {
        return new ClaimEvidenceResponse(
                entity.getId(),
                entity.getClaim().getId(),
                entity.getEvidenceType(),
                entity.getOriginalFilename(),
                entity.getContentType(),
                entity.getFileSize(),
                entity.getCreatedAt()
        );
    }

    private String getExtension(String filename, String contentType) {
        if (filename != null && filename.contains(".")) {
            return filename.substring(filename.lastIndexOf("."));
        }
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "application/pdf" -> ".pdf";
            default -> ".jpg";
        };
    }
}
