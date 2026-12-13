import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Sparkles, ShieldAlert, FileText, ArrowRight, ExternalLink } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ROUTES } from '@/routes/paths';
import type { MatchResponse } from '../types';

export interface MatchDetailModalProps {
  match: MatchResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitClaim: (match: MatchResponse) => void;
}

export const MatchDetailModal: React.FC<MatchDetailModalProps> = ({
  match,
  isOpen,
  onClose,
  onSubmitClaim,
}) => {
  if (!match) return null;

  const formattedFoundDate = (() => {
    try {
      return new Date(match.matchedItem.foundAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return match.matchedItem.foundAt;
    }
  })();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Potential Match Details" size="lg">
      <div className="space-y-5">
        <Alert variant="info" title="Ownership Verification Required">
          This is a suggested match. Please submit a claim with your ownership details so the Security Office can verify it before collection.
        </Alert>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 space-y-3">
          {match.matchedItem.imageUrls && match.matchedItem.imageUrls.length > 0 && (
            <div className={match.matchedItem.imageUrls.length === 1 ? 'flex justify-center' : 'grid grid-cols-2 sm:grid-cols-3 gap-2.5'}>
              {match.matchedItem.imageUrls.map((url, idx) => (
                <a
                  key={`${url}-${idx}`}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] ${
                    match.matchedItem.imageUrls!.length === 1 ? 'w-full max-w-sm h-52' : 'h-36 w-full'
                  }`}
                >
                  <img
                    src={url}
                    alt={`${match.matchedItem.title} photo ${idx + 1}`}
                    className="h-full w-full object-contain bg-black/5 dark:bg-black/25 hover:scale-[1.02] transition-transform"
                  />
                </a>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={match.relevance === 'HIGH' ? 'success' : match.relevance === 'MEDIUM' ? 'warning' : 'default'}>
                <Sparkles className="mr-1 h-3 w-3" />
                {match.relevance} Relevance ({match.matchScore}%)
              </Badge>
              {match.matchSource === 'MANUAL' && (
                <Badge variant="outline">Manual Match</Badge>
              )}
              {match.matchedItem.handoverStatus === 'WITH_FINDER' && (
                <Badge variant="warning">Still with Finder</Badge>
              )}
              {match.matchedItem.handoverStatus === 'SELF_CONFIRMED' && (
                <Badge variant="success">Handed Over to Security</Badge>
              )}
              <Badge variant="outline">{match.matchedItem.categoryName || 'General'}</Badge>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Status:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {match.status === 'POTENTIAL_MATCH'
                  ? 'Potential Match'
                  : match.status === 'CLAIM_SUBMITTED'
                    ? 'Claim Submitted'
                    : match.status === 'CLAIM_APPROVED'
                      ? 'Claim Approved'
                      : match.status === 'CLAIM_REJECTED'
                        ? 'Claim Rejected'
                        : 'Item Collected'}
              </strong>
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {match.matchedItem.title}
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {match.matchedItem.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Found Location: <strong>{match.matchedItem.locationName || 'Campus'}</strong></span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Found Date: <strong>{formattedFoundDate}</strong></span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <FileText className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Matched Lost Report
          </div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {match.lostReportTitle}
          </p>
          <div className="pt-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              Why this item matched:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {match.matchReasons.map((reason) => (
                <span
                  key={reason}
                  className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60"
                >
                  {reason}
                </span>
              ))}
            </div>
          </div>
        </div>

        {!match.canClaim && match.claimId && (
          <div className="flex items-center justify-between rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-3 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>You already have a claim associated with this item.</span>
            </div>
            <Link
              to={`/claims/${match.claimId}`}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
            >
              View Claim <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <div>
            {match.matchedItem.foundItemId && (
              <Link
                to={`${ROUTES.APP.BROWSE_FOUND_ITEMS}?itemId=${match.matchedItem.foundItemId}`}
                onClick={onClose}
              >
                <Button variant="secondary" size="sm" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
                  View Found Item Post
                </Button>
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {match.canClaim && (
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onSubmitClaim(match);
                }}
              >
                Proceed to Submit Claim
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
