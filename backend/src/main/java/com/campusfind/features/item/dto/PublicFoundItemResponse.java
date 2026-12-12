package com.campusfind.features.item.dto;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Privacy-protected public Found Item DTO for authenticated student discovery.
 * Strictly excludes finder identity, internal custody office/storage details,
 * exact sub-location, receiving officer details, officer notes, serial numbers, and linked matches.
 */
public record PublicFoundItemResponse(
        UUID id,
        String title,
        String description,
        UUID categoryId,
        String categoryName,
        UUID locationId,
        String locationName,
        Instant foundAt,
        ItemAvailabilityStatus availabilityStatus,
        List<String> imageUrls,
        boolean reportedByCurrentUser,
        Instant createdAt,
        WorkflowMode workflowMode,
        HandoverStatus handoverStatus,
        String colour,
        String brandModel,
        boolean handoverVerifiedByOfficer,
        long activeClaimsCount
) {
    public PublicFoundItemResponse(
            UUID id,
            String title,
            String description,
            UUID categoryId,
            String categoryName,
            UUID locationId,
            String locationName,
            Instant foundAt,
            ItemAvailabilityStatus availabilityStatus,
            List<String> imageUrls,
            boolean reportedByCurrentUser,
            Instant createdAt) {
        this(id, title, description, categoryId, categoryName, locationId, locationName,
                foundAt, availabilityStatus, imageUrls, reportedByCurrentUser, createdAt,
                WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED, null, null, true, 0L);
    }
}
