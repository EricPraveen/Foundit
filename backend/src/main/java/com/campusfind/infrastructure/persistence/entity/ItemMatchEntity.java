package com.campusfind.infrastructure.persistence.entity;

import com.campusfind.domain.matching.MatchRelevance;
import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.matching.MatchStatus;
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
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "item_matches",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_item_matches_lost_found",
                columnNames = {"lost_report_id", "found_item_id"}
        )
)
public class ItemMatchEntity {

    @Id
    @Column(name = "id", nullable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lost_report_id", nullable = false)
    private LostReportEntity lostReport;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "found_item_id", nullable = false)
    private FoundItemEntity foundItem;

    @Column(name = "match_score", nullable = false)
    private int matchScore;

    @Enumerated(EnumType.STRING)
    @Column(name = "relevance_level", length = 20, nullable = false)
    private MatchRelevance relevanceLevel;

    @Column(name = "match_reasons", columnDefinition = "TEXT", nullable = false)
    private String matchReasons;

    @Enumerated(EnumType.STRING)
    @Column(name = "match_source", length = 20, nullable = false)
    private MatchSource matchSource = MatchSource.RULE_BASED;

    @Enumerated(EnumType.STRING)
    @Column(name = "match_status", length = 30, nullable = false)
    private MatchStatus matchStatus = MatchStatus.READY_FOR_OWNER_REVIEW;

    @Enumerated(EnumType.STRING)
    @Column(name = "workflow_mode", length = 50, nullable = false)
    private WorkflowMode workflowMode = WorkflowMode.SECURITY_MANAGED;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by_user_id")
    private UserEntity createdByUser;

    @Column(name = "verified_by_handover_at")
    private Instant verifiedByHandoverAt;

    @Column(name = "notified_at")
    private Instant notifiedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    public ItemMatchEntity() {}

    public ItemMatchEntity(
            LostReportEntity lostReport,
            FoundItemEntity foundItem,
            int matchScore,
            MatchRelevance relevanceLevel,
            String matchReasons) {
        this(lostReport, foundItem, matchScore, relevanceLevel, matchReasons,
                MatchSource.RULE_BASED, MatchStatus.READY_FOR_OWNER_REVIEW, null);
    }

    public ItemMatchEntity(
            LostReportEntity lostReport,
            FoundItemEntity foundItem,
            int matchScore,
            MatchRelevance relevanceLevel,
            String matchReasons,
            MatchSource matchSource,
            MatchStatus matchStatus,
            UserEntity createdByUser) {
        this.id = UUID.randomUUID();
        this.lostReport = lostReport;
        this.foundItem = foundItem;
        this.matchScore = matchScore;
        this.relevanceLevel = relevanceLevel;
        this.matchReasons = matchReasons;
        this.matchSource = matchSource != null ? matchSource : MatchSource.RULE_BASED;
        this.matchStatus = matchStatus != null ? matchStatus : MatchStatus.READY_FOR_OWNER_REVIEW;
        this.createdByUser = createdByUser;
    }

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        if (this.id == null) {
            this.id = UUID.randomUUID();
        }
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public LostReportEntity getLostReport() {
        return lostReport;
    }

    public void setLostReport(LostReportEntity lostReport) {
        this.lostReport = lostReport;
    }

    public FoundItemEntity getFoundItem() {
        return foundItem;
    }

    public void setFoundItem(FoundItemEntity foundItem) {
        this.foundItem = foundItem;
    }

    public int getMatchScore() {
        return matchScore;
    }

    public void setMatchScore(int matchScore) {
        this.matchScore = matchScore;
    }

    public MatchRelevance getRelevanceLevel() {
        return relevanceLevel;
    }

    public void setRelevanceLevel(MatchRelevance relevanceLevel) {
        this.relevanceLevel = relevanceLevel;
    }

    public String getMatchReasons() {
        return matchReasons;
    }

    public void setMatchReasons(String matchReasons) {
        this.matchReasons = matchReasons;
    }

    public Instant getNotifiedAt() {
        return notifiedAt;
    }

    public void setNotifiedAt(Instant notifiedAt) {
        this.notifiedAt = notifiedAt;
    }

    public MatchSource getMatchSource() {
        return matchSource;
    }

    public void setMatchSource(MatchSource matchSource) {
        this.matchSource = matchSource;
    }

    public MatchStatus getMatchStatus() {
        return matchStatus;
    }

    public void setMatchStatus(MatchStatus matchStatus) {
        this.matchStatus = matchStatus;
    }

    public UserEntity getCreatedByUser() {
        return createdByUser;
    }

    public void setCreatedByUser(UserEntity createdByUser) {
        this.createdByUser = createdByUser;
    }

    public Instant getVerifiedByHandoverAt() {
        return verifiedByHandoverAt;
    }

    public void setVerifiedByHandoverAt(Instant verifiedByHandoverAt) {
        this.verifiedByHandoverAt = verifiedByHandoverAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public WorkflowMode getWorkflowMode() {
        return workflowMode;
    }

    public void setWorkflowMode(WorkflowMode workflowMode) {
        this.workflowMode = workflowMode != null ? workflowMode : WorkflowMode.SECURITY_MANAGED;
    }
}
