package com.campusfind.features.claim.dto;

import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.UUID;

public record ClaimSummaryResponse(
        UUID id,
        UUID foundItemId,
        String foundItemTitle,
        ClaimStatus status,
        Instant submittedAt,
        Instant reviewedAt,
        WorkflowMode workflowMode,
        HandoverStatus foundItemHandoverStatus,
        ItemAvailabilityStatus foundItemAvailabilityStatus,
        UUID lostReportId,
        String lostReportTitle,
        Instant claimantCollectedAt
) {
    public ClaimSummaryResponse(
            UUID id,
            UUID foundItemId,
            String foundItemTitle,
            ClaimStatus status,
            Instant submittedAt,
            Instant reviewedAt) {
        this(id, foundItemId, foundItemTitle, status, submittedAt, reviewedAt,
                WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED,
                ItemAvailabilityStatus.AVAILABLE, null, null, null);
    }
}
