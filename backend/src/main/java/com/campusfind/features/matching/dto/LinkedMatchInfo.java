package com.campusfind.features.matching.dto;

import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.matching.MatchStatus;
import java.time.Instant;
import java.util.UUID;

/**
 * Privacy-safe representation of a Lost Report linked to a Found Item.
 * Exposes only anonymized Lost Item summary fields without the Lost Report owner's PII.
 */
public record LinkedMatchInfo(
        UUID matchId,
        UUID foundItemId,
        UUID lostReportId,
        String lostReportTitle,
        String lostItemCategoryName,
        String lostItemLocationName,
        Instant lostAt,
        MatchSource matchSource,
        MatchStatus matchStatus,
        Instant createdAt,
        Instant verifiedByHandoverAt
) {}
