import React from 'react';
import {
  Sparkles,
  MapPin,
  Calendar,
  Eye,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  FileText,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { MatchResponse, MatchRelevance, MatchDisplayStatus } from '../types';

export interface MatchCardProps {
  match: MatchResponse;
  onViewDetails: (match: MatchResponse) => void;
  onSubmitClaim: (match: MatchResponse) => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onViewDetails,
  onSubmitClaim,
}) => {
  const renderRelevanceBadge = (relevance: MatchRelevance, score: number) => {
    switch (relevance) {
      case 'HIGH':
        return (
          <Badge variant="brand" size="sm" dot>
            High Relevance ({score}%)
          </Badge>
        );
      case 'MEDIUM':
        return (
          <Badge variant="warning" size="sm">
            <Sparkles className="mr-1 h-3 w-3" />
            Medium Relevance ({score}%)
          </Badge>
        );
      default:
        return (
          <Badge variant="default" size="sm">
            Low Relevance ({score}%)
          </Badge>
        );
    }
  };

  const renderStatusBadge = (status: MatchDisplayStatus) => {
    switch (status) {
      case 'POTENTIAL_MATCH':
        return <Badge variant="info" size="sm">Potential Match</Badge>;
      case 'CLAIM_SUBMITTED':
        return (
          <Badge variant="warning" size="sm">
            <Clock className="mr-1 h-3 w-3" />
            Claim Submitted
          </Badge>
        );
      case 'CLAIM_APPROVED':
        return (
          <Badge variant="success" size="sm">
            <ShieldCheck className="mr-1 h-3 w-3" />
            Claim Approved
          </Badge>
        );
      case 'CLAIM_REJECTED':
        return (
          <Badge variant="danger" size="sm">
            <XCircle className="mr-1 h-3 w-3" />
            Claim Rejected
          </Badge>
        );
      case 'ITEM_COLLECTED':
        return (
          <Badge variant="success" size="sm">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Item Collected
          </Badge>
        );
    }
  };

  const formattedFoundDate = (() => {
    try {
      return new Date(match.matchedItem.foundAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return match.matchedItem.foundAt;
    }
  })();

  return (
    <div className="group flex flex-col justify-between rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 hover:shadow-bento-hover hover:-translate-y-0.5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {renderRelevanceBadge(match.relevance, match.matchScore)}
            {match.matchSource === 'MANUAL' && (
              <Badge variant="outline" size="sm">
                Manual Match
              </Badge>
            )}
            {match.matchedItem.handoverStatus === 'WITH_FINDER' && (
              <Badge variant="warning" size="sm">
                Still with Finder
              </Badge>
            )}
            {match.matchedItem.handoverStatus === 'SELF_CONFIRMED' && (
              <Badge variant="success" size="sm">
                At Security Office
              </Badge>
            )}
            {match.matchedItem.handoverStatus === 'OVERDUE' && (
              <Badge variant="danger" size="sm">
                Handover Overdue
              </Badge>
            )}
            {renderStatusBadge(match.status)}
          </div>
          <Badge variant="outline" size="sm">
            {match.matchedItem.categoryName || 'Item'}
          </Badge>
        </div>

        <h3
          onClick={() => onViewDetails(match)}
          className="cursor-pointer text-lg font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-orange)] transition-colors line-clamp-1"
        >
          {match.matchedItem.title}
        </h3>

        <p className="mt-1.5 text-sm text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
          {match.matchedItem.description}
        </p>

        <div className="mt-4 rounded-xl bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)] flex items-center gap-2">
          <FileText className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
          <span className="truncate">
            Matched to: <strong className="text-[var(--text-primary)]">{match.lostReportTitle}</strong>
          </span>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {match.matchReasons.slice(0, 3).map((reason) => (
            <span
              key={reason}
              className="rounded-full bg-[var(--bg-secondary)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)] border border-[var(--border-subtle)]"
            >
              {reason}
            </span>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3.5 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
            <span className="truncate">{match.matchedItem.locationName || 'Campus'}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Calendar className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
            <span className="truncate">Found {formattedFoundDate}</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewDetails(match)}
        >
          <Eye className="mr-1.5 h-3.5 w-3.5" />
          View Match Details
        </Button>

        {match.canClaim && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onSubmitClaim(match)}
          >
            Submit Claim
          </Button>
        )}
      </div>
    </div>
  );
};
