package com.campusfind.common.event;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.workflow.WorkflowMode;
import java.util.UUID;

public record MatchIdentifiedEvent(
        UUID matchId,
        UUID recipientUserId,
        UUID lostReportId,
        String lostReportTitle,
        String matchedCategoryName,
        String relevance,
        MatchSource matchSource,
        WorkflowMode workflowMode,
        HandoverStatus foundItemHandoverStatus
) {
    public MatchIdentifiedEvent(
            UUID matchId,
            UUID recipientUserId,
            UUID lostReportId,
            String lostReportTitle,
            String matchedCategoryName,
            String relevance) {
        this(matchId, recipientUserId, lostReportId, lostReportTitle, matchedCategoryName, relevance,
                MatchSource.RULE_BASED, WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED);
    }

    public MatchIdentifiedEvent(
            UUID matchId,
            UUID recipientUserId,
            UUID lostReportId,
            String lostReportTitle,
            String matchedCategoryName,
            String relevance,
            MatchSource matchSource) {
        this(matchId, recipientUserId, lostReportId, lostReportTitle, matchedCategoryName, relevance,
                matchSource, WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED);
    }
}
