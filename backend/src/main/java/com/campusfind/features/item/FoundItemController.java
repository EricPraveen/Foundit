package com.campusfind.features.item;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.features.item.dto.CreateFoundItemRequest;
import com.campusfind.features.item.dto.FoundItemImageResponse;
import com.campusfind.features.item.dto.FoundItemResponse;
import com.campusfind.features.item.dto.FoundItemSummaryResponse;
import com.campusfind.features.item.dto.PublicFoundItemResponse;
import com.campusfind.features.item.dto.UpdateFoundItemRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/found-items")
@Tag(name = "Found Items", description = "Found item reporting, finder management, and officer discovery APIs")
public class FoundItemController {

    private final FoundItemService foundItemService;

    public FoundItemController(FoundItemService foundItemService) {
        this.foundItemService = foundItemService;
    }

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Submit a Found Item Report", description = "Students submit a found item report. The item is placed in PENDING_HANDOVER status until physical handover.")
    public ResponseEntity<FoundItemResponse> reportFoundItem(
            Principal principal,
            @Valid @RequestBody CreateFoundItemRequest request) {
        FoundItemResponse response = foundItemService.reportFoundItem(principal.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SECURITY_OFFICER', 'SUPER_ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Browse available found items (Officer/Admin only)", description = "Restricted to Security Officers and Super Admins. Returns physically verified AVAILABLE found items.")
    public ResponseEntity<Page<FoundItemSummaryResponse>> getAvailableFoundItems(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) UUID locationId,
            @RequestParam(required = false) Instant fromDate,
            @RequestParam(required = false) Instant toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "foundAt,desc") String sort) {

        String[] sortParts = sort.split(",");
        String property = sortParts[0];
        Sort.Direction direction = sortParts.length > 1 && sortParts[1].equalsIgnoreCase("asc") 
                ? Sort.Direction.ASC 
                : Sort.Direction.DESC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        Page<FoundItemSummaryResponse> results = foundItemService.getAvailableFoundItems(
                query, categoryId, locationId, fromDate, toDate, pageable);
        return ResponseEntity.ok(results);
    }

    private static final Set<String> ALLOWED_PUBLIC_SORT_FIELDS = Set.of("foundAt", "createdAt", "title");

    @GetMapping("/public")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Browse verified found items (Privacy-Protected)", description = "Authenticated student discovery endpoint returning Security Officer-verified found items with limited public fields. Excludes pending handovers, finder identities, internal officer notes, and exact storage details.")
    public ResponseEntity<Page<PublicFoundItemResponse>> browsePublicFoundItems(
            Principal principal,
            @RequestParam(required = false) String query,
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) UUID locationId,
            @RequestParam(required = false) Instant fromDate,
            @RequestParam(required = false) Instant toDate,
            @RequestParam(required = false) ItemAvailabilityStatus status,
            @RequestParam(required = false) HandoverStatus handoverStatus,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "foundAt,desc") String sort) {
        String[] sortParts = sort.split(",");
        String requestedProperty = sortParts[0];
        String property = ALLOWED_PUBLIC_SORT_FIELDS.contains(requestedProperty) ? requestedProperty : "foundAt";
        Sort.Direction direction = sortParts.length > 1 && sortParts[1].equalsIgnoreCase("asc")
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 50));

        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(direction, property));
        return ResponseEntity.ok(
                foundItemService.getPublicFoundItems(
                        query, categoryId, locationId, fromDate, toDate, status, handoverStatus, pageable,
                        principal != null ? principal.getName() : null));
    }

    @GetMapping("/public/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get privacy-protected public found item details", description = "Returns approved public fields for verified found items only. Pending handovers, unavailable items, finder identity, and officer details are excluded.")
    public ResponseEntity<PublicFoundItemResponse> getPublicFoundItemById(
            @PathVariable UUID id,
            Principal principal) {
        return ResponseEntity.ok(
                foundItemService.getPublicFoundItemById(id, principal != null ? principal.getName() : null));
    }

    @GetMapping("/me")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get my submitted found reports", description = "Retrieves all found reports submitted by the authenticated student (including pending handovers).")
    public ResponseEntity<Page<FoundItemResponse>> getMyFoundReports(
            Principal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<FoundItemResponse> reports = foundItemService.getMyFoundReports(principal.getName(), pageable);
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get found item details", description = "Retrieves specific found item details. Public users only view AVAILABLE items with masked finder info.")
    public ResponseEntity<FoundItemResponse> getFoundItemById(
            @PathVariable UUID id,
            Principal principal) {
        String email = principal != null ? principal.getName() : null;
        FoundItemResponse response = foundItemService.getFoundItemById(id, email);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update a pending found item report", description = "Allows the finder to update details before the physical handover occurs.")
    public ResponseEntity<FoundItemResponse> updateFoundItem(
            @PathVariable UUID id,
            Principal principal,
            @Valid @RequestBody UpdateFoundItemRequest request) {
        FoundItemResponse response = foundItemService.updateFoundItem(id, principal.getName(), request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/cancel")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Cancel a pending found item report", description = "Allows the finder to cancel a report before handover / active claim.")
    public ResponseEntity<FoundItemResponse> cancelFoundReport(
            @PathVariable UUID id,
            Principal principal) {
        FoundItemResponse response = foundItemService.cancelFoundReport(id, principal.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/{id}/confirm-handover")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Confirm physical handover to Security Office (Mode 2 finder action)", description = "In Mode 2, allows the finder to confirm they have handed the item over to the University Security Office, publishing it to Browse Found Items and reserving finder points.")
    public ResponseEntity<FoundItemResponse> confirmStudentHandover(
            @PathVariable UUID id,
            Principal principal) {
        FoundItemResponse response = foundItemService.confirmStudentHandover(id, principal.getName());
        return ResponseEntity.ok(response);
    }

    @PostMapping(value = "/{id}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Upload image for found item report", description = "Uploads JPEG, PNG, or WebP image (max 5 MB). Accessible by finder or officer.")
    public ResponseEntity<FoundItemImageResponse> uploadImage(
            @PathVariable UUID id,
            Principal principal,
            @Parameter(description = "Image file (JPEG, PNG, WebP up to 5MB)")
            @RequestPart("file") MultipartFile file) {
        FoundItemImageResponse response = foundItemService.uploadImage(id, principal.getName(), file);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @DeleteMapping("/{id}/images/{imageId}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete image from found item report", description = "Deletes an image from the report and storage.")
    public ResponseEntity<Void> deleteImage(
            @PathVariable UUID id,
            @PathVariable UUID imageId,
            Principal principal) {
        foundItemService.deleteImage(id, imageId, principal.getName());
        return ResponseEntity.noContent().build();
    }
}
