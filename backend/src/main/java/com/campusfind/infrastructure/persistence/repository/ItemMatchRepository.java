package com.campusfind.infrastructure.persistence.repository;

import com.campusfind.infrastructure.persistence.entity.ItemMatchEntity;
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

    Page<ItemMatchEntity> findByLostReportStudentIdOrderByMatchScoreDescCreatedAtDesc(UUID studentId, Pageable pageable);

    Page<ItemMatchEntity> findByLostReportStudentIdAndLostReportIdOrderByMatchScoreDescCreatedAtDesc(
            UUID studentId, UUID lostReportId, Pageable pageable);

    List<ItemMatchEntity> findByLostReportStudentIdAndFoundItemId(UUID studentId, UUID foundItemId);

    long countByLostReportId(UUID lostReportId);

    @Query("SELECT m.lostReport.id, COUNT(m) FROM ItemMatchEntity m WHERE m.lostReport.id IN :lostReportIds GROUP BY m.lostReport.id")
    List<Object[]> countMatchesByLostReportIds(@Param("lostReportIds") Collection<UUID> lostReportIds);

    long countByLostReportStudentId(UUID studentId);
}
