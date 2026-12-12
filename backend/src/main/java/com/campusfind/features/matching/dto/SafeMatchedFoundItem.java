package com.campusfind.features.matching.dto;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Privacy-safe representation of a matched Found Item exposed only to the Lost Report owner.
 * Omits finder identity, specific sub-location, officer notes, serial numbers, and custody metadata.
 */
public record SafeMatchedFoundItem(
        UUID foundItemId,
        String title,
        String description,
        UUID categoryId,
        String categoryName,
        UUID locationId,
        String locationName,
        Instant foundAt,
        ItemAvailabilityStatus availabilityStatus,
        WorkflowMode workflowMode,
        HandoverStatus handoverStatus,
        String colour,
        String brandModel,
        List<String> imageUrls
) {
    public SafeMatchedFoundItem(
            String title,
            String description,
            UUID categoryId,
            String categoryName,
            UUID locationId,
            String locationName,
            Instant foundAt,
            ItemAvailabilityStatus availabilityStatus) {
        this(null, title, description, categoryId, categoryName, locationId, locationName, foundAt,
                availabilityStatus, WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED, null, null, List.of());
    }
}
