package com.campusfind.features.matching.dto;

import com.campusfind.domain.item.ItemAvailabilityStatus;
import java.time.Instant;
import java.util.UUID;

/**
 * Privacy-safe representation of a matched Found Item exposed only to the Lost Report owner.
 * Omits finder identity, internal foundItemId, specific sub-location, officer notes, and custody metadata.
 */
public record SafeMatchedFoundItem(
        String title,
        String description,
        UUID categoryId,
        String categoryName,
        UUID locationId,
        String locationName,
        Instant foundAt,
        ItemAvailabilityStatus availabilityStatus
) {}
