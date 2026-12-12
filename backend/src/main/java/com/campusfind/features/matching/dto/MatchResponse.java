package com.campusfind.features.matching.dto;

import com.campusfind.domain.matching.MatchDisplayStatus;
import com.campusfind.domain.matching.MatchRelevance;
import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.workflow.WorkflowMode;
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
        MatchSource matchSource,
        boolean canClaim,
        UUID claimId,
        SafeMatchedFoundItem matchedItem,
        Instant verifiedAt,
        Instant createdAt,
        Instant updatedAt,
        WorkflowMode workflowMode
) {
    public MatchResponse(
            UUID id,
            UUID lostReportId,
            String lostReportTitle,
            MatchRelevance relevance,
            int matchScore,
            List<String> matchReasons,
            MatchDisplayStatus status,
            MatchSource matchSource,
            boolean canClaim,
            UUID claimId,
            SafeMatchedFoundItem matchedItem,
            Instant verifiedAt,
            Instant createdAt,
            Instant updatedAt) {
        this(id, lostReportId, lostReportTitle, relevance, matchScore, matchReasons, status,
                matchSource, canClaim, claimId, matchedItem, verifiedAt, createdAt, updatedAt,
                WorkflowMode.SECURITY_MANAGED);
    }
}
