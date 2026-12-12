import React from 'react';
import { MapPin, Calendar, PackageCheck, ArrowUpRight, ShieldCheck, ClipboardCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { resolveImageUrl } from '../services/foundItemService';
import type { PublicFoundItemResponse } from '../types';

export interface PublicFoundItemCardProps {
  item: PublicFoundItemResponse;
  onViewDetails: (item: PublicFoundItemResponse) => void;
  onClaimItem?: (item: PublicFoundItemResponse) => void;
  featured?: boolean;
}

export const PublicFoundItemCard: React.FC<PublicFoundItemCardProps> = ({
  item,
  onViewDetails,
  onClaimItem,
  featured = false,
}) => {
  const firstImage = item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls[0] : null;

  const formattedDate = (() => {
    try {
      return new Date(item.foundAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return item.foundAt;
    }
  })();

  const isMode2Item = item.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';
  const isWithFinder = isMode2Item && item.handoverStatus === 'WITH_FINDER';
  const isSelfConfirmed = isMode2Item && item.handoverStatus === 'SELF_CONFIRMED';

  const renderHandoverOrStatusBadge = () => {
    if (isMode2Item) {
      return isWithFinder ? (
        <Badge variant="warning" size="sm" dot>
          Still with Finder
        </Badge>
      ) : isSelfConfirmed ? (
        <Badge variant="success" size="sm" dot>
          Handed Over to Security Office
        </Badge>
      ) : (
        <Badge variant="outline" size="sm">
          {item.handoverStatus}
        </Badge>
      );
    }

    switch (item.availabilityStatus) {
      case 'AVAILABLE':
        return (
          <Badge variant="success" size="sm" dot>
            Available to Claim
          </Badge>
        );
      case 'CLAIM_PENDING':
        return (
          <Badge variant="info" size="sm">
            Claim Pending Review
          </Badge>
        );
      case 'CLAIMED':
        return (
          <Badge variant="warning" size="sm">
            Claimed (Awaiting Collection)
          </Badge>
        );
      case 'RETURNED':
        return (
          <Badge variant="default" size="sm">
            Returned to Owner
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge variant="default" size="sm">
            Completed
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" size="sm">
            {item.availabilityStatus}
          </Badge>
        );
    }
  };

  const canClaim =
    !item.reportedByCurrentUser &&
    (isMode2Item
      ? (isWithFinder || isSelfConfirmed) &&
        (item.availabilityStatus === 'AVAILABLE' || item.availabilityStatus === 'CLAIMED')
      : item.availabilityStatus === 'AVAILABLE');

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-200 hover:shadow-bento-hover hover:-translate-y-0.5 ${
        featured ? 'md:grid md:grid-cols-12' : ''
      }`}
    >
      {/* Image Area */}
      <div
        onClick={() => onViewDetails(item)}
        className={`relative cursor-pointer overflow-hidden bg-[var(--bg-secondary)] ${
          featured ? 'md:col-span-6 min-h-[260px]' : 'aspect-[4/3]'
        }`}
      >
        {firstImage ? (
          <>
            <img
              src={resolveImageUrl(firstImage)}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#19242C]/80 via-[#19242C]/15 to-transparent" />
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-[var(--text-secondary)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] mb-2">
              <PackageCheck className="h-6 w-6 opacity-60" />
            </div>
            <span className="text-[11px] font-medium tracking-wide uppercase">
              {isMode2Item
                ? isWithFinder
                  ? 'Still with Finder'
                  : 'Handed Over to Security Office'
                : 'Verified Security Custody'}
            </span>
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          {renderHandoverOrStatusBadge()}
          {isMode2Item && item.availabilityStatus === 'CLAIMED' && (
            <Badge variant="warning" size="sm">
              Claimed{item.activeClaimsCount && item.activeClaimsCount > 1 ? ` (${item.activeClaimsCount} Claims)` : ''}
            </Badge>
          )}
          {item.reportedByCurrentUser && (
            <Badge variant="brand" size="sm">
              Your Found Report
            </Badge>
          )}
        </div>

        <div className="absolute top-3.5 right-3.5">
          <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFFFFF]/95 dark:bg-[#090B09]/90 px-3 py-1 text-[11px] font-semibold text-[#0F140D] dark:text-[#F5F7F2] backdrop-blur-sm border border-[var(--border-subtle)]">
            <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            {item.categoryName || 'Item'}
          </span>
        </div>

        {firstImage && (
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-xs text-[#F5F7F2]">
            <span className="inline-flex items-center gap-1.5 font-medium drop-shadow-sm min-w-0 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#D4E759] shrink-0" />
              {item.locationName || 'Campus area'}
            </span>
            <span className="text-[11px] opacity-90 shrink-0">{formattedDate}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={`flex flex-col justify-between p-5 sm:p-6 ${featured ? 'md:col-span-6' : 'flex-1'}`}>
        <div>
          {featured && (
            <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)] mb-2">
              {isMode2Item
                ? isWithFinder
                  ? 'Still with Finder — Handover Requested on Claim'
                  : 'Handed Over to Security Office'
                : 'Verified in Security Custody'}
            </span>
          )}

          <h3
            onClick={() => onViewDetails(item)}
            className={`cursor-pointer font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors ${
              featured ? 'text-xl sm:text-2xl line-clamp-2' : 'text-lg line-clamp-1'
            }`}
          >
            {item.title}
          </h3>

          <p className={`mt-2 text-sm text-[var(--text-secondary)] leading-relaxed ${featured ? 'line-clamp-3' : 'line-clamp-2'}`}>
            {item.description}
          </p>

          {(item.colour || item.brandModel) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-[var(--text-secondary)]">
              {item.colour && (
                <span className="rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 border border-[var(--border-subtle)]">
                  Colour: {item.colour}
                </span>
              )}
              {item.brandModel && (
                <span className="rounded-full bg-[var(--bg-secondary)] px-2.5 py-0.5 border border-[var(--border-subtle)]">
                  Brand/Model: {item.brandModel}
                </span>
              )}
            </div>
          )}

          {!firstImage && (
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
                {item.locationName || 'Campus area'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
                Found {formattedDate}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails(item)}
            rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
          >
            View Details
          </Button>
          {canClaim && onClaimItem && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onClaimItem(item)}
              leftIcon={<ClipboardCheck className="h-3.5 w-3.5" />}
            >
              {isMode2Item ? 'This Is My Item – Submit Claim' : 'I Think This Is My Item'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
