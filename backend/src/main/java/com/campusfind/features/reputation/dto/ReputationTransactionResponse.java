package com.campusfind.features.reputation.dto;

import com.campusfind.domain.reputation.ReputationTransactionStatus;
import com.campusfind.domain.reputation.ReputationTransactionType;
import java.time.Instant;
import java.util.UUID;

public record ReputationTransactionResponse(
        UUID id,
        ReputationTransactionType transactionType,
        int points,
        String description,
        Instant createdAt,
        ReputationTransactionStatus status,
        Instant creditedAt
) {
    public ReputationTransactionResponse(
            UUID id,
            ReputationTransactionType transactionType,
            int points,
            String description,
            Instant createdAt) {
        this(id, transactionType, points, description, createdAt, ReputationTransactionStatus.CREDITED, createdAt);
    }
}
