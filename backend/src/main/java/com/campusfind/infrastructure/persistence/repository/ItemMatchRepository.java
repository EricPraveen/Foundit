package com.campusfind.infrastructure.persistence.repository;

import com.campusfind.domain.matching.MatchSource;
import com.campusfind.domain.matching.MatchStatus;
import com.campusfind.infrastructure.persistence.entity.ItemMatchEntity;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ItemMatchRepository extends JpaRepository<ItemMatchEntity, UUID> {

    Optional<ItemMatchEntity> findByLostReportIdAndFoundItemId(UUID lostReportId, UUID foundItemId);

    Optional<ItemMatchEntity> findByIdAndLostReportStudentId(UUID id, UUID studentId);

    List<ItemMatchEntity> findByFoundItemId(UUID foundItemId);

    List<ItemMatchEntity> findByFoundItemIdInOrderByCreatedAtDesc(Collection<UUID> foundItemIds);

    List<ItemMatchEntity> findByLostReportId(UUID lostReportId);

    @Query("""
            SELECT m FROM ItemMatchEntity m
            WHERE m.id = :id
              AND m.lostReport.student.id = :studentId
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            """)
    Optional<ItemMatchEntity> findVisibleByIdAndLostReportStudentId(
            @Param("id") UUID id,
            @Param("studentId") UUID studentId);

    @Query("""
            SELECT m FROM ItemMatchEntity m
            WHERE m.lostReport.student.id = :studentId
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            ORDER BY m.matchScore DESC, m.createdAt DESC
            """)
    Page<ItemMatchEntity> findVisibleByLostReportStudentId(
            @Param("studentId") UUID studentId,
            Pageable pageable);

    @Query("""
            SELECT m FROM ItemMatchEntity m
            WHERE m.lostReport.student.id = :studentId
              AND m.lostReport.id = :lostReportId
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            ORDER BY m.matchScore DESC, m.createdAt DESC
            """)
    Page<ItemMatchEntity> findVisibleByLostReportStudentIdAndLostReportId(
            @Param("studentId") UUID studentId,
            @Param("lostReportId") UUID lostReportId,
            Pageable pageable);

    @Query("""
            SELECT m FROM ItemMatchEntity m
            WHERE m.lostReport.student.id = :studentId
              AND m.foundItem.id = :foundItemId
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            """)
    List<ItemMatchEntity> findVisibleByLostReportStudentIdAndFoundItemId(
            @Param("studentId") UUID studentId,
            @Param("foundItemId") UUID foundItemId);

    List<ItemMatchEntity> findByLostReportStudentIdAndFoundItemId(UUID studentId, UUID foundItemId);

    @Query("""
            SELECT COUNT(m) FROM ItemMatchEntity m
            WHERE m.lostReport.id = :lostReportId
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            """)
    long countVisibleByLostReportId(@Param("lostReportId") UUID lostReportId);

    @Query("""
            SELECT m.lostReport.id, COUNT(m) FROM ItemMatchEntity m
            WHERE m.lostReport.id IN :lostReportIds
              AND m.matchStatus NOT IN (
                  com.campusfind.domain.matching.MatchStatus.AWAITING_HANDOVER,
                  com.campusfind.domain.matching.MatchStatus.CANCELLED
              )
              AND (
                  m.foundItem.handoverStatus = com.campusfind.domain.item.HandoverStatus.CONFIRMED
                  OR m.workflowMode = com.campusfind.domain.workflow.WorkflowMode.STUDENT_REPORTED_SECURITY_COLLECTION
              )
            GROUP BY m.lostReport.id
            """)
    List<Object[]> countVisibleMatchesByLostReportIds(@Param("lostReportIds") Collection<UUID> lostReportIds);

    long countByCreatedByUserIdAndCreatedAtAfter(UUID userId, Instant since);

    long countByFoundItemIdAndMatchSourceAndMatchStatusNot(
            UUID foundItemId, MatchSource matchSource, MatchStatus excludedStatus);
}
