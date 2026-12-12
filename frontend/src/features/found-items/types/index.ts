/**
 * Found Items & Security Office Handover Type Definitions
 * Strictly adhering to backend Spring Boot DTO contracts and domain invariants.
 */

import type { LinkedMatchInfo } from '@/features/matches/types';
import type { WorkflowMode } from '@/features/workflow/types';

export type HandoverStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CANCELLED'
  | 'WITH_FINDER'
  | 'SELF_CONFIRMED'
  | 'OVERDUE';

export type ItemAvailabilityStatus =
  | 'UNAVAILABLE'
  | 'AVAILABLE'
  | 'CLAIM_PENDING'
  | 'CLAIMED'
  | 'COLLECTED'
  | 'RETURNED'
  | 'COMPLETED'
  | 'DISPOSED'
  | 'UNCLAIMED';

export interface FoundItemImageResponse {
  id: string;
  originalFilename: string;
  storagePath: string;
  publicUrl: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

export interface FoundItemResponse {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  locationId: string;
  locationName: string;
  specificLocation?: string | null;
  foundAt: string;
  designatedSecurityOfficeId: string;
  designatedSecurityOfficeName: string;
  handoverStatus: HandoverStatus;
  availabilityStatus: ItemAvailabilityStatus;
  discoveredByUserId?: string | null;
  finderName?: string | null;
  receivedByOfficerId?: string | null;
  receivingOfficerName?: string | null;
  handoverConfirmedAt?: string | null;
  officerNotes?: string | null;
  images: FoundItemImageResponse[];
  linkedMatches?: LinkedMatchInfo[];
  createdAt: string;
  updatedAt: string;
  workflowMode?: WorkflowMode;
  colour?: string | null;
  brandModel?: string | null;
  selfConfirmedHandoverAt?: string | null;
  overdueAt?: string | null;
  handoverVerifiedByOfficer?: boolean;
  activeClaimsCount?: number;
  reservedPoints?: number;
  creditedPoints?: number;
  finderEmail?: string | null;
  finderIndexNumber?: string | null;
  completedClaimId?: string | null;
  claimantName?: string | null;
  claimantEmail?: string | null;
  claimantIndexNumber?: string | null;
  collectedAt?: string | null;
}

export interface FoundItemSummaryResponse {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  locationId: string;
  locationName: string;
  specificLocation?: string | null;
  foundAt: string;
  availabilityStatus: ItemAvailabilityStatus;
  imageUrls: string[];
  createdAt: string;
}

export interface CreateFoundItemRequest {
  title: string;
  description: string;
  categoryId: string;
  locationId: string;
  specificLocation?: string;
  foundAt: string; // ISO 8601 string
  designatedSecurityOfficeId: string;
  linkedLostReportId?: string;
  colour?: string;
  brandModel?: string;
  handedOver?: boolean;
}

export interface UpdateFoundItemRequest {
  title?: string;
  description?: string;
  categoryId?: string;
  locationId?: string;
  specificLocation?: string;
  colour?: string;
  brandModel?: string;
}

export interface FoundItemFilterParams {
  query?: string;
  categoryId?: string;
  locationId?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  size?: number;
  sort?: string;
}

export interface PublicFoundItemResponse {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  locationId: string;
  locationName: string;
  foundAt: string;
  availabilityStatus: ItemAvailabilityStatus;
  imageUrls: string[];
  reportedByCurrentUser: boolean;
  createdAt: string;
  workflowMode?: WorkflowMode;
  handoverStatus?: HandoverStatus;
  colour?: string | null;
  brandModel?: string | null;
  handoverVerifiedByOfficer?: boolean;
  activeClaimsCount?: number;
}

export interface PublicFoundItemFilters {
  query?: string;
  categoryId?: string;
  locationId?: string;
  fromDate?: string;
  toDate?: string;
  status?: 'AVAILABLE' | 'CLAIM_PENDING' | 'CLAIMED' | 'RETURNED';
  handoverStatus?: 'WITH_FINDER' | 'SELF_CONFIRMED';
  page?: number;
  size?: number;
  sort?: string;
}

export interface SecurityOfficeResponse {
  id: string;
  name: string;
  campusLocation: string;
  contactEmail: string;
  contactPhone: string;
  operatingHours: string;
  active: boolean;
}
