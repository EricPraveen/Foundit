import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  MapPin,
  PackagePlus,
  PackageSearch,
  Shield,
  Sparkles,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { foundItemService } from '@/features/found-items/services/foundItemService';
import type { FoundItemResponse } from '@/features/found-items/types';
import type { PublicLostItemResponse } from '@/features/lost-reports/types';
import { matchService } from '../services/matchService';
import type { LinkedMatchInfo } from '../types';
import { ROUTES } from '@/routes/paths';
import { getErrorMessage } from '@/lib/api/apiError';

export interface LinkFoundItemModalProps {
  lostItem: PublicLostItemResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onLinked?: (match: LinkedMatchInfo) => void;
}

const isAlreadyLinked = (report: FoundItemResponse, targetLostId: string): boolean =>
  Boolean(
    report.linkedMatches?.some(
      (m) => m.lostReportId === targetLostId && m.matchStatus !== 'CANCELLED'
    )
  );

const isEligibleForManualLink = (
  report: FoundItemResponse,
  targetLostId: string,
  targetLostWorkflowMode?: string
): boolean => {
  if (isAlreadyLinked(report, targetLostId)) return false;
  const reportMode = report.workflowMode || 'SECURITY_MANAGED';
  const lostMode = targetLostWorkflowMode || 'SECURITY_MANAGED';
  if (reportMode !== lostMode) return false;

  if (reportMode === 'STUDENT_REPORTED_SECURITY_COLLECTION') {
    const withFinder =
      report.handoverStatus === 'WITH_FINDER' && report.availabilityStatus === 'UNAVAILABLE';
    const selfConfirmed =
      report.handoverStatus === 'SELF_CONFIRMED' &&
      (report.availabilityStatus === 'AVAILABLE' || report.availabilityStatus === 'CLAIMED');
    return withFinder || selfConfirmed;
  }

  const pendingHandover =
    report.handoverStatus === 'PENDING' && report.availabilityStatus === 'UNAVAILABLE';
  const verifiedAvailable =
    report.handoverStatus === 'CONFIRMED' && report.availabilityStatus === 'AVAILABLE';
  return pendingHandover || verifiedAvailable;
};

export const LinkFoundItemModal: React.FC<LinkFoundItemModalProps> = ({
  lostItem,
  isOpen,
  onClose,
  onLinked,
}) => {
  const navigate = useNavigate();
  const [myReports, setMyReports] = useState<FoundItemResponse[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedFoundId, setSelectedFoundId] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [createdMatch, setCreatedMatch] = useState<LinkedMatchInfo | null>(null);

  useEffect(() => {
    if (!isOpen || !lostItem) {
      return;
    }

    let cancelled = false;
    setIsLoadingReports(true);
    setLoadError(null);
    setSubmitError(null);
    setCreatedMatch(null);
    setSelectedFoundId('');

    foundItemService
      .getMyFoundReports(0, 50)
      .then((page) => {
        if (cancelled) return;
        const reports = page.content || [];
        setMyReports(reports);
        const firstEligible = reports.find((r) =>
          isEligibleForManualLink(r, lostItem.id, lostItem.workflowMode)
        );
        if (firstEligible) {
          setSelectedFoundId(firstEligible.id);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setLoadError(getErrorMessage(err, 'Unable to load your Found Reports.'));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingReports(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, lostItem]);

  if (!lostItem) return null;

  const isMode2Lost = lostItem.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';
  const eligibleReports = myReports.filter((r) =>
    isEligibleForManualLink(r, lostItem.id, lostItem.workflowMode)
  );
  const alreadyLinkedReports = myReports.filter((r) => isAlreadyLinked(r, lostItem.id));

  const handleLinkSubmit = async () => {
    if (!selectedFoundId || isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await matchService.createManualMatch({
        lostReportId: lostItem.id,
        foundItemId: selectedFoundId,
      });
      setCreatedMatch(result);
      onLinked?.(result);
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to link potential match. Please try again.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoReportNewFoundItem = () => {
    onClose();
    navigate(`${ROUTES.APP.REPORT_FOUND}?lostReportId=${encodeURIComponent(lostItem.id)}`);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="I Found Something Similar"
      description="Link one of your Found Item reports to this anonymized Lost Item report, or submit a new Found Item report."
      size="lg"
    >
      <div className="space-y-5">
        {/* Safe Anonymized Lost Item Summary */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/70 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-orange)]">
              Selected Lost Item (Anonymized)
            </span>
            <Badge variant="outline" size="sm">
              {lostItem.categoryName || 'General'}
            </Badge>
          </div>
          <h4 className="text-base font-bold text-[var(--text-primary)]">{lostItem.title}</h4>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
              {lostItem.locationName || 'Campus area'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
              Lost {new Date(lostItem.lostAt).toLocaleDateString()}
            </span>
          </div>
        </div>

        {createdMatch ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-5 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h4 className="mt-3 text-base font-bold text-emerald-950 dark:text-emerald-100">
                Potential Match Submitted
              </h4>
              <p className="mt-1.5 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed max-w-md mx-auto">
                {isMode2Lost
                  ? 'Your manual match is active and the Lost Report owner has been notified. If the item is still with you, please hand it over to the University Security Office promptly.'
                  : createdMatch.matchStatus === 'AWAITING_HANDOVER'
                    ? 'Your manual match is saved with Awaiting Handover Verification status. The Lost Report owner will only be notified after you physically hand over the item and a Security Officer confirms receipt.'
                    : 'Your Found Item is already verified in Security Custody, so the Lost Report owner has been notified to review the potential match and submit ownership proof.'}
              </p>
              <div className="mt-3 flex justify-center">
                <Badge variant={createdMatch.matchStatus === 'AWAITING_HANDOVER' ? 'warning' : 'success'}>
                  {createdMatch.matchStatus.replace(/_/g, ' ')}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => {
                onClose();
                navigate(ROUTES.APP.MY_FOUND_REPORTS);
              }}>
                View My Found Reports
              </Button>
              <Button variant="primary" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Alert
              variant="info"
              title={
                isMode2Lost
                  ? 'Security Office Offline Collection Notice'
                  : 'Handover Verification Required Before Notification'
              }
            >
              {isMode2Lost
                ? 'Matching a report never reveals personal identities. The Lost Report owner will be notified so they can submit a claim and collect the item from the University Security Office.'
                : 'Matching a report never reveals personal identities or grants automatic ownership. If your Found Item is not yet verified in custody, the Lost Report owner is notified only after the Security Officer confirms physical handover.'}
            </Alert>

            {loadError && <Alert variant="danger">{loadError}</Alert>}
            {submitError && <Alert variant="danger">{submitError}</Alert>}

            {isLoadingReports ? (
              <div className="py-8 flex justify-center">
                <LoadingIndicator size="md" message="Checking your Found Reports..." />
              </div>
            ) : eligibleReports.length > 0 ? (
              <div className="space-y-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Select One of Your Eligible Found Reports ({eligibleReports.length})
                </label>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
                  {eligibleReports.map((report) => {
                    const checked = selectedFoundId === report.id;
                    return (
                      <label
                        key={report.id}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-all ${
                          checked
                            ? 'border-[var(--accent-orange)] bg-[var(--accent-orange)]/5'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-secondary)]/60'
                        }`}
                      >
                        <input
                          type="radio"
                          name="foundItemSelection"
                          value={report.id}
                          checked={checked}
                          onChange={() => setSelectedFoundId(report.id)}
                          className="mt-1 accent-[var(--accent-orange)]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {report.title}
                            </span>
                            <Badge
                              variant={
                                report.handoverStatus === 'CONFIRMED' ||
                                report.handoverStatus === 'SELF_CONFIRMED'
                                  ? 'success'
                                  : 'warning'
                              }
                              size="sm"
                            >
                              {report.handoverStatus === 'CONFIRMED'
                                ? 'In Custody (Available)'
                                : report.handoverStatus === 'SELF_CONFIRMED'
                                  ? 'Handed Over to Security'
                                  : report.handoverStatus === 'WITH_FINDER'
                                    ? 'Still with Finder'
                                    : 'Pending Handover'}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)] line-clamp-1">
                            {report.categoryName} &middot; {report.locationName}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                {alreadyLinkedReports.length > 0 && (
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Already linked: {alreadyLinkedReports.map((r) => r.title).join(', ')}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleGoReportNewFoundItem}
                    leftIcon={<PackagePlus className="h-4 w-4" />}
                  >
                    Report a New Found Item Instead
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      isLoading={isSubmitting}
                      disabled={!selectedFoundId || isSubmitting}
                      onClick={handleLinkSubmit}
                      leftIcon={<Sparkles className="h-4 w-4" />}
                    >
                      Submit Potential Match
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-6 text-center space-y-3">
                <PackageSearch className="mx-auto h-9 w-9 text-[var(--accent-orange)] opacity-80" />
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">
                    {alreadyLinkedReports.length > 0
                      ? 'Your eligible Found Reports are already linked'
                      : 'Submit a Found Item Report First'}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                    {alreadyLinkedReports.length > 0
                      ? `Already linked: ${alreadyLinkedReports.map((r) => r.title).join(', ')}. If you found another item, submit a new Found Item report below.`
                      : isMode2Lost
                        ? 'You do not have an unlinked Found Item report in Student-Reported Collection mode yet. Create one now — we will keep this Lost Item selected and link them.'
                        : 'You do not have an unlinked Pending Handover or Available Found Item report yet. Create one now — we will keep this Lost Item selected and automatically link them.'}
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  <Button type="button" variant="ghost" size="sm" onClick={onClose}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleGoReportNewFoundItem}
                    leftIcon={<PackagePlus className="h-4 w-4" />}
                  >
                    Report Found Item &amp; Link
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] pt-1">
              <Shield className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
              <span>Your Found Report remains private to you and Security Officers.</span>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
};
