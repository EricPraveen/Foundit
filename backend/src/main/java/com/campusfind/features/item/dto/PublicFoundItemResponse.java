package com.campusfind.features.item.dto;

import com.campusfind.domain.item.ItemAvailabilityStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Privacy-protected public Found Item DTO for authenticated student discovery.
 * Strictly excludes finder identity, internal custody office/storage details,
 * exact sub-location, receiving officer details, officer notes, and linked matches.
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
        Instant createdAt
) {}
