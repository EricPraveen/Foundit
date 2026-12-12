package com.campusfind.features.admin;

import com.campusfind.features.admin.dto.SwitchWorkflowModeRequest;
import com.campusfind.features.admin.dto.SystemConfigResponse;
import com.campusfind.features.admin.dto.WorkflowModeConfigResponse;
import com.campusfind.features.admin.dto.WorkflowModeHistoryResponse;
import com.campusfind.features.notification.NotificationProperties;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.security.Principal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/system-config")
@Tag(name = "Administrative System Configuration", description = "Inspect system-level operational thresholds, workflow modes, notification parameters, and storage policies")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class AdminSystemConfigController {

    private final NotificationProperties notificationProperties;
    private final WorkflowConfigService workflowConfigService;

    @Value("${app.storage.provider:local}")
    private String storageProvider;

    @Value("${app.reputation.default-handover-points:10}")
    private int defaultHandoverPoints;

    @Value("${app.reputation.default-collection-points:0}")
    private int defaultCollectionPoints;

    @Autowired
    public AdminSystemConfigController(
            NotificationProperties notificationProperties,
            WorkflowConfigService workflowConfigService) {
        this.notificationProperties = notificationProperties;
        this.workflowConfigService = workflowConfigService;
    }

    @GetMapping
    @Operation(summary = "Get system operational configuration and policies", description = "Super Admin endpoint to inspect active policy parameters, workflow mode, thresholds, and infrastructure settings.")
    public ResponseEntity<SystemConfigResponse> getSystemConfig() {
        SystemConfigResponse response = new SystemConfigResponse(
                notificationProperties.isUnclaimedEnabled(),
                notificationProperties.getUnclaimedThresholdDays(),
                24,
                notificationProperties.isEmailEnabled(),
                notificationProperties.getMaxEmailRetries(),
                notificationProperties.getEmailRetryDelaySeconds(),
                defaultHandoverPoints,
                defaultCollectionPoints,
                storageProvider,
                notificationProperties.getBaseUrl(),
                "Operational policies are managed via environment variables and application profiles. Category-based reputation rules can be calibrated dynamically under /api/v1/admin/reputation-rules.",
                workflowConfigService.getActiveWorkflowMode()
        );
        return ResponseEntity.ok(response);
    }

    @PutMapping("/workflow-mode")
    @Operation(summary = "Switch active Lost & Found workflow mode", description = "Super Admin endpoint to change the active operating mode for newly created reports without altering existing records.")
    public ResponseEntity<WorkflowModeConfigResponse> switchWorkflowMode(
            Principal principal,
            @Valid @RequestBody SwitchWorkflowModeRequest request) {
        return ResponseEntity.ok(workflowConfigService.switchWorkflowMode(principal.getName(), request));
    }

    @GetMapping("/workflow-mode/history")
    @Operation(summary = "Get workflow mode configuration history", description = "Retrieves the audit trail of active workflow mode changes.")
    public ResponseEntity<Page<WorkflowModeHistoryResponse>> getWorkflowModeHistory(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, 50)));
        return ResponseEntity.ok(workflowConfigService.getWorkflowModeHistory(pageable));
    }
}
