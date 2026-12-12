import React from 'react';
import { MapPin, Calendar, PackageCheck, Shield, ShieldCheck, ClipboardCheck, Lock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { resolveImageUrl } from '../services/foundItemService';
import type { PublicFoundItemResponse } from '../types';

export interface PublicFoundItemDetailModalProps {
  item: PublicFoundItemResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onClaimItem?: (item: PublicFoundItemResponse) => void;
}

export const PublicFoundItemDetailModal: React.FC<PublicFoundItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onClaimItem,
}) => {
  if (!item) return null;

  const formattedDate = (() => {
    try {
      return new Date(item.foundAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return item.foundAt;
    }
  })();

  const isMode2Item = item.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';
  const isWithFinder = isMode2Item && item.handoverStatus === 'WITH_FINDER';
  const isSelfConfirmed = isMode2Item && item.handoverStatus === 'SELF_CONFIRMED';

  const renderAvailabilityBadge = () => {
    if (isMode2Item) {
      return isWithFinder ? (
        <Badge variant="warning" className="flex items-center gap-1">
          <span>Still with Finder</span>
        </Badge>
      ) : isSelfConfirmed ? (
        <Badge variant="success" className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Handed Over to Security Office</span>
        </Badge>
      ) : (
        <Badge variant="outline">{item.handoverStatus}</Badge>
      );
    }

    switch (item.availabilityStatus) {
      case 'AVAILABLE':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Available to Claim</span>
          </Badge>
        );
      case 'CLAIM_PENDING':
        return <Badge variant="info">Claim Pending Review</Badge>;
      case 'CLAIMED':
        return <Badge variant="warning">Claimed (Awaiting Collection)</Badge>;
      case 'RETURNED':
        return <Badge variant="default">Returned to Owner</Badge>;
      case 'COMPLETED':
        return <Badge variant="default">Completed</Badge>;
      default:
        return <Badge variant="outline">{item.availabilityStatus}</Badge>;
    }
  };

  const canClaim =
    !item.reportedByCurrentUser &&
    (isMode2Item
      ? (isWithFinder || isSelfConfirmed) &&
        (item.availabilityStatus === 'AVAILABLE' || item.availabilityStatus === 'CLAIMED')
      : item.availabilityStatus === 'AVAILABLE');

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Found Item Details" size="lg">
      <div className="space-y-5">
        <Alert
          variant={isWithFinder ? 'warning' : 'info'}
          title={
            isMode2Item
              ? isWithFinder
                ? 'Still with Finder — Handover Will Be Requested on Claim'
                : 'Security Office Collection & Privacy Notice'
              : 'Security Custody & Privacy Notice'
          }
        >
          {isMode2Item
            ? isWithFinder
              ? 'This item has been reported by a student and is currently still with the finder. If you submit a claim now, the finder will be notified to hand the item over to the University Security Office for offline ownership verification.'
              : 'The finder confirmed this item was handed over to the University Security Office. The Security Team verifies ownership offline before releasing items. Finder identity and confidential clues remain strictly private.'
            : 'This item has been physically verified by Security Officers. Finder identity, internal verification notes, serial markers, and exact storage details are kept strictly private.'}
        </Alert>

        {item.imageUrls && item.imageUrls.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {item.imageUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="aspect-video rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-secondary)]"
              >
                <img
                  src={resolveImageUrl(url)}
                  alt={`${item.title} photo ${idx + 1}`}
                  className="h-full w-full object-contain"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 py-8 text-[var(--text-secondary)]">
            <PackageCheck className="h-8 w-8 mb-1.5 opacity-60" />
            <span className="text-xs">No public images attached to this listing</span>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {renderAvailabilityBadge()}
            {isMode2Item && item.availabilityStatus === 'CLAIMED' && (
              <Badge variant="warning">
                Claimed{item.activeClaimsCount && item.activeClaimsCount > 1 ? ` (${item.activeClaimsCount} Claims)` : ''}
              </Badge>
            )}
            <Badge variant="outline">{item.categoryName || 'General'}</Badge>
            {item.reportedByCurrentUser && <Badge variant="brand">Your Found Report</Badge>}
          </div>
          <h3 className="text-xl font-bold text-[var(--text-primary)]">{item.title}</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
            {item.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[var(--accent-orange)] shrink-0" />
            <span>
              General Location: <strong className="text-[var(--text-primary)]">{item.locationName || 'Campus'}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--accent-orange)] shrink-0" />
            <span>
              Approx. Found Date: <strong className="text-[var(--text-primary)]">{formattedDate}</strong>
            </span>
          </div>
          {item.colour && (
            <div className="text-xs">
              Colour: <strong className="text-[var(--text-primary)]">{item.colour}</strong>
            </div>
          )}
          {item.brandModel && (
            <div className="text-xs">
              Brand / Model: <strong className="text-[var(--text-primary)]">{item.brandModel}</strong>
            </div>
          )}
        </div>

        {item.availabilityStatus === 'CLAIMED' && (
          <Alert variant="warning" title="Claim Submitted — Security Desk Verification Offline">
            One or more ownership claims have already been submitted. If you believe this is your item, you may still submit your own claim; the University Security Team will verify ownership offline at the Security Office.
          </Alert>
        )}

        {item.availabilityStatus === 'CLAIM_PENDING' && (
          <Alert variant="warning" title="Claim Under Officer Review">
            An ownership claim has already been submitted and is pending verification at the Central Security Office.
          </Alert>
        )}

        {item.availabilityStatus === 'RETURNED' && (
          <Alert variant="success" title="Item Returned">
            This item has been physically collected and returned to its verified owner.
          </Alert>
        )}

        {canClaim && (
          <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/70 dark:bg-emerald-950/20 p-4 text-xs text-emerald-950 dark:text-emerald-200">
            <div className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {isMode2Item ? 'Offline Verification at Security Office' : 'Ownership Verification Required'}
                </p>
                <p className="mt-1 opacity-90 leading-relaxed">
                  {isMode2Item
                    ? isWithFinder
                      ? 'Submitting a claim requests the finder to hand the item in at the University Security Office. Once handed over, visit the Security Office with your Student ID for offline ownership verification and then confirm collection in My Claims.'
                      : 'Visit the University Security Office with your physical Student ID for offline ownership verification. After collecting your item, confirm collection in My Claims.'
                    : 'Viewing a listing is not proof of ownership. When submitting a claim, describe specific distinguishing marks and upload your University Student ID card and ownership proof for Security Officer review.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <Shield className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Privacy protected &mdash; finder &amp; custody storage shielded
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {canClaim && onClaimItem && (
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onClaimItem(item);
                }}
                leftIcon={<ClipboardCheck className="h-4 w-4" />}
              >
                {isMode2Item ? 'This Is My Item – Submit Claim' : 'I Think This Is My Item'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
