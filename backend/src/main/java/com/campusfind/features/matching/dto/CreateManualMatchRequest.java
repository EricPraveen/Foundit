package com.campusfind.features.matching.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CreateManualMatchRequest(
        @NotNull(message = "Lost report ID is required")
        UUID lostReportId,

        @NotNull(message = "Found item ID is required")
        UUID foundItemId
) {}
