import React from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Eye,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import type { ClaimStatus, ClaimSummaryResponse } from '../types';

export interface ClaimCardProps {
  claim: ClaimSummaryResponse;
  onView: (claim: ClaimSummaryResponse) => void;
  onCancel?: (claim: ClaimSummaryResponse) => void;
  onResubmit?: (claim: ClaimSummaryResponse) => void;
  onConfirmCollection?: (claim: ClaimSummaryResponse) => void;
}

export const ClaimCard: React.FC<ClaimCardProps> = ({
  claim,
  onView,
  onCancel,
  onResubmit,
  onConfirmCollection,
}) => {
  const isMode2 = claim.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';
  const canConfirmMode2Collection =
    isMode2 && claim.status === 'PENDING' && claim.foundItemHandoverStatus === 'SELF_CONFIRMED';

  const renderStatusBadge = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{isMode2 ? 'Claim Submitted' : 'Under Review'}</span>
          </Badge>
        );
      case 'APPROVED':
        return (
          <Badge variant="success" className="flex items-center gap-1 bg-emerald-600 text-white">
            <ShieldCheck className="h-3 w-3" />
            <span>Approved for Pickup</span>
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge variant="danger" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            <span>Claim Rejected</span>
          </Badge>
        );
      case 'NOT_FULFILLED':
        return (
          <Badge variant="outline" className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <XCircle className="h-3 w-3" />
            <span>Not Fulfilled</span>
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge variant="outline" className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <span>Cancelled</span>
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge variant="info" className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>{isMode2 ? 'Collection Confirmed' : 'Collected'}</span>
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formattedSubmitted = (() => {
    try {
      return new Date(claim.submittedAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return claim.submittedAt;
    }
  })();

  const isPending = claim.status === 'PENDING';
  const isRejected = claim.status === 'REJECTED';
  const isApproved = claim.status === 'APPROVED';

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-bento hover:shadow-bento-hover transition-all">
      <div>
        {/* Status Badge & Submission Date */}
        <div className="flex items-center justify-between gap-2 mb-3">
          {renderStatusBadge(claim.status)}
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
            {formattedSubmitted}
          </span>
        </div>

        {/* Found Item Title */}
        <div className="mt-1">
          <h3
            onClick={() => onView(claim)}
            className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100 transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1"
          >
            {claim.foundItemTitle}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <ReferenceCodeBadge type="CLAIM" id={claim.id} label="Claim Ref" variant="inline" />
            {claim.lostReportTitle && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Lost Report: <strong>{claim.lostReportTitle}</strong>
              </span>
            )}
          </div>
        </div>

        {isMode2 && claim.status === 'PENDING' && (
          <div className={`mt-4 rounded-xl border p-3 text-xs ${
            claim.foundItemHandoverStatus === 'SELF_CONFIRMED'
              ? 'border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-200'
              : 'border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
          }`}>
            {claim.foundItemHandoverStatus === 'SELF_CONFIRMED' ? (
              <p className="text-[11px] leading-relaxed">
                <strong>Handed Over to Security Office.</strong> Visit the Security Office with your Student ID to verify &amp; collect, then click <strong>I Have Collected My Item</strong>.
              </p>
            ) : (
              <p className="text-[11px] leading-relaxed">
                <strong>Still with Finder.</strong> The finder has been notified to drop this item at the Security Office. Collection can be confirmed once handover is recorded.
              </p>
            )}
          </div>
        )}

        {/* Notice for Approved Claims: Pickup Callout */}
        {isApproved && (
          <div className="mt-4 rounded-xl border border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/70 dark:bg-emerald-950/20 p-3 text-xs text-emerald-900 dark:text-emerald-200">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-950 dark:text-emerald-100">Ready for Physical Collection</p>
                <p className="mt-0.5 text-emerald-800 dark:text-emerald-300 text-[11px] leading-relaxed">
                  Your claim has been verified! Visit the Central Security Office with your physical Student ID to collect the item.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Notice for Rejected Claims */}
        {isRejected && (
          <div className="mt-4 rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-3 text-xs text-rose-900 dark:text-rose-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-rose-950 dark:text-rose-100">Ownership Not Verified</p>
                <p className="mt-0.5 text-rose-800 dark:text-rose-300 text-[11px] leading-relaxed">
                  Review officer feedback in details. You may resubmit with additional documentation.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(claim)}
          className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 p-0 h-auto"
        >
          <Eye className="mr-1 h-3.5 w-3.5" />
          View Details
        </Button>

        <div className="flex flex-wrap items-center gap-1.5">
          {canConfirmMode2Collection && onConfirmCollection && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onConfirmCollection(claim)}
              className="h-7 text-xs px-2.5"
            >
              I Have Collected My Item
            </Button>
          )}
          {isRejected && onResubmit && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onResubmit(claim)}
              className="h-7 text-xs px-2.5 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              <RotateCcw className="h-3 w-3 mr-1" />
              Resubmit
            </Button>
          )}

          {isPending && onCancel && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel(claim)}
              className="h-7 text-xs px-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              Cancel Claim
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
