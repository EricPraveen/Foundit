package com.campusfind.common.event;

import com.campusfind.domain.matching.MatchSource;
import java.util.UUID;

public record MatchIdentifiedEvent(
        UUID matchId,
        UUID recipientUserId,
        UUID lostReportId,
        String lostReportTitle,
        String matchedCategoryName,
        String relevance,
        MatchSource matchSource
) {
    public MatchIdentifiedEvent(
            UUID matchId,
            UUID recipientUserId,
            UUID lostReportId,
            String lostReportTitle,
            String matchedCategoryName,
            String relevance) {
        this(matchId, recipientUserId, lostReportId, lostReportTitle, matchedCategoryName, relevance, MatchSource.RULE_BASED);
    }
}
