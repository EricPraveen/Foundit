import React, { useState } from 'react';
import { PackageCheck, CheckSquare, Square } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { parseLostReportInput } from '@/lib/utils/referenceCode';
import type { ClaimResponse, ConfirmCollectionRequest, CollectionConfirmationResponse } from '../types';

export interface ConfirmCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  claim: ClaimResponse | null;
  onConfirm: (
    claimId: string,
    request?: ConfirmCollectionRequest
  ) => Promise<CollectionConfirmationResponse>;
  onSuccess?: (response: CollectionConfirmationResponse) => void;
}

export const ConfirmCollectionModal: React.FC<ConfirmCollectionModalProps> = ({
  isOpen,
  onClose,
  claim,
  onConfirm,
  onSuccess,
}) => {
  const [officerNotes, setOfficerNotes] = useState('');
  const [linkedLostReportId, setLinkedLostReportId] = useState('');
  const [idVerified, setIdVerified] = useState(false);
  const [itemHandedOver, setItemHandedOver] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!claim) return null;

  const allChecklistItemsConfirmed = idVerified && itemHandedOver;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allChecklistItemsConfirmed) {
      setError('You must physically verify the claimant ID card and handover the physical item.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const lostReportPayload = parseLostReportInput(linkedLostReportId);
      const response = await onConfirm(claim.id, {
        officerNotes: officerNotes.trim() || undefined,
        ...lostReportPayload,
      });
      setOfficerNotes('');
      setLinkedLostReportId('');
      setIdVerified(false);
      setItemHandedOver(false);
      onClose();
      if (onSuccess) {
        onSuccess(response);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Failed to confirm physical collection. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <PackageCheck className="h-5 w-5 text-emerald-600" />
          <span>Confirm Physical Item Collection</span>
        </div>
      }
      description="Record the in-person handover of the claimed item to the verified claimant at the Central Security Office."
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="danger" title="Collection Error">
            {error}
          </Alert>
        )}

        {/* Verification Summary Card */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 p-4 space-y-2 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Claimant: </span>
              <span className="text-[var(--text-primary)] font-medium">{claim.claimant.fullName}</span>
            </div>
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Index Number: </span>
              <span className="text-[var(--text-primary)] font-mono font-medium">{claim.claimant.indexNumber}</span>
            </div>
            <div>
              <span className="font-semibold text-[var(--text-primary)]">Student Email: </span>
              <span className="text-[var(--text-primary)]">{claim.claimant.email}</span>
            </div>
            {claim.claimant.phoneNumber && (
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Phone: </span>
                <span className="text-[var(--text-primary)]">{claim.claimant.phoneNumber}</span>
              </div>
            )}
            <div className="sm:col-span-2">
              <span className="font-semibold text-[var(--text-primary)]">Item: </span>
              <span className="text-[var(--text-primary)] font-medium">{claim.foundItemTitle}</span>
            </div>
          </div>
        </div>

        {/* Mandatory Physical Verification Checklist */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Mandatory Physical Verification Checklist
          </h4>

          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={idVerified}
              onChange={(e) => setIdVerified(e.target.checked)}
              className="sr-only"
            />
            {idVerified ? (
              <CheckSquare className="h-5 w-5 text-[var(--accent-text)] shrink-0 mt-0.5" />
            ) : (
              <Square className="h-5 w-5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
            )}
            <span className="text-sm text-[var(--text-primary)]">
              I have physically inspected the student's <strong>University Student ID Card</strong> and verified that the Index Number matches <strong>{claim.claimant.indexNumber}</strong>.
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={itemHandedOver}
              onChange={(e) => setItemHandedOver(e.target.checked)}
              className="sr-only"
            />
            {itemHandedOver ? (
              <CheckSquare className="h-5 w-5 text-[var(--accent-text)] shrink-0 mt-0.5" />
            ) : (
              <Square className="h-5 w-5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
            )}
            <span className="text-sm text-[var(--text-primary)]">
              The physical item has been retrieved from the Security Office custody safe and handed over to the claimant in person.
            </span>
          </label>
        </div>

        <Alert variant="info" title="Terminal Status Transition">
          Confirming collection atomically completes the claim (<strong>COMPLETED</strong>), marks the item as <strong>RETURNED</strong>, updates any linked lost report to <strong>RECOVERED</strong>, and awards category reputation points.
        </Alert>

        <div>
          <label htmlFor="officerCollectionNotes" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
            Officer Collection Notes (Optional)
          </label>
          <textarea
            id="officerCollectionNotes"
            rows={2}
            maxLength={1000}
            value={officerNotes}
            onChange={(e) => setOfficerNotes(e.target.value)}
            placeholder="e.g. Claimant confirmed item functionality and signed custody log #204."
            className="w-full rounded-md border border-[var(--border-subtle)] p-2.5 text-sm focus:border-campus-700 focus:outline-none focus:ring-1 focus:ring-campus-700"
          />
        </div>

        <div>
          <label htmlFor="linkedLostReportId" className="block text-sm font-medium text-[var(--text-primary)] mb-1">
            Linked Lost Report Ref / ID (Optional)
          </label>
          <input
            id="linkedLostReportId"
            type="text"
            value={linkedLostReportId}
            onChange={(e) => setLinkedLostReportId(e.target.value)}
            placeholder="Short code (e.g. LST-9BA902) or full UUID"
            className="w-full rounded-md border border-[var(--border-subtle)] p-2.5 text-sm focus:border-campus-700 focus:outline-none focus:ring-1 focus:ring-campus-700 font-mono text-xs"
          />
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Enter a short reference code (e.g. <span className="font-mono font-semibold">LST-9BA902</span>) or full UUID to automatically mark that lost report as RECOVERED.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={!allChecklistItemsConfirmed}
            isLoading={isSubmitting}
            leftIcon={<PackageCheck className="h-4 w-4" />}
          >
            Confirm Collection & Close Claim
          </Button>
        </div>
      </form>
    </Modal>
  );
};
