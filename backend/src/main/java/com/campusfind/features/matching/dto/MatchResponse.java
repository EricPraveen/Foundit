package com.campusfind.features.matching.dto;

import com.campusfind.domain.matching.MatchDisplayStatus;
import com.campusfind.domain.matching.MatchRelevance;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record MatchResponse(
        UUID id,
        UUID lostReportId,
        String lostReportTitle,
        MatchRelevance relevance,
        int matchScore,
        List<String> matchReasons,
        MatchDisplayStatus status,
        boolean canClaim,
        UUID claimId,
        SafeMatchedFoundItem matchedItem,
        Instant createdAt,
        Instant updatedAt
) {}
