import { apiClient } from '@/lib/api';
import type { Page } from '@/types/api';
import type {
  ClaimResponse,
  ClaimSummaryResponse,
  Mode2CollectionConfirmationResponse,
  SubmitClaimPayload,
} from '../types';

export const ALLOWED_EVIDENCE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
];
export const MAX_EVIDENCE_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

/**
 * Validates a claim evidence file (Student ID, ownership proof, etc.)
 */
export function validateEvidenceFile(file: File, fieldLabel: string): void {
  if (!file) {
    throw new Error(`${fieldLabel} is required.`);
  }

  const normalizedType = file.type.toLowerCase();
  if (!ALLOWED_EVIDENCE_TYPES.includes(normalizedType)) {
    throw new Error(
      `${fieldLabel} must be a valid image (JPEG, PNG, WebP) or PDF document.`
    );
  }

  if (file.size > MAX_EVIDENCE_FILE_SIZE) {
    throw new Error(`${fieldLabel} exceeds the 5 MB maximum file size limit.`);
  }
}

export const claimService = {
  /**
   * Retrieves all claims submitted by the authenticated student.
   */
  async getMyClaims(page = 0, size = 20): Promise<Page<ClaimSummaryResponse>> {
    return apiClient.get<Page<ClaimSummaryResponse>>('/claims/me', {
      params: { page, size },
    });
  },

  /**
   * Retrieves detailed claim info for a claim owned by the student.
   * Cross-student lookups return 404 to prevent ID enumeration.
   */
  async getClaimById(claimId: string): Promise<ClaimResponse> {
    return apiClient.get<ClaimResponse>(`/claims/${claimId}`);
  },

  /**
   * Builds validated multipart FormData for claim submission.
   */
  buildClaimFormData(payload: SubmitClaimPayload): FormData {
    if (payload.studentIdCard) {
      validateEvidenceFile(payload.studentIdCard, 'Student ID Card');
    }
    if (payload.ownershipProof) {
      validateEvidenceFile(payload.ownershipProof, 'Ownership Proof');
    }

    if (payload.additionalProof) {
      validateEvidenceFile(payload.additionalProof, 'Additional Proof');
    }

    const formData = new FormData();
    if (payload.indexNumber?.trim()) {
      formData.append('indexNumber', payload.indexNumber.trim());
    }
    formData.append('ownershipDescription', payload.ownershipDescription.trim());
    if (payload.lostReportId) {
      formData.append('lostReportId', payload.lostReportId);
    }
    formData.append('intendedCollection', String(payload.intendedCollection ?? true));
    if (payload.studentIdCard) {
      formData.append('studentIdCard', payload.studentIdCard);
    }
    if (payload.ownershipProof) {
      formData.append('ownershipProof', payload.ownershipProof);
    }

    if (payload.additionalProof) {
      formData.append('additionalProof', payload.additionalProof);
    }

    return formData;
  },

  /**
   * Submits an ownership claim against a potential match for the student's Lost Report.
   */
  async submitClaimForMatch(matchId: string, payload: SubmitClaimPayload): Promise<ClaimResponse> {
    const formData = this.buildClaimFormData(payload);
    return apiClient.upload<ClaimResponse>(`/matches/${matchId}/claims`, formData);
  },

  /**
   * Submits an ownership claim against an available found item.
   */
  async submitClaim(foundItemId: string, payload: SubmitClaimPayload): Promise<ClaimResponse> {
    const formData = this.buildClaimFormData(payload);
    return apiClient.upload<ClaimResponse>(`/found-items/${foundItemId}/claims`, formData);
  },

  /**
   * Cancels a pending claim owned by the student.
   */
  async cancelClaim(claimId: string): Promise<ClaimResponse> {
    return apiClient.post<ClaimResponse>(`/claims/${claimId}/cancel`);
  },

  /**
   * Mode 2 owner action: confirms physical item collection from University Security Office.
   */
  async confirmStudentCollection(
    claimId: string,
    linkedLostReportId?: string
  ): Promise<Mode2CollectionConfirmationResponse> {
    return apiClient.post<Mode2CollectionConfirmationResponse>(
      `/claims/${claimId}/confirm-collection`,
      linkedLostReportId ? { linkedLostReportId } : {}
    );
  },

  /**
   * Downloads a private evidence file stream.
   */
  async downloadEvidence(claimId: string, evidenceId: string): Promise<Blob> {
    return apiClient.get<Blob>(`/claims/${claimId}/evidence/${evidenceId}`, {
      responseType: 'blob',
    });
  },
};
