package com.campusfind.features.admin;

import com.campusfind.features.admin.dto.WorkflowModeConfigResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/system/workflow-mode")
@Tag(name = "System Workflow Mode", description = "Inspect active Lost & Found platform operating mode")
public class WorkflowModeController {

    private final WorkflowConfigService workflowConfigService;

    public WorkflowModeController(WorkflowConfigService workflowConfigService) {
        this.workflowConfigService = workflowConfigService;
    }

    @GetMapping
    @Operation(summary = "Get active Lost & Found workflow mode", description = "Returns the active operating mode (SECURITY_MANAGED or STUDENT_REPORTED_SECURITY_COLLECTION) and mode metadata.")
    public ResponseEntity<WorkflowModeConfigResponse> getActiveWorkflowMode() {
        return ResponseEntity.ok(workflowConfigService.getWorkflowModeConfig());
    }
}
