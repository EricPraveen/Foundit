package com.campusfind.features.item.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.UUID;

public record CreateFoundItemRequest(
        @NotBlank(message = "Title is required")
        @Size(min = 3, max = 200, message = "Title must be between 3 and 200 characters")
        String title,

        @NotBlank(message = "Description is required")
        @Size(min = 5, max = 2000, message = "Description must be between 5 and 2000 characters")
        String description,

        @NotNull(message = "Category ID is required")
        UUID categoryId,

        @NotNull(message = "Location ID is required")
        UUID locationId,

        @Size(max = 255, message = "Specific location must not exceed 255 characters")
        String specificLocation,

        @NotNull(message = "Date and time when found is required")
        @PastOrPresent(message = "Found time cannot be in the future")
        Instant foundAt,

        @NotNull(message = "Designated Security Office ID is required")
        UUID designatedSecurityOfficeId,

        UUID linkedLostReportId,

        @Size(max = 80, message = "Colour must not exceed 80 characters")
        String colour,

        @Size(max = 120, message = "Brand/model must not exceed 120 characters")
        String brandModel,

        Boolean handedOver
) {
    public CreateFoundItemRequest(
            String title,
            String description,
            UUID categoryId,
            UUID locationId,
            String specificLocation,
            Instant foundAt,
            UUID designatedSecurityOfficeId) {
        this(title, description, categoryId, locationId, specificLocation, foundAt,
                designatedSecurityOfficeId, null, null, null, null);
    }

    public CreateFoundItemRequest(
            String title,
            String description,
            UUID categoryId,
            UUID locationId,
            String specificLocation,
            Instant foundAt,
            UUID designatedSecurityOfficeId,
            UUID linkedLostReportId) {
        this(title, description, categoryId, locationId, specificLocation, foundAt,
                designatedSecurityOfficeId, linkedLostReportId, null, null, null);
    }
}
