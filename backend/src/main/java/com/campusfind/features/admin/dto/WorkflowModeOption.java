package com.campusfind.features.admin.dto;

import com.campusfind.domain.workflow.WorkflowMode;

public record WorkflowModeOption(
        WorkflowMode mode,
        String title,
        String description
) {}
