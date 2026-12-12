package com.campusfind.features.claim.dto;

import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record ClaimResponse(
        UUID id,
        UUID foundItemId,
        String foundItemTitle,
        UUID designatedSecurityOfficeId,
        String designatedSecurityOfficeName,
        ClaimantSummary claimant,
        String ownershipDescription,
        ClaimStatus status,
        UUID reviewingOfficerId,
        String reviewingOfficerName,
        String reviewNotes,
        String rejectionReason,
        Instant submittedAt,
        Instant reviewedAt,
        Instant cancelledAt,
        List<ClaimEvidenceResponse> evidence,
        Instant createdAt,
        Instant updatedAt,
        WorkflowMode workflowMode,
        HandoverStatus foundItemHandoverStatus,
        ItemAvailabilityStatus foundItemAvailabilityStatus,
        UUID lostReportId,
        String lostReportTitle,
        Instant claimantCollectedAt,
        boolean intendedCollection
) {
    public ClaimResponse(
            UUID id,
            UUID foundItemId,
            String foundItemTitle,
            UUID designatedSecurityOfficeId,
            String designatedSecurityOfficeName,
            ClaimantSummary claimant,
            String ownershipDescription,
            ClaimStatus status,
            UUID reviewingOfficerId,
            String reviewingOfficerName,
            String reviewNotes,
            String rejectionReason,
            Instant submittedAt,
            Instant reviewedAt,
            Instant cancelledAt,
            List<ClaimEvidenceResponse> evidence,
            Instant createdAt,
            Instant updatedAt) {
        this(id, foundItemId, foundItemTitle, designatedSecurityOfficeId, designatedSecurityOfficeName,
                claimant, ownershipDescription, status, reviewingOfficerId, reviewingOfficerName,
                reviewNotes, rejectionReason, submittedAt, reviewedAt, cancelledAt, evidence,
                createdAt, updatedAt, WorkflowMode.SECURITY_MANAGED, HandoverStatus.CONFIRMED,
                ItemAvailabilityStatus.AVAILABLE, null, null, null, true);
    }
}
