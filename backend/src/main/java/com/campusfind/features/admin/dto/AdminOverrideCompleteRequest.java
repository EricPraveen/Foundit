package com.campusfind.features.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record AdminOverrideCompleteRequest(
        UUID winningClaimId,

        boolean creditReservedPoints,

        @NotBlank(message = "Administrative reason is required for manual completion override")
        @Size(min = 5, max = 500, message = "Reason must be between 5 and 500 characters")
        String reason
) {}
