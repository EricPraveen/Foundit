package com.campusfind.features.item.dto;

import com.campusfind.domain.item.HandoverStatus;
import com.campusfind.domain.item.ItemAvailabilityStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.matching.dto.LinkedMatchInfo;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record FoundItemResponse(
        UUID id,
        String title,
        String description,
        UUID categoryId,
        String categoryName,
        UUID locationId,
        String locationName,
        String specificLocation,
        Instant foundAt,
        UUID designatedSecurityOfficeId,
        String designatedSecurityOfficeName,
        HandoverStatus handoverStatus,
        ItemAvailabilityStatus availabilityStatus,
        UUID discoveredByUserId,
        String finderName,
        UUID receivedByOfficerId,
        String receivingOfficerName,
        Instant handoverConfirmedAt,
        String officerNotes,
        List<FoundItemImageResponse> images,
        List<LinkedMatchInfo> linkedMatches,
        Instant createdAt,
        Instant updatedAt,
        WorkflowMode workflowMode,
        String colour,
        String brandModel,
        Instant selfConfirmedHandoverAt,
        Instant overdueAt,
        boolean handoverVerifiedByOfficer
) {
    public FoundItemResponse(
            UUID id,
            String title,
            String description,
            UUID categoryId,
            String categoryName,
            UUID locationId,
            String locationName,
            String specificLocation,
            Instant foundAt,
            UUID designatedSecurityOfficeId,
            String designatedSecurityOfficeName,
            HandoverStatus handoverStatus,
            ItemAvailabilityStatus availabilityStatus,
            UUID discoveredByUserId,
            String finderName,
            UUID receivedByOfficerId,
            String receivingOfficerName,
            Instant handoverConfirmedAt,
            String officerNotes,
            List<FoundItemImageResponse> images,
            Instant createdAt,
            Instant updatedAt) {
        this(id, title, description, categoryId, categoryName, locationId, locationName, specificLocation,
                foundAt, designatedSecurityOfficeId, designatedSecurityOfficeName, handoverStatus,
                availabilityStatus, discoveredByUserId, finderName, receivedByOfficerId, receivingOfficerName,
                handoverConfirmedAt, officerNotes, images, List.of(), createdAt, updatedAt,
                WorkflowMode.SECURITY_MANAGED, null, null, null, null, handoverStatus == HandoverStatus.CONFIRMED);
    }

    public FoundItemResponse(
            UUID id,
            String title,
            String description,
            UUID categoryId,
            String categoryName,
            UUID locationId,
            String locationName,
            String specificLocation,
            Instant foundAt,
            UUID designatedSecurityOfficeId,
            String designatedSecurityOfficeName,
            HandoverStatus handoverStatus,
            ItemAvailabilityStatus availabilityStatus,
            UUID discoveredByUserId,
            String finderName,
            UUID receivedByOfficerId,
            String receivingOfficerName,
            Instant handoverConfirmedAt,
            String officerNotes,
            List<FoundItemImageResponse> images,
            List<LinkedMatchInfo> linkedMatches,
            Instant createdAt,
            Instant updatedAt) {
        this(id, title, description, categoryId, categoryName, locationId, locationName, specificLocation,
                foundAt, designatedSecurityOfficeId, designatedSecurityOfficeName, handoverStatus,
                availabilityStatus, discoveredByUserId, finderName, receivedByOfficerId, receivingOfficerName,
                handoverConfirmedAt, officerNotes, images, linkedMatches, createdAt, updatedAt,
                WorkflowMode.SECURITY_MANAGED, null, null, null, null, handoverStatus == HandoverStatus.CONFIRMED);
    }
}
