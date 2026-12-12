package com.campusfind.infrastructure.persistence.entity;

import com.campusfind.domain.workflow.WorkflowMode;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "workflow_mode_history")
public class WorkflowModeHistoryEntity {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(name = "previous_mode", length = 50)
    private WorkflowMode previousMode;

    @Enumerated(EnumType.STRING)
    @Column(name = "new_mode", length = 50, nullable = false)
    private WorkflowMode newMode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "changed_by_user_id")
    private UserEntity changedBy;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @Column(name = "changed_at", nullable = false, updatable = false)
    private Instant changedAt;

    public WorkflowModeHistoryEntity() {}

    public WorkflowModeHistoryEntity(
            WorkflowMode previousMode,
            WorkflowMode newMode,
            UserEntity changedBy,
            String reason) {
        this.id = UUID.randomUUID();
        this.previousMode = previousMode;
        this.newMode = newMode;
        this.changedBy = changedBy;
        this.reason = reason;
        this.changedAt = Instant.now();
    }

    @PrePersist
    public void onPrePersist() {
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        if (this.changedAt == null) {
            this.changedAt = Instant.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public WorkflowMode getPreviousMode() {
        return previousMode;
    }

    public WorkflowMode getNewMode() {
        return newMode;
    }

    public UserEntity getChangedBy() {
        return changedBy;
    }

    public String getReason() {
        return reason;
    }

    public Instant getChangedAt() {
        return changedAt;
    }
}
