package com.campusfind.common.event;

import java.util.UUID;

public record MatchIdentifiedEvent(
        UUID matchId,
        UUID recipientUserId,
        UUID lostReportId,
        String lostReportTitle,
        String matchedCategoryName,
        String relevance
) {}
