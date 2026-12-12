package com.campusfind.features.admin;

import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.features.admin.dto.SwitchWorkflowModeRequest;
import com.campusfind.features.admin.dto.WorkflowModeConfigResponse;
import com.campusfind.features.admin.dto.WorkflowModeHistoryResponse;
import com.campusfind.features.admin.dto.WorkflowModeOption;
import com.campusfind.features.audit.AuditService;
import com.campusfind.infrastructure.persistence.SystemSettingEntity;
import com.campusfind.infrastructure.persistence.SystemSettingRepository;
import com.campusfind.infrastructure.persistence.entity.UserEntity;
import com.campusfind.infrastructure.persistence.entity.WorkflowModeHistoryEntity;
import com.campusfind.infrastructure.persistence.repository.UserRepository;
import com.campusfind.infrastructure.persistence.repository.WorkflowModeHistoryRepository;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class WorkflowConfigService {

    public static final String ACTIVE_MODE_SETTING_KEY = "workflow.active_mode";

    private final SystemSettingRepository systemSettingRepository;
    private final WorkflowModeHistoryRepository workflowModeHistoryRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public WorkflowConfigService(
            SystemSettingRepository systemSettingRepository,
            WorkflowModeHistoryRepository workflowModeHistoryRepository,
            UserRepository userRepository,
            AuditService auditService) {
        this.systemSettingRepository = systemSettingRepository;
        this.workflowModeHistoryRepository = workflowModeHistoryRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public WorkflowMode getActiveWorkflowMode() {
        return systemSettingRepository.findByKey(ACTIVE_MODE_SETTING_KEY)
                .map(setting -> parseWorkflowMode(setting.getValue()))
                .orElse(WorkflowMode.SECURITY_MANAGED);
    }

    @Transactional(readOnly = true)
    public WorkflowModeConfigResponse getWorkflowModeConfig() {
        SystemSettingEntity setting = systemSettingRepository.findByKey(ACTIVE_MODE_SETTING_KEY).orElse(null);
        WorkflowMode active = setting != null ? parseWorkflowMode(setting.getValue()) : WorkflowMode.SECURITY_MANAGED;
        Instant updatedAt = setting != null ? setting.getUpdatedAt() : Instant.now();

        List<WorkflowModeOption> options = Arrays.stream(WorkflowMode.values())
                .map(mode -> new WorkflowModeOption(mode, mode.getTitle(), mode.getDescription()))
                .toList();

        return new WorkflowModeConfigResponse(
                active,
                active.getTitle(),
                active.getDescription(),
                updatedAt,
                options
        );
    }

    @Transactional
    public WorkflowModeConfigResponse switchWorkflowMode(String adminEmail, SwitchWorkflowModeRequest request) {
        UserEntity admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin user not found: " + adminEmail));

        WorkflowMode previous = getActiveWorkflowMode();
        WorkflowMode nextMode = request.workflowMode();
        String trimmedReason = request.reason().trim();

        Instant now = Instant.now();
        SystemSettingEntity setting = systemSettingRepository.findByKey(ACTIVE_MODE_SETTING_KEY)
                .orElseGet(() -> new SystemSettingEntity(
                        ACTIVE_MODE_SETTING_KEY,
                        nextMode.name(),
                        "Active Lost & Found operating mode",
                        now
                ));

        setting.setValue(nextMode.name());
        setting.setUpdatedAt(now);
        systemSettingRepository.save(setting);

        WorkflowModeHistoryEntity history = new WorkflowModeHistoryEntity(previous, nextMode, admin, trimmedReason);
        workflowModeHistoryRepository.save(history);

        auditService.recordSuccess(
                admin.getId(),
                admin.getEmail(),
                admin.getRole().name(),
                "WORKFLOW_MODE_CHANGED",
                "SYSTEM_CONFIG",
                ACTIVE_MODE_SETTING_KEY,
                "Workflow mode switched from " + previous + " to " + nextMode + ". Reason: " + trimmedReason
        );

        return getWorkflowModeConfig();
    }

    @Transactional(readOnly = true)
    public Page<WorkflowModeHistoryResponse> getWorkflowModeHistory(Pageable pageable) {
        return workflowModeHistoryRepository.findAllByOrderByChangedAtDesc(pageable)
                .map(h -> new WorkflowModeHistoryResponse(
                        h.getId(),
                        h.getPreviousMode(),
                        h.getNewMode(),
                        h.getChangedBy() != null ? h.getChangedBy().getId() : null,
                        h.getChangedBy() != null ? h.getChangedBy().getEmail() : null,
                        h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                        h.getReason(),
                        h.getChangedAt()
                ));
    }

    private WorkflowMode parseWorkflowMode(String rawValue) {
        if (rawValue == null || rawValue.isBlank()) {
            return WorkflowMode.SECURITY_MANAGED;
        }
        try {
            return WorkflowMode.valueOf(rawValue.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return WorkflowMode.SECURITY_MANAGED;
        }
    }
}
