package com.campusfind.infrastructure.persistence.repository;

import com.campusfind.domain.reputation.ReputationTransactionStatus;
import com.campusfind.infrastructure.persistence.entity.ReputationTransactionEntity;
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
public interface ReputationTransactionRepository extends JpaRepository<ReputationTransactionEntity, UUID> {

    Page<ReputationTransactionEntity> findByUserIdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    @Query("SELECT COALESCE(SUM(t.points), 0) FROM ReputationTransactionEntity t WHERE t.user.id = :userId AND t.status = com.campusfind.domain.reputation.ReputationTransactionStatus.CREDITED")
    int sumPointsByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(SUM(t.points), 0) FROM ReputationTransactionEntity t WHERE t.user.id = :userId AND t.points > 0 AND t.status = com.campusfind.domain.reputation.ReputationTransactionStatus.CREDITED")
    int sumEarnedPointsByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(SUM(t.points), 0) FROM ReputationTransactionEntity t WHERE t.user.id = :userId AND t.status = com.campusfind.domain.reputation.ReputationTransactionStatus.RESERVED")
    int sumReservedPointsByUserId(@Param("userId") UUID userId);

    @Query("SELECT COALESCE(SUM(t.points), 0) FROM ReputationTransactionEntity t WHERE t.status = :status")
    long sumPointsByStatus(@Param("status") ReputationTransactionStatus status);

    List<ReputationTransactionEntity> findByStatus(ReputationTransactionStatus status);

    long countByUserId(UUID userId);

    boolean existsByIdempotencyKey(String idempotencyKey);

    Optional<ReputationTransactionEntity> findByIdempotencyKey(String idempotencyKey);

    @Query("SELECT t.sourceId, t.status, t.points FROM ReputationTransactionEntity t WHERE t.sourceType = com.campusfind.domain.reputation.ReputationSourceType.FOUND_ITEM AND t.sourceId IN :itemIds")
    List<Object[]> findFoundItemPointsSummaryByItemIds(@Param("itemIds") Collection<UUID> itemIds);
}
