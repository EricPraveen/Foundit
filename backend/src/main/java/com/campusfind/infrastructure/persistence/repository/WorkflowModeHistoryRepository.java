package com.campusfind.infrastructure.persistence.repository;

import com.campusfind.infrastructure.persistence.entity.WorkflowModeHistoryEntity;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface WorkflowModeHistoryRepository extends JpaRepository<WorkflowModeHistoryEntity, UUID> {

    Page<WorkflowModeHistoryEntity> findAllByOrderByChangedAtDesc(Pageable pageable);
}
