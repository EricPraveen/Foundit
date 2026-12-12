import { Page } from '@/types/api';

export type ReputationTransactionType =
  | 'FOUND_ITEM_HANDOVER'
  | 'ITEM_COLLECTION'
  | 'ADMIN_ADJUSTMENT';

export type ReputationTransactionStatus = 'RESERVED' | 'CREDITED' | 'CANCELLED';

/**
 * Backend response DTO from GET /api/v1/users/me/reputation.
 */
export interface ReputationBalanceResponse {
  userId: string;
  currentBalance: number;
  totalEarned: number;
  totalTransactions: number;
  reservedBalance?: number;
}

/**
 * Backend response DTO from GET /api/v1/users/me/reputation/transactions.
 */
export interface ReputationTransactionResponse {
  id: string;
  transactionType: ReputationTransactionType;
  points: number;
  description: string;
  createdAt: string;
  status?: ReputationTransactionStatus;
  creditedAt?: string | null;
}

export type ReputationTransactionsPage = Page<ReputationTransactionResponse>;
