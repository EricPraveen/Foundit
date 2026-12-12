package com.campusfind.features.admin.dto;

import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.List;

public record WorkflowModeConfigResponse(
        WorkflowMode activeMode,
        String modeTitle,
        String modeDescription,
        Instant updatedAt,
        List<WorkflowModeOption> availableModes
) {}
