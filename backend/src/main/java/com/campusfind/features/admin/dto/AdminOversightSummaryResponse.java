package com.campusfind.features.admin.dto;

import com.campusfind.domain.workflow.WorkflowMode;

public record AdminOversightSummaryResponse(
        WorkflowMode activeWorkflowMode,
        long totalLostReports,
        long totalFoundReports,
        long itemsWithFinder,
        long itemsHandedOverMode2,
        long activeClaims,
        long completedClaims,
        long overdueHandovers,
        long reservedPointsTotal,
        long creditedPointsTotal,
        long reportsRequiringAttention,
        long multipleClaimCases
) {}
