package com.campusfind.features.admin.dto;

import com.campusfind.domain.workflow.WorkflowMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record SwitchWorkflowModeRequest(
        @NotNull(message = "Workflow mode is required")
        WorkflowMode workflowMode,

        @NotBlank(message = "A brief reason is required when changing workflow mode")
        @Size(min = 3, max = 500, message = "Reason must be between 3 and 500 characters")
        String reason
) {}
