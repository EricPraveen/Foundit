import type { HandoverStatus, ItemAvailabilityStatus } from '@/features/found-items/types';
import type { WorkflowMode } from '@/features/workflow/types';

export type MatchRelevance = 'HIGH' | 'MEDIUM' | 'LOW';

export type MatchSource = 'MANUAL' | 'RULE_BASED' | 'AI';

export type MatchStatus =
  | 'AWAITING_HANDOVER'
  | 'READY_FOR_OWNER_REVIEW'
  | 'CLAIM_SUBMITTED'
  | 'CLAIM_APPROVED'
  | 'CLAIM_REJECTED'
  | 'COMPLETED'
  | 'CANCELLED';

export type MatchDisplayStatus =
  | 'POTENTIAL_MATCH'
  | 'CLAIM_SUBMITTED'
  | 'CLAIM_APPROVED'
  | 'CLAIM_REJECTED'
  | 'ITEM_COLLECTED';

export interface LinkedMatchInfo {
  matchId: string;
  foundItemId: string;
  lostReportId: string;
  lostReportTitle: string;
  lostItemCategoryName: string | null;
  lostItemLocationName: string | null;
  lostAt: string;
  matchSource: MatchSource;
  matchStatus: MatchStatus;
  createdAt: string;
  verifiedByHandoverAt?: string | null;
}

export interface CreateManualMatchRequest {
  lostReportId: string;
  foundItemId: string;
}

export interface SafeMatchedFoundItem {
  foundItemId?: string | null;
  title: string;
  description: string;
  categoryId: string | null;
  categoryName: string | null;
  locationId: string | null;
  locationName: string | null;
  foundAt: string;
  availabilityStatus: ItemAvailabilityStatus;
  workflowMode?: WorkflowMode;
  handoverStatus?: HandoverStatus;
  colour?: string | null;
  brandModel?: string | null;
  imageUrls?: string[];
}

export interface MatchResponse {
  id: string;
  lostReportId: string;
  lostReportTitle: string;
  relevance: MatchRelevance;
  matchScore: number;
  matchReasons: string[];
  status: MatchDisplayStatus;
  matchSource?: MatchSource;
  canClaim: boolean;
  claimId?: string | null;
  matchedItem: SafeMatchedFoundItem;
  verifiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  workflowMode?: WorkflowMode;
}
