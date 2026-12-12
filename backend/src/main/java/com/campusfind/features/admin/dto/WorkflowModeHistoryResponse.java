package com.campusfind.features.admin.dto;

import com.campusfind.domain.workflow.WorkflowMode;
import java.time.Instant;
import java.util.UUID;

public record WorkflowModeHistoryResponse(
        UUID id,
        WorkflowMode previousMode,
        WorkflowMode newMode,
        UUID changedByUserId,
        String changedByEmail,
        String changedByName,
        String reason,
        Instant changedAt
) {}
