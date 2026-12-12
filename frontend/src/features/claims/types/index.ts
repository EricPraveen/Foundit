/**
 * Claims and Private Evidence Type Definitions matching Spring Boot backend contracts.
 */

import type { HandoverStatus, ItemAvailabilityStatus } from '@/features/found-items/types';
import type { WorkflowMode } from '@/features/workflow/types';

export type ClaimStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED'
  | 'COMPLETED'
  | 'NOT_FULFILLED';

export type EvidenceType = 'STUDENT_ID_CARD' | 'OWNERSHIP_PROOF' | 'ADDITIONAL_PROOF';

export interface ClaimantSummary {
  id: string;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  indexNumber: string;
}

export interface ClaimEvidenceResponse {
  id: string;
  claimId: string;
  evidenceType: EvidenceType;
  originalFilename: string;
  contentType: string;
  fileSize: number;
  createdAt: string;
}

export interface ClaimSummaryResponse {
  id: string;
  foundItemId: string;
  foundItemTitle: string;
  status: ClaimStatus;
  submittedAt: string;
  reviewedAt?: string | null;
  workflowMode?: WorkflowMode;
  foundItemHandoverStatus?: HandoverStatus;
  foundItemAvailabilityStatus?: ItemAvailabilityStatus;
  lostReportId?: string | null;
  lostReportTitle?: string | null;
  claimantCollectedAt?: string | null;
}

export interface ClaimResponse {
  id: string;
  foundItemId: string;
  foundItemTitle: string;
  designatedSecurityOfficeId: string;
  designatedSecurityOfficeName: string;
  claimant: ClaimantSummary;
  ownershipDescription: string;
  status: ClaimStatus;
  reviewingOfficerId?: string | null;
  reviewingOfficerName?: string | null;
  reviewNotes?: string | null;
  rejectionReason?: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
  cancelledAt?: string | null;
  evidence: ClaimEvidenceResponse[];
  createdAt: string;
  updatedAt: string;
  workflowMode?: WorkflowMode;
  foundItemHandoverStatus?: HandoverStatus;
  foundItemAvailabilityStatus?: ItemAvailabilityStatus;
  lostReportId?: string | null;
  lostReportTitle?: string | null;
  claimantCollectedAt?: string | null;
  intendedCollection?: boolean;
}

export interface SubmitClaimPayload {
  indexNumber?: string;
  ownershipDescription: string;
  lostReportId?: string;
  intendedCollection?: boolean;
  studentIdCard?: File;
  ownershipProof?: File;
  additionalProof?: File;
}

export interface Mode2CollectionConfirmationResponse {
  collectionId: string;
  claimId: string;
  foundItemId: string;
  collectedAt: string;
  claimStatus: ClaimStatus;
  itemAvailabilityStatus: ItemAvailabilityStatus;
  linkedLostReportId?: string | null;
  lostReportStatus?: string | null;
  pointsAwarded: number;
}
