import type { ItemAvailabilityStatus } from '@/features/found-items/types';

export type MatchRelevance = 'HIGH' | 'MEDIUM' | 'LOW';

export type MatchDisplayStatus =
  | 'POTENTIAL_MATCH'
  | 'CLAIM_SUBMITTED'
  | 'CLAIM_APPROVED'
  | 'CLAIM_REJECTED'
  | 'ITEM_COLLECTED';

export interface SafeMatchedFoundItem {
  title: string;
  description: string;
  categoryId: string | null;
  categoryName: string | null;
  locationId: string | null;
  locationName: string | null;
  foundAt: string;
  availabilityStatus: ItemAvailabilityStatus;
}

export interface MatchResponse {
  id: string;
  lostReportId: string;
  lostReportTitle: string;
  relevance: MatchRelevance;
  matchScore: number;
  matchReasons: string[];
  status: MatchDisplayStatus;
  canClaim: boolean;
  claimId?: string | null;
  matchedItem: SafeMatchedFoundItem;
  createdAt: string;
  updatedAt: string;
}
