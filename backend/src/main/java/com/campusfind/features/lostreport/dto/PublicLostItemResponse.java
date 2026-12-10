package com.campusfind.features.lostreport.dto;

import com.campusfind.domain.lostreport.LostReportStatus;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Anonymized public Lost Item response safe for shared university student discovery.
 * Excludes student identity, contact details, index numbers, specific sub-location,
 * private distinctive features, and internal officer/resolution notes.
 */
public record PublicLostItemResponse(
        UUID id,
        String title,
        String description,
        UUID categoryId,
        String categoryName,
        UUID locationId,
        String locationName,
        Instant lostAt,
        LostReportStatus status,
        List<String> imageUrls,
        Instant createdAt
) {}
