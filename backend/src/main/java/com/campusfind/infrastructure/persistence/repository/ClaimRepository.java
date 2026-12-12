package com.campusfind.infrastructure.persistence.repository;

import com.campusfind.domain.claim.ClaimStatus;
import com.campusfind.domain.workflow.WorkflowMode;
import com.campusfind.infrastructure.persistence.entity.ClaimEntity;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ClaimRepository extends JpaRepository<ClaimEntity, UUID>, JpaSpecificationExecutor<ClaimEntity> {

    Page<ClaimEntity> findByClaimantIdOrderBySubmittedAtDesc(UUID claimantId, Pageable pageable);

    Optional<ClaimEntity> findByIdAndClaimantId(UUID id, UUID claimantId);

    boolean existsByFoundItemIdAndClaimantIdAndStatusIn(UUID foundItemId, UUID claimantId, Collection<ClaimStatus> statuses);

    boolean existsByFoundItemIdAndStatus(UUID foundItemId, ClaimStatus status);

    List<ClaimEntity> findByFoundItemId(UUID foundItemId);

    List<ClaimEntity> findByFoundItemIdAndStatus(UUID foundItemId, ClaimStatus status);

    List<ClaimEntity> findByFoundItemIdInAndStatus(Collection<UUID> foundItemIds, ClaimStatus status);

    long countByStatus(ClaimStatus status);

    long countByFoundItemDesignatedSecurityOfficeIdAndStatus(UUID officeId, ClaimStatus status);

    long countByWorkflowModeAndStatus(WorkflowMode workflowMode, ClaimStatus status);

    long countByFoundItemDesignatedSecurityOfficeIdAndWorkflowModeAndStatus(UUID officeId, WorkflowMode workflowMode, ClaimStatus status);

    @Query("SELECT c.foundItem.id, COUNT(c) FROM ClaimEntity c WHERE c.foundItem.id IN :itemIds AND c.status = com.campusfind.domain.claim.ClaimStatus.PENDING GROUP BY c.foundItem.id")
    List<Object[]> countPendingClaimsByFoundItemIds(@Param("itemIds") Collection<UUID> itemIds);

    @Query("SELECT c.foundItem.id FROM ClaimEntity c WHERE c.status = com.campusfind.domain.claim.ClaimStatus.PENDING GROUP BY c.foundItem.id HAVING COUNT(c) > 1")
    List<UUID> findFoundItemIdsWithMultiplePendingClaims();
}
