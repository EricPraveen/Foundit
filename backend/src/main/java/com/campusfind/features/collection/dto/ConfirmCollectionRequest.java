package com.campusfind.features.collection.dto;

import jakarta.validation.constraints.Size;
import java.util.UUID;

public record ConfirmCollectionRequest(
        @Size(max = 1000, message = "Officer notes must not exceed 1000 characters")
        String officerNotes,

        UUID linkedLostReportId,

        @Size(max = 64, message = "Lost report reference must not exceed 64 characters")
        String linkedLostReportRef
) {
    public ConfirmCollectionRequest(String officerNotes, UUID linkedLostReportId) {
        this(officerNotes, linkedLostReportId, null);
    }
}
