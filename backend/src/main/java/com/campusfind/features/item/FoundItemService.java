package com.campusfind.features.item;

import com.campusfind.domain.auth.UserRole;
import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.notification.NotificationEntityType;
import com.campusfind.domain.notification.NotificationType;
import com.campusfind.domain.reputation.ReputationTransactionStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.admin.WorkflowConfigService;
import com.campusfind.features.audit.AuditService;
import com.campusfind.features.item.dto.ConfirmHandoverRequest;
import com.campusfind.features.item.dto.CreateFoundItemRequest;
import com.campusfind.features.item.dto.FoundItemImageResponse;
import com.campusfind.features.item.dto.FoundItemResponse;
import com.campusfind.features.item.dto.FoundItemSummaryResponse;
import com.campusfind.features.item.dto.HandoverLogResponse;
import com.campusfind.features.item.dto.PublicFoundItemResponse;
import com.campusfind.features.item.dto.UpdateFoundItemRequest;
import com.campusfind.features.matching.dto.LinkedMatchInfo;
import com.campusfind.common.event.FoundItemHandoverConfirmedEvent;
import com.campusfind.common.event.FoundItemReportedEvent;
import com.campusfind.features.matching.MatchingService;
import com.campusfind.features.notification.NotificationService;
import com.campusfind.features.reputation.ReputationService;
import com.campusfind.infrastructure.persistence.entity.CategoryEntity;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemHandoverLogEntity;
import com.campusfind.infrastructure.persistence.entity.FoundItemImageEntity;
import com.campusfind.infrastructure.persistence.entity.LocationEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficeEntity;
import com.campusfind.infrastructure.persistence.entity.SecurityOfficerProfileEntity;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.repository.CategoryRepository;
import com.campusfind.infrastructure.persistence.repository.ClaimRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemHandoverLogRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemImageRepository;
import com.campusfind.infrastructure.persistence.repository.FoundItemRepository;
import com.campusfind.infrastructure.persistence.repository.LocationRepository;
import com.campusfind.infrastructure.persistence.repository.ReputationTransactionRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficeRepository;
import com.campusfind.infrastructure.persistence.repository.SecurityOfficerProfileRepository;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.storage.StorageService;
import com.campusfind.infrastructure.storage.StoredFile;
import jakarta.persistence.criteria.Predicate;
import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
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
public class FoundItemService {

    private static final List<String> ALLOWED_IMAGE_TYPES = List.of("image/jpeg", "image/png", "image/webp");
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
    private static final int MAX_IMAGES_PER_ITEM = 5;
    private static final List<ItemAvailabilityStatus> MODE1_PUBLIC_STATUSES = List.of(
            ItemAvailabilityStatus.AVAILABLE,
            ItemAvailabilityStatus.CLAIM_PENDING,
            ItemAvailabilityStatus.RETURNED
    );
    private static final List<ItemAvailabilityStatus> MODE2_PUBLIC_STATUSES = List.of(
            ItemAvailabilityStatus.AVAILABLE,
            ItemAvailabilityStatus.CLAIMED
    );
    private static final List<HandoverStatus> MODE2_PUBLIC_HANDOVER_STATUSES = List.of(
            HandoverStatus.WITH_FINDER,
            HandoverStatus.SELF_CONFIRMED
    );

    private final FoundItemRepository foundItemRepository;
    private final FoundItemImageRepository foundItemImageRepository;
    private final FoundItemHandoverLogRepository foundItemHandoverLogRepository;
    private final ClaimRepository claimRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final LocationRepository locationRepository;
    private final SecurityOfficeRepository securityOfficeRepository;
    private final SecurityOfficerProfileRepository securityOfficerProfileRepository;
    private final StorageService storageService;
    private final ReputationService reputationService;
    private final ReputationTransactionRepository reputationTransactionRepository;
    private final MatchingService matchingService;
    private final WorkflowConfigService workflowConfigService;
    private final NotificationService notificationService;
    private final ApplicationEventPublisher eventPublisher;
    private final AuditService auditService;

    @Value("${app.storage.bucket:found-items}")
    private String storageBucket;

    @org.springframework.beans.factory.annotation.Autowired
    public FoundItemService(
            FoundItemRepository foundItemRepository,
            FoundItemImageRepository foundItemImageRepository,
            FoundItemHandoverLogRepository foundItemHandoverLogRepository,
            ClaimRepository claimRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            LocationRepository locationRepository,
            SecurityOfficeRepository securityOfficeRepository,
            SecurityOfficerProfileRepository securityOfficerProfileRepository,
            StorageService storageService,
            ReputationService reputationService,
            ReputationTransactionRepository reputationTransactionRepository,
            MatchingService matchingService,
            WorkflowConfigService workflowConfigService,
            NotificationService notificationService,
            ApplicationEventPublisher eventPublisher,
            AuditService auditService) {
        this.foundItemRepository = foundItemRepository;
        this.foundItemImageRepository = foundItemImageRepository;
        this.foundItemHandoverLogRepository = foundItemHandoverLogRepository;
        this.claimRepository = claimRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.locationRepository = locationRepository;
        this.securityOfficeRepository = securityOfficeRepository;
        this.securityOfficerProfileRepository = securityOfficerProfileRepository;
        this.storageService = storageService;
        this.reputationService = reputationService;
        this.reputationTransactionRepository = reputationTransactionRepository;
        this.matchingService = matchingService;
        this.workflowConfigService = workflowConfigService;
        this.notificationService = notificationService;
        this.eventPublisher = eventPublisher;
        this.auditService = auditService;
    }

    public FoundItemService(
            FoundItemRepository foundItemRepository,
            FoundItemImageRepository foundItemImageRepository,
            FoundItemHandoverLogRepository foundItemHandoverLogRepository,
            ClaimRepository claimRepository,
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            LocationRepository locationRepository,
            SecurityOfficeRepository securityOfficeRepository,
            SecurityOfficerProfileRepository securityOfficerProfileRepository,
            StorageService storageService,
            ReputationService reputationService,
            MatchingService matchingService,
            WorkflowConfigService workflowConfigService,
            NotificationService notificationService,
            ApplicationEventPublisher eventPublisher,
            AuditService auditService) {
        this(foundItemRepository, foundItemImageRepository, foundItemHandoverLogRepository,
                claimRepository, userRepository, categoryRepository, locationRepository,
                securityOfficeRepository, securityOfficerProfileRepository, storageService,
                reputationService, null, matchingService, workflowConfigService,
                notificationService, eventPublisher, auditService);
    }

    @Transactional
    public FoundItemResponse reportFoundItem(String userEmail, CreateFoundItemRequest request) {
        UserEntity finder = getUserByEmail(userEmail);

        CategoryEntity category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found: " + request.categoryId()));
        if (!category.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot report item in an inactive category");
        }

        LocationEntity location = locationRepository.findById(request.locationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Location not found: " + request.locationId()));
        if (!location.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot report item in an inactive location");
        }

        SecurityOfficeEntity office = securityOfficeRepository.findById(request.designatedSecurityOfficeId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Security Office not found: " + request.designatedSecurityOfficeId()));
        if (!office.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot designate an inactive security office");
        }

        WorkflowMode activeMode = workflowConfigService.getActiveWorkflowMode();

        FoundItemEntity entity = new FoundItemEntity(
                request.title(),
                request.description(),
                category,
                location,
                request.specificLocation(),
                request.foundAt(),
                finder,
                office
        );
        entity.setWorkflowMode(activeMode);
        entity.setColour(trimToNull(request.colour()));
        entity.setBrandModel(trimToNull(request.brandModel()));

        int reservedPoints = 0;
        if (activeMode == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION) {
            // Public listing visibility is independent of physical handover status in Mode 2
            entity.setAvailabilityStatus(ItemAvailabilityStatus.AVAILABLE);
            if (Boolean.TRUE.equals(request.handedOver())) {
                entity.setHandoverStatus(HandoverStatus.SELF_CONFIRMED);
                entity.setSelfConfirmedHandoverAt(Instant.now());
            } else {
                entity.setHandoverStatus(HandoverStatus.WITH_FINDER);
            }
        }

        FoundItemEntity saved = foundItemRepository.save(entity);
        if (activeMode == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
                && saved.getHandoverStatus() == HandoverStatus.SELF_CONFIRMED) {
            reservedPoints = reputationService.reserveHandoverPoints(saved, finder);
        }

        if (request.linkedLostReportId() != null) {
            matchingService.createManualMatchForEntity(finder, saved, request.linkedLostReportId());
        }

        if (activeMode == WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION) {
            matchingService.matchForFoundItem(saved);
        }

        eventPublisher.publishEvent(new FoundItemReportedEvent(saved));

        if (reservedPoints > 0) {
            notificationService.createInAppNotification(
                    finder,
                    NotificationType.REPUTATION_RESERVED,
                    "Points Reserved: +" + reservedPoints + " pts",
                    reservedPoints + " reputation points have been reserved for '" + saved.getTitle()
                            + "'. They will be credited to your balance once the rightful owner confirms collection.",
                    NotificationEntityType.REPUTATION,
                    saved.getId()
            );
        }

        auditService.recordSuccess(
                finder.getId(),
                finder.getEmail(),
                "STUDENT",
                "FOUND_ITEM_REPORTED",
                "FOUND_ITEM",
                saved.getId().toString(),
                "Found item reported (mode=" + activeMode + ", handoverStatus=" + saved.getHandoverStatus() + "): " + saved.getTitle());
        return mapToResponse(saved, true);
    }

    @Transactional(readOnly = true)
    public Page<FoundItemSummaryResponse> getAvailableFoundItems(
            String query,
            UUID categoryId,
            UUID locationId,
            Instant fromDate,
            Instant toDate,
            Pageable pageable) {

        Specification<FoundItemEntity> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Strictly filter to AVAILABLE items that have been verified and confirmed by officers
            predicates.add(cb.equal(root.get("handoverStatus"), HandoverStatus.CONFIRMED));
            predicates.add(cb.equal(root.get("availabilityStatus"), ItemAvailabilityStatus.AVAILABLE));

            if (query != null && !query.trim().isEmpty()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                Predicate titleLike = cb.like(cb.lower(root.get("title")), pattern);
                Predicate descLike = cb.like(cb.lower(root.get("description")), pattern);
                predicates.add(cb.or(titleLike, descLike));
            }

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (locationId != null) {
                predicates.add(cb.equal(root.get("location").get("id"), locationId));
            }

            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("foundAt"), fromDate));
            }

            if (toDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("foundAt"), toDate));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return foundItemRepository.findAll(spec, pageable).map(this::mapToSummaryResponse);
    }

    @Transactional(readOnly = true)
    public Page<PublicFoundItemResponse> getPublicFoundItems(
            String query,
            UUID categoryId,
            UUID locationId,
            Instant fromDate,
            Instant toDate,
            ItemAvailabilityStatus status,
            Pageable pageable,
            String userEmail) {
        return getPublicFoundItems(query, categoryId, locationId, fromDate, toDate, status, null, pageable, userEmail);
    }

    @Transactional(readOnly = true)
    public Page<PublicFoundItemResponse> getPublicFoundItems(
            String query,
            UUID categoryId,
            UUID locationId,
            Instant fromDate,
            Instant toDate,
            ItemAvailabilityStatus status,
            HandoverStatus handoverStatus,
            Pageable pageable,
            String userEmail) {

        UserEntity currentUser = userEmail != null ? userRepository.findByEmail(userEmail).orElse(null) : null;
        UUID currentUserId = currentUser != null ? currentUser.getId() : null;

        Specification<FoundItemEntity> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Mode 1: Officer-verified items in AVAILABLE / CLAIM_PENDING / RETURNED
            Predicate mode1Visible = cb.and(
                    cb.equal(root.get("workflowMode"), WorkflowMode.SECURITY_MANAGED),
                    cb.equal(root.get("handoverStatus"), HandoverStatus.CONFIRMED),
                    root.get("availabilityStatus").in(MODE1_PUBLIC_STATUSES)
            );
            // Mode 2: Student-reported items (WITH_FINDER or SELF_CONFIRMED) in AVAILABLE / CLAIMED (COMPLETED/CANCELLED/OVERDUE hidden)
            Predicate mode2Visible = cb.and(
                    cb.equal(root.get("workflowMode"), WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION),
                    root.get("handoverStatus").in(MODE2_PUBLIC_HANDOVER_STATUSES),
                    root.get("availabilityStatus").in(MODE2_PUBLIC_STATUSES)
            );
            predicates.add(cb.or(mode1Visible, mode2Visible));

            if (handoverStatus != null) {
                predicates.add(cb.equal(root.get("handoverStatus"), handoverStatus));
            }

            if (status != null) {
                if (!MODE1_PUBLIC_STATUSES.contains(status) && !MODE2_PUBLIC_STATUSES.contains(status)) {
                    return cb.disjunction();
                }
                predicates.add(cb.equal(root.get("availabilityStatus"), status));
            }

            if (query != null && !query.trim().isEmpty()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                var catJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
                var locJoin = root.join("location", jakarta.persistence.criteria.JoinType.LEFT);
                Predicate titleLike = cb.like(cb.lower(cb.coalesce(root.get("title"), "")), pattern);
                Predicate descLike = cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern);
                Predicate catLike = cb.like(cb.lower(cb.coalesce(catJoin.get("name"), "")), pattern);
                Predicate locLike = cb.like(cb.lower(cb.coalesce(locJoin.get("name"), "")), pattern);
                Predicate colourLike = cb.like(cb.lower(cb.coalesce(root.get("colour"), "")), pattern);
                Predicate brandLike = cb.like(cb.lower(cb.coalesce(root.get("brandModel"), "")), pattern);
                predicates.add(cb.or(titleLike, descLike, catLike, locLike, colourLike, brandLike));
            }

            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }

            if (locationId != null) {
                predicates.add(cb.equal(root.get("location").get("id"), locationId));
            }

            if (fromDate != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("foundAt"), fromDate));
            }

            if (toDate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("foundAt"), toDate));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<FoundItemEntity> resultPage = foundItemRepository.findAll(spec, pageable);
        List<UUID> itemIds = resultPage.getContent().stream().map(FoundItemEntity::getId).toList();
        Map<UUID, Long> claimCounts = fetchActiveClaimCountsMap(itemIds);
        return resultPage.map(entity -> mapToPublicResponse(
                entity, currentUserId, claimCounts.getOrDefault(entity.getId(), 0L)));
    }

    @Transactional(readOnly = true)
    public PublicFoundItemResponse getPublicFoundItemById(UUID id, String userEmail) {
        FoundItemEntity item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + id));

        if (!isPubliclyEligible(item)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + id);
        }

        UserEntity currentUser = userEmail != null ? userRepository.findByEmail(userEmail).orElse(null) : null;
        UUID currentUserId = currentUser != null ? currentUser.getId() : null;
        long activeClaims = fetchActiveClaimCountsMap(List.of(item.getId())).getOrDefault(item.getId(), 0L);

        return mapToPublicResponse(item, currentUserId, activeClaims);
    }

    @Transactional(readOnly = true)
    public FoundItemResponse getFoundItemById(UUID id, String userEmail) {
        FoundItemEntity item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + id));

        boolean isFinderOrOfficer = false;
        if (userEmail != null) {
            UserEntity user = userRepository.findByEmail(userEmail).orElse(null);
            if (user != null) {
                boolean isFinder = item.getFinder().getId().equals(user.getId());
                boolean isOfficerOrAdmin = user.getRole() == UserRole.SECURITY_OFFICER || user.getRole() == UserRole.SUPER_ADMIN;
                isFinderOrOfficer = isFinder || isOfficerOrAdmin;
            }
        }

        // Found items are restricted to the finder and authorized security officers/admins
        if (!isFinderOrOfficer) {
            if (userEmail == null) {
                throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required to access found item");
            }
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Found items are not publicly browsable");
        }

        return mapToResponse(item, true);
    }

    @Transactional(readOnly = true)
    public Page<FoundItemResponse> getMyFoundReports(String userEmail, Pageable pageable) {
        UserEntity finder = getUserByEmail(userEmail);
        Page<FoundItemEntity> page = foundItemRepository.findByFinderIdOrderByCreatedAtDesc(finder.getId(), pageable);
        return mapPageWithLinkedMatches(page);
    }

    @Transactional
    public FoundItemResponse updateFoundItem(UUID id, String userEmail, UpdateFoundItemRequest request) {
        FoundItemEntity item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + id));

        UserEntity user = getUserByEmail(userEmail);
        if (!item.getFinder().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: You can only edit your own found item report");
        }

        if (item.getHandoverStatus() != HandoverStatus.PENDING && item.getHandoverStatus() != HandoverStatus.WITH_FINDER) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot modify a report after handover confirmation or cancellation");
        }

        if (request.title() != null && !request.title().isBlank()) {
            item.setTitle(request.title().trim());
        }
        if (request.description() != null && !request.description().isBlank()) {
            item.setDescription(request.description().trim());
        }
        if (request.categoryId() != null) {
            CategoryEntity category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Category not found: " + request.categoryId()));
            item.setCategory(category);
        }
        if (request.locationId() != null) {
            LocationEntity location = locationRepository.findById(request.locationId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Location not found: " + request.locationId()));
            item.setLocation(location);
        }
        if (request.specificLocation() != null) {
            item.setSpecificLocation(request.specificLocation().trim());
        }
        if (request.colour() != null) {
            item.setColour(trimToNull(request.colour()));
        }
        if (request.brandModel() != null) {
            item.setBrandModel(trimToNull(request.brandModel()));
        }

        FoundItemEntity updated = foundItemRepository.save(item);
        return mapToResponse(updated, true);
    }

    @Transactional
    public FoundItemResponse cancelFoundReport(UUID id, String userEmail) {
        FoundItemEntity item = foundItemRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + id));

        UserEntity user = getUserByEmail(userEmail);
        if (!item.getFinder().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: You can only cancel your own report");
        }

        if (item.getHandoverStatus() != HandoverStatus.PENDING && item.getHandoverStatus() != HandoverStatus.WITH_FINDER) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot cancel report. Current status: " + item.getHandoverStatus());
        }

        if (claimRepository.existsByFoundItemIdAndStatus(id, ClaimStatus.PENDING)
                || claimRepository.existsByFoundItemIdAndStatus(id, ClaimStatus.APPROVED)
                || claimRepository.existsByFoundItemIdAndStatus(id, ClaimStatus.COMPLETED)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cannot cancel a found report with active or completed claims");
        }

        item.setHandoverStatus(HandoverStatus.CANCELLED);
        item.setAvailabilityStatus(ItemAvailabilityStatus.UNAVAILABLE);

        FoundItemEntity saved = foundItemRepository.save(item);
        matchingService.cancelPendingMatchesForFoundItem(saved.getId());
        auditService.recordSuccess(
                user.getId(),
                user.getEmail(),
                "STUDENT",
                "FOUND_ITEM_CANCELLED",
                "FOUND_ITEM",
                saved.getId().toString(),
                "Found item report cancelled by finder");
        return mapToResponse(saved, true);
    }

    @Transactional
    public FoundItemResponse confirmStudentHandover(UUID foundItemId, String userEmail) {
        FoundItemEntity item = foundItemRepository.findByIdForUpdate(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        UserEntity finder = getUserByEmail(userEmail);
        if (!item.getFinder().getId().equals(finder.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: You can only confirm handover for your own found report");
        }

        if (item.getWorkflowMode() != WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This found item belongs to Mode 1 (Security-Managed) and must be verified by a Security Officer");
        }

        if (item.getHandoverStatus() != HandoverStatus.WITH_FINDER) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Only items currently marked WITH_FINDER can be confirmed for handover (current status: " + item.getHandoverStatus() + ")");
        }

        Instant now = Instant.now();
        item.setHandoverStatus(HandoverStatus.SELF_CONFIRMED);
        item.setSelfConfirmedHandoverAt(now);

        List<ClaimEntity> activeClaims = claimRepository.findByFoundItemIdAndStatus(item.getId(), ClaimStatus.PENDING);
        item.setAvailabilityStatus(activeClaims.isEmpty()
                ? ItemAvailabilityStatus.AVAILABLE
                : ItemAvailabilityStatus.CLAIMED);

        FoundItemEntity saved = foundItemRepository.save(item);

        int reservedPoints = reputationService.reserveHandoverPoints(saved, finder);

        matchingService.matchForFoundItem(saved);

        notificationService.createInAppNotification(
                finder,
                NotificationType.FOUND_ITEM_HANDOVER_CONFIRMED,
                "Handover Confirmed to Security Office",
                "You confirmed physical handover of '" + saved.getTitle()
                        + "' to " + saved.getDesignatedSecurityOffice().getName()
                        + ". It is now listed for eligible student claims.",
                NotificationEntityType.FOUND_ITEM,
                saved.getId()
        );

        if (reservedPoints > 0) {
            notificationService.createInAppNotification(
                    finder,
                    NotificationType.REPUTATION_RESERVED,
                    "Points Reserved: +" + reservedPoints + " pts",
                    reservedPoints + " reputation points have been reserved for '" + saved.getTitle()
                            + "'. They will be credited to your balance after the owner confirms physical collection.",
                    NotificationEntityType.REPUTATION,
                    saved.getId()
            );
        }

        for (ClaimEntity claim : activeClaims) {
            notificationService.createInAppNotification(
                    claim.getClaimant(),
                    NotificationType.FOUND_ITEM_HANDOVER_CONFIRMED,
                    "Claimed Item Handed Over to Security Office",
                    "The finder has handed over '" + saved.getTitle() + "' to "
                            + saved.getDesignatedSecurityOffice().getName()
                            + ". Visit the Security Office for offline verification and confirm collection once received.",
                    NotificationEntityType.CLAIM,
                    claim.getId()
            );
        }

        auditService.recordSuccess(
                finder.getId(),
                finder.getEmail(),
                finder.getRole().name(),
                "MODE2_HANDOVER_SELF_CONFIRMED",
                "FOUND_ITEM",
                saved.getId().toString(),
                "Finder self-confirmed handover to Security Office (pointsReserved=" + reservedPoints + ")");

        return mapToResponse(saved, true);
    }

    @Transactional
    public FoundItemImageResponse uploadImage(UUID foundItemId, String userEmail, MultipartFile file) {
        FoundItemEntity item = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        UserEntity user = getUserByEmail(userEmail);
        boolean isFinder = item.getFinder().getId().equals(user.getId());
        boolean isOfficerOrAdmin = user.getRole() == UserRole.SECURITY_OFFICER || user.getRole() == UserRole.SUPER_ADMIN;

        if (!isFinder && !isOfficerOrAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Cannot upload images to this item report");
        }

        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Uploaded file must not be empty");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType.toLowerCase())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported image format. Allowed: JPEG, PNG, WebP");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image file size exceeds maximum limit of 5 MB");
        }

        if (item.getImages().size() >= MAX_IMAGES_PER_ITEM) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Maximum of " + MAX_IMAGES_PER_ITEM + " images permitted per found item");
        }

        String extension = getExtension(file.getOriginalFilename(), contentType);
        String storagePath = "items/" + foundItemId + "/" + UUID.randomUUID() + extension;

        try {
            StoredFile storedFile = storageService.upload(storageBucket, storagePath, file.getBytes(), contentType);

            FoundItemImageEntity imageEntity = new FoundItemImageEntity(
                    item,
                    file.getOriginalFilename() != null ? file.getOriginalFilename() : "image" + extension,
                    storedFile.storagePath(),
                    storedFile.publicUrl(),
                    contentType,
                    file.getSize()
            );

            FoundItemImageEntity saved = foundItemImageRepository.save(imageEntity);

            return mapToImageResponse(saved);
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to read image content", e);
        }
    }

    @Transactional
    public void deleteImage(UUID foundItemId, UUID imageId, String userEmail) {
        FoundItemEntity item = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        UserEntity user = getUserByEmail(userEmail);
        boolean isFinder = item.getFinder().getId().equals(user.getId());
        boolean isOfficerOrAdmin = user.getRole() == UserRole.SECURITY_OFFICER || user.getRole() == UserRole.SUPER_ADMIN;

        if (!isFinder && !isOfficerOrAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: Cannot delete image from this item report");
        }

        FoundItemImageEntity image = foundItemImageRepository.findByIdAndFoundItemId(imageId, foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Image not found for item: " + imageId));

        storageService.delete(storageBucket, image.getStoragePath());
        foundItemImageRepository.delete(image);
    }

    @Transactional
    public FoundItemResponse confirmHandover(UUID foundItemId, String officerEmail, ConfirmHandoverRequest request) {
        FoundItemEntity item = foundItemRepository.findById(foundItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Found item not found: " + foundItemId));

        UserEntity officer = getUserByEmail(officerEmail);
        if (officer.getRole() != UserRole.SECURITY_OFFICER && officer.getRole() != UserRole.SUPER_ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only security officers or administrators can confirm handovers");
        }

        // If security officer, verify assignment to designated security office
        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            SecurityOfficerProfileEntity profile = securityOfficerProfileRepository.findById(officer.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer profile not configured"));
            
            if (!profile.getSecurityOffice().getId().equals(item.getDesignatedSecurityOffice().getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer is not assigned to the designated security office for this item");
            }
        }

        if (item.getWorkflowMode() != WorkflowMode.SECURITY_MANAGED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This found item uses Mode 2 (Student-Reported, Security-Office Collection) and does not require officer website handover verification.");
        }

        if (item.getHandoverStatus() != HandoverStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Found item is not pending handover. Current status: " + item.getHandoverStatus());
        }

        Instant now = Instant.now();
        item.setHandoverStatus(HandoverStatus.CONFIRMED);
        item.setAvailabilityStatus(ItemAvailabilityStatus.AVAILABLE);
        item.setReceivingOfficer(officer);
        item.setHandoverConfirmedAt(now);

        String notes = (request != null && request.officerNotes() != null) ? request.officerNotes().trim() : null;
        item.setOfficerNotes(notes);

        FoundItemEntity saved = foundItemRepository.save(item);

        // Record immutable audit trail log
        FoundItemHandoverLogEntity logEntity = new FoundItemHandoverLogEntity(
                saved,
                item.getFinder().getId(),
                officer.getId(),
                item.getDesignatedSecurityOffice().getId(),
                now,
                notes
        );
        foundItemHandoverLogRepository.save(logEntity);

        // Award finder reputation points for confirmed physical handover
        int points = reputationService.awardHandoverPoints(saved, officer);

        // Run rule-based matching against active Lost Reports
        matchingService.matchForFoundItem(saved);

        // Publish handover event
        eventPublisher.publishEvent(new FoundItemHandoverConfirmedEvent(saved, officer, points));

        auditService.recordSuccess(
                officer.getId(),
                officer.getEmail(),
                officer.getRole().name(),
                "FOUND_ITEM_HANDOVER_CONFIRMED",
                "FOUND_ITEM",
                saved.getId().toString(),
                "Physical handover confirmed at office: " + saved.getDesignatedSecurityOffice().getName() + (notes != null ? ". Notes: " + notes : ""));

        return mapToResponse(saved, true);
    }

    @Transactional(readOnly = true)
    public Page<FoundItemResponse> getPendingHandoverItems(String officerEmail, Pageable pageable) {
        UserEntity officer = getUserByEmail(officerEmail);

        if (officer.getRole() == UserRole.SUPER_ADMIN) {
            Specification<FoundItemEntity> spec = (root, cq, cb) -> cb.and(
                    cb.equal(root.get("workflowMode"), WorkflowMode.SECURITY_MANAGED),
                    cb.equal(root.get("handoverStatus"), HandoverStatus.PENDING)
            );
            return mapPageWithLinkedMatches(foundItemRepository.findAll(spec, pageable));
        }

        SecurityOfficerProfileEntity profile = securityOfficerProfileRepository.findById(officer.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer profile not configured"));

        UUID officeId = profile.getSecurityOffice().getId();
        Specification<FoundItemEntity> spec = (root, cq, cb) -> cb.and(
                cb.equal(root.get("designatedSecurityOffice").get("id"), officeId),
                cb.equal(root.get("workflowMode"), WorkflowMode.SECURITY_MANAGED),
                cb.equal(root.get("handoverStatus"), HandoverStatus.PENDING)
        );
        return mapPageWithLinkedMatches(foundItemRepository.findAll(spec, pageable));
    }

    @Transactional(readOnly = true)
    public List<FoundItemResponse> getOverduePendingHandovers(Duration threshold) {
        Instant cutoff = Instant.now().minus(threshold);
        List<FoundItemEntity> items = foundItemRepository.findByHandoverStatusAndCreatedAtBeforeOrderByCreatedAtAsc(
                HandoverStatus.PENDING, cutoff);
        List<UUID> itemIds = items.stream().map(FoundItemEntity::getId).toList();
        Map<UUID, List<LinkedMatchInfo>> linkedMap = matchingService.getLinkedMatchesByFoundItemIds(itemIds);
        Map<UUID, Long> claimCounts = fetchActiveClaimCountsMap(itemIds);
        Map<UUID, int[]> pointsMap = fetchPointsSummaryMap(itemIds);
        return items.stream()
                .map(item -> {
                    int[] pts = pointsMap.getOrDefault(item.getId(), new int[2]);
                    return mapToResponse(
                            item,
                            true,
                            linkedMap.getOrDefault(item.getId(), List.of()),
                            claimCounts.getOrDefault(item.getId(), 0L),
                            pts[0],
                            pts[1]);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<HandoverLogResponse> getHandoverHistory(UUID foundItemId) {
        return foundItemHandoverLogRepository.findByFoundItemIdOrderByHandoverConfirmedAtDesc(foundItemId)
                .stream()
                .map(this::mapToLogResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<FoundItemResponse> officerListFoundItems(
            String officerEmail,
            ItemAvailabilityStatus availabilityStatus,
            HandoverStatus handoverStatus,
            UUID categoryId,
            UUID locationId,
            String query,
            Pageable pageable) {

        UserEntity officer = getUserByEmail(officerEmail);
        UUID officeId = null;
        if (officer.getRole() == UserRole.SECURITY_OFFICER) {
            SecurityOfficerProfileEntity profile = securityOfficerProfileRepository.findById(officer.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Officer profile not configured"));
            officeId = profile.getSecurityOffice().getId();
        }

        final UUID finalOfficeId = officeId;

        Specification<FoundItemEntity> spec = (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Inventory register is visible in every workflow mode (read-only in Mode 2).
            if (finalOfficeId != null) {
                predicates.add(cb.equal(root.get("designatedSecurityOffice").get("id"), finalOfficeId));
            }
            if (availabilityStatus != null) {
                if (availabilityStatus == ItemAvailabilityStatus.RETURNED) {
                    predicates.add(root.get("availabilityStatus").in(
                            ItemAvailabilityStatus.RETURNED,
                            ItemAvailabilityStatus.COMPLETED,
                            ItemAvailabilityStatus.COLLECTED
                    ));
                } else {
                    predicates.add(cb.equal(root.get("availabilityStatus"), availabilityStatus));
                }
            }
            if (handoverStatus != null) {
                predicates.add(cb.equal(root.get("handoverStatus"), handoverStatus));
            }
            if (categoryId != null) {
                predicates.add(cb.equal(root.get("category").get("id"), categoryId));
            }
            if (locationId != null) {
                predicates.add(cb.equal(root.get("location").get("id"), locationId));
            }
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase() + "%";
                var catJoin = root.join("category", jakarta.persistence.criteria.JoinType.LEFT);
                var locJoin = root.join("location", jakarta.persistence.criteria.JoinType.LEFT);
                var finderJoin = root.join("finder", jakarta.persistence.criteria.JoinType.LEFT);
                Predicate titleMatch = cb.like(cb.lower(cb.coalesce(root.get("title"), "")), pattern);
                Predicate descMatch = cb.like(cb.lower(cb.coalesce(root.get("description"), "")), pattern);
                Predicate catMatch = cb.like(cb.lower(cb.coalesce(catJoin.get("name"), "")), pattern);
                Predicate locMatch = cb.like(cb.lower(cb.coalesce(locJoin.get("name"), "")), pattern);
                Predicate colourMatch = cb.like(cb.lower(cb.coalesce(root.get("colour"), "")), pattern);
                Predicate brandMatch = cb.like(cb.lower(cb.coalesce(root.get("brandModel"), "")), pattern);
                Predicate finderNameMatch = cb.like(cb.lower(cb.coalesce(finderJoin.get("fullName"), "")), pattern);
                Predicate finderEmailMatch = cb.like(cb.lower(cb.coalesce(finderJoin.get("email"), "")), pattern);
                Predicate finderIndexMatch = cb.like(cb.lower(cb.coalesce(finderJoin.get("indexNumber"), "")), pattern);
                predicates.add(cb.or(
                        titleMatch, descMatch, catMatch, locMatch, colourMatch, brandMatch,
                        finderNameMatch, finderEmailMatch, finderIndexMatch));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return mapPageWithLinkedMatches(foundItemRepository.findAll(spec, pageable), true);
    }

    public Page<FoundItemResponse> mapAdminPage(Page<FoundItemEntity> page) {
        return mapPageWithLinkedMatches(page, true);
    }

    private boolean isPubliclyEligible(FoundItemEntity item) {
        if (item.getWorkflowMode() == WorkflowMode.SECURITY_MANAGED) {
            return item.getHandoverStatus() == HandoverStatus.CONFIRMED
                    && MODE1_PUBLIC_STATUSES.contains(item.getAvailabilityStatus());
        }
        return MODE2_PUBLIC_HANDOVER_STATUSES.contains(item.getHandoverStatus())
                && MODE2_PUBLIC_STATUSES.contains(item.getAvailabilityStatus());
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private Map<UUID, Long> fetchActiveClaimCountsMap(List<UUID> itemIds) {
        Map<UUID, Long> map = new java.util.HashMap<>();
        if (itemIds == null || itemIds.isEmpty()) {
            return map;
        }
        for (Object[] row : claimRepository.countPendingClaimsByFoundItemIds(itemIds)) {
            if (row != null && row.length >= 2 && row[0] instanceof UUID id && row[1] instanceof Number count) {
                map.put(id, count.longValue());
            }
        }
        return map;
    }

    private Map<UUID, int[]> fetchPointsSummaryMap(List<UUID> itemIds) {
        Map<UUID, int[]> map = new java.util.HashMap<>();
        if (itemIds == null || itemIds.isEmpty() || reputationTransactionRepository == null) {
            return map;
        }
        for (Object[] row : reputationTransactionRepository.findFoundItemPointsSummaryByItemIds(itemIds)) {
            if (row != null && row.length >= 3 && row[0] instanceof UUID id
                    && row[1] instanceof ReputationTransactionStatus st
                    && row[2] instanceof Number pts) {
                int[] tuple = map.computeIfAbsent(id, k -> new int[2]);
                if (st == ReputationTransactionStatus.RESERVED) {
                    tuple[0] += pts.intValue();
                } else if (st == ReputationTransactionStatus.CREDITED) {
                    tuple[1] += pts.intValue();
                }
            }
        }
        return map;
    }

    private Page<FoundItemResponse> mapPageWithLinkedMatches(Page<FoundItemEntity> page) {
        return mapPageWithLinkedMatches(page, false);
    }

    private Page<FoundItemResponse> mapPageWithLinkedMatches(Page<FoundItemEntity> page, boolean includeOfficerPartyDetails) {
        List<UUID> itemIds = page.getContent().stream().map(FoundItemEntity::getId).toList();
        Map<UUID, List<LinkedMatchInfo>> linkedMap = matchingService.getLinkedMatchesByFoundItemIds(itemIds);
        Map<UUID, Long> claimCounts = fetchActiveClaimCountsMap(itemIds);
        Map<UUID, int[]> pointsMap = fetchPointsSummaryMap(itemIds);
        Map<UUID, com.campusfind.infrastructure.persistence.entity.ClaimEntity> completedClaimsMap = new java.util.HashMap<>();
        if (includeOfficerPartyDetails && !itemIds.isEmpty()) {
            for (var c : claimRepository.findByFoundItemIdInAndStatus(itemIds, com.campusfind.domain.claim.ClaimStatus.COMPLETED)) {
                completedClaimsMap.putIfAbsent(c.getFoundItem().getId(), c);
            }
        }
        return page.map(item -> {
            int[] pts = pointsMap.getOrDefault(item.getId(), new int[2]);
            var completedClaim = includeOfficerPartyDetails ? completedClaimsMap.get(item.getId()) : null;
            return mapToResponse(
                    item,
                    true,
                    linkedMap.getOrDefault(item.getId(), List.of()),
                    claimCounts.getOrDefault(item.getId(), 0L),
                    pts[0],
                    pts[1],
                    includeOfficerPartyDetails,
                    completedClaim);
        });
    }

    private UserEntity getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found with email: " + email));
    }

    private FoundItemResponse mapToResponse(FoundItemEntity entity, boolean includeSensitive) {
        List<LinkedMatchInfo> linkedMatches = includeSensitive
                ? matchingService.getLinkedMatchesByFoundItemIds(List.of(entity.getId()))
                        .getOrDefault(entity.getId(), List.of())
                : List.of();
        long activeClaims = includeSensitive
                ? fetchActiveClaimCountsMap(List.of(entity.getId())).getOrDefault(entity.getId(), 0L)
                : 0L;
        int[] pts = includeSensitive
                ? fetchPointsSummaryMap(List.of(entity.getId())).getOrDefault(entity.getId(), new int[2])
                : new int[2];
        return mapToResponse(entity, includeSensitive, linkedMatches, activeClaims, pts[0], pts[1]);
    }

    private FoundItemResponse mapToResponse(
            FoundItemEntity entity,
            boolean includeSensitive,
            List<LinkedMatchInfo> linkedMatches,
            long activeClaimsCount,
            int reservedPoints,
            int creditedPoints) {
        return mapToResponse(entity, includeSensitive, linkedMatches, activeClaimsCount, reservedPoints, creditedPoints, false, null);
    }

    private FoundItemResponse mapToResponse(
            FoundItemEntity entity,
            boolean includeSensitive,
            List<LinkedMatchInfo> linkedMatches,
            long activeClaimsCount,
            int reservedPoints,
            int creditedPoints,
            boolean includeOfficerPartyDetails,
            com.campusfind.infrastructure.persistence.entity.ClaimEntity completedClaim) {
        List<FoundItemImageResponse> imageResponses = entity.getImages().stream()
                .map(this::mapToImageResponse)
                .toList();

        String finderEmail = (includeSensitive && includeOfficerPartyDetails && entity.getFinder() != null)
                ? entity.getFinder().getEmail()
                : null;
        String finderIndexNumber = (includeSensitive && includeOfficerPartyDetails && entity.getFinder() != null)
                ? entity.getFinder().getIndexNumber()
                : null;

        UUID completedClaimId = completedClaim != null ? completedClaim.getId() : null;
        String claimantName = (completedClaim != null && completedClaim.getClaimant() != null)
                ? completedClaim.getClaimant().getFullName()
                : null;
        String claimantEmail = (completedClaim != null && completedClaim.getClaimant() != null)
                ? completedClaim.getClaimant().getEmail()
                : null;
        String claimantIndexNumber = null;
        if (completedClaim != null) {
            claimantIndexNumber = (completedClaim.getIndexNumber() != null && !completedClaim.getIndexNumber().isBlank())
                    ? completedClaim.getIndexNumber()
                    : (completedClaim.getClaimant() != null ? completedClaim.getClaimant().getIndexNumber() : null);
        }
        Instant collectedAt = null;
        if (completedClaim != null) {
            collectedAt = completedClaim.getClaimantCollectedAt() != null
                    ? completedClaim.getClaimantCollectedAt()
                    : completedClaim.getUpdatedAt();
        }

        return new FoundItemResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getCategory().getId(),
                entity.getCategory().getName(),
                entity.getLocation().getId(),
                entity.getLocation().getName(),
                entity.getSpecificLocation(),
                entity.getFoundAt(),
                entity.getDesignatedSecurityOffice().getId(),
                entity.getDesignatedSecurityOffice().getName(),
                entity.getHandoverStatus(),
                entity.getAvailabilityStatus(),
                includeSensitive ? entity.getFinder().getId() : null,
                includeSensitive ? entity.getFinder().getFullName() : null,
                entity.getReceivingOfficer() != null ? entity.getReceivingOfficer().getId() : null,
                entity.getReceivingOfficer() != null ? entity.getReceivingOfficer().getFullName() : null,
                entity.getHandoverConfirmedAt(),
                includeSensitive ? entity.getOfficerNotes() : null,
                imageResponses,
                includeSensitive && linkedMatches != null ? linkedMatches : List.of(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getWorkflowMode(),
                entity.getColour(),
                entity.getBrandModel(),
                entity.getSelfConfirmedHandoverAt(),
                entity.getOverdueAt(),
                entity.getHandoverStatus() == HandoverStatus.CONFIRMED,
                activeClaimsCount,
                reservedPoints,
                creditedPoints,
                finderEmail,
                finderIndexNumber,
                completedClaimId,
                claimantName,
                claimantEmail,
                claimantIndexNumber,
                collectedAt
        );
    }

    private FoundItemSummaryResponse mapToSummaryResponse(FoundItemEntity entity) {
        List<String> imageUrls = entity.getImages().stream()
                .map(FoundItemImageEntity::getPublicUrl)
                .toList();

        return new FoundItemSummaryResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getCategory().getId(),
                entity.getCategory().getName(),
                entity.getLocation().getId(),
                entity.getLocation().getName(),
                entity.getSpecificLocation(),
                entity.getFoundAt(),
                entity.getAvailabilityStatus(),
                imageUrls,
                entity.getCreatedAt()
        );
    }

    private PublicFoundItemResponse mapToPublicResponse(FoundItemEntity entity, UUID currentUserId, long activeClaimsCount) {
        List<String> imageUrls = entity.getImages().stream()
                .map(FoundItemImageEntity::getPublicUrl)
                .toList();
        boolean isFinder = currentUserId != null && entity.getFinder().getId().equals(currentUserId);

        return new PublicFoundItemResponse(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getCategory().getId(),
                entity.getCategory().getName(),
                entity.getLocation().getId(),
                entity.getLocation().getName(),
                entity.getFoundAt(),
                entity.getAvailabilityStatus(),
                imageUrls,
                isFinder,
                entity.getCreatedAt(),
                entity.getWorkflowMode(),
                entity.getHandoverStatus(),
                entity.getColour(),
                entity.getBrandModel(),
                entity.getHandoverStatus() == HandoverStatus.CONFIRMED,
                activeClaimsCount
        );
    }

    private FoundItemImageResponse mapToImageResponse(FoundItemImageEntity entity) {
        return new FoundItemImageResponse(
                entity.getId(),
                entity.getOriginalFilename(),
                entity.getStoragePath(),
                entity.getPublicUrl(),
                entity.getContentType(),
                entity.getFileSize(),
                entity.getCreatedAt()
        );
    }

    private HandoverLogResponse mapToLogResponse(FoundItemHandoverLogEntity entity) {
        return new HandoverLogResponse(
                entity.getId(),
                entity.getFoundItem().getId(),
                entity.getFinderId(),
                entity.getReceivingOfficerId(),
                entity.getSecurityOfficeId(),
                entity.getHandoverConfirmedAt(),
                entity.getNotes(),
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
            default -> ".jpg";
        };
    }
}
