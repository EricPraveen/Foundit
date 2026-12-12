import React, { useState } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Building2,
  ShieldCheck,
  PackageSearch,
  Info,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { Alert } from '@/components/ui/Alert';
import { OfficerNoteCallout } from '@/components/ui/OfficerNoteCallout';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import { useFoundItemDetails } from '../hooks/useFoundItemDetails';
import { resolveImageUrl } from '../services/foundItemService';
import type { FoundItemResponse, ItemAvailabilityStatus } from '../types';

export interface FoundItemDetailModalProps {
  itemId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onEditItem?: () => void;
  onClaimItem?: (item: FoundItemResponse) => void;
}

export const FoundItemDetailModal: React.FC<FoundItemDetailModalProps> = ({
  itemId,
  isOpen,
  onClose,
  onEditItem,
  onClaimItem,
}) => {
  const { item, isLoading, error, isOwner } = useFoundItemDetails(itemId || undefined);
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);

  if (!isOpen) return null;

  const isMode2Item = item?.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';

  const renderAvailabilityBadge = (status: ItemAvailabilityStatus) => {
    if (isMode2Item && item) {
      if (item.handoverStatus === 'WITH_FINDER') {
        return <Badge variant="warning">Still with Finder</Badge>;
      }
      if (item.handoverStatus === 'OVERDUE') {
        return <Badge variant="danger">Overdue (7-Day Policy)</Badge>;
      }
      if (status === 'CLAIMED') {
        return <Badge variant="warning">Claimed</Badge>;
      }
      if (status === 'COMPLETED') {
        return <Badge variant="default">Completed</Badge>;
      }
      if (item.handoverStatus === 'SELF_CONFIRMED') {
        return <Badge variant="success">Handed Over to Security Office</Badge>;
      }
    }
    switch (status) {
      case 'AVAILABLE':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <ShieldCheck className="h-3 w-3" />
            <span>Available in Security Custody</span>
          </Badge>
        );
      case 'UNAVAILABLE':
        return <Badge variant="warning">Unavailable / Pending Verification</Badge>;
      case 'CLAIM_PENDING':
        return <Badge variant="info">Claim Pending Review</Badge>;
      case 'CLAIMED':
        return <Badge variant="warning">Claimed</Badge>;
      case 'COMPLETED':
        return <Badge variant="default">Completed</Badge>;
      case 'COLLECTED':
      case 'RETURNED':
        return <Badge variant="default">Returned to Owner</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formattedFoundDate = item
    ? (() => {
        try {
          return new Date(item.foundAt).toLocaleString(undefined, {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          });
        } catch {
          return item.foundAt;
        }
      })()
    : '';

  const activeImage = item?.images && item.images.length > 0 ? item.images[selectedImageIndex] : null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={item?.title || 'Found Item Details'}
      size="xl"
    >
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <LoadingIndicator size="md" message="Loading item details..." />
        </div>
      ) : error ? (
        <Alert variant="danger">
          <p className="text-sm">{error}</p>
        </Alert>
      ) : item ? (
        <div className="space-y-6">
          {/* Top Badges & Status */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              {renderAvailabilityBadge(item.availabilityStatus)}
              <Badge variant="default">{item.categoryName}</Badge>
              {isOwner && (
                <Badge variant="info" size="sm">
                  Your Report
                </Badge>
              )}
            </div>
            <ReferenceCodeBadge type="FOUND_ITEM" id={item.id} label="Item ID" variant="inline" />
          </div>

          {/* Photo Gallery Carousel */}
          <div>
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={resolveImageUrl(activeImage.publicUrl)}
                  alt={item.title}
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-6 text-center">
                  <PackageSearch className="h-14 w-14 stroke-[1.5]" />
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">No photos uploaded</p>
                </div>
              )}
            </div>

            {/* Thumbnail switcher */}
            {item.images && item.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {item.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative rounded-xl overflow-hidden border-2 transition-all ${
                      selectedImageIndex === idx
                        ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 dark:border-slate-700 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveImageUrl(img.publicUrl)}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-14 w-14 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Core Information Grid (Bento style) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/40 p-4 border border-slate-200/60 dark:border-slate-700/60 text-xs">
            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Discovery Location
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">{item.locationName}</p>
              {item.specificLocation && (
                <p className="text-slate-500 dark:text-slate-400 pl-5.5 text-[11px]">{item.specificLocation}</p>
              )}
            </div>

            <div className="space-y-1">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Found Timestamp
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">{formattedFoundDate}</p>
            </div>

            <div className="space-y-1 sm:col-span-2 pt-2 border-t border-slate-200/80 dark:border-slate-700/60">
              <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                Physical Custody Office
              </span>
              <p className="text-slate-900 dark:text-slate-100 font-medium pl-5.5">
                {item.designatedSecurityOfficeName}
              </p>
              {item.handoverConfirmedAt && (
                <p className="text-emerald-600 dark:text-emerald-400 pl-5.5 text-[11px] flex items-center gap-1 mt-0.5 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Physically verified on {new Date(item.handoverConfirmedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Description
            </h4>
            <div className="rounded-xl bg-white dark:bg-slate-800/30 border border-slate-200/80 dark:border-slate-700/60 p-4 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {item.description}
            </div>
          </div>

          {isOwner && item.officerNotes && (
            <OfficerNoteCallout
              variant="handover"
              label="Officer Verification Notes"
              note={item.officerNotes}
              meta={item.receivingOfficerName ? `Verified by Officer ${item.receivingOfficerName}` : undefined}
            />
          )}

          {/* Guidance Note: For Claimants / Public Visitors */}
          {!isOwner && item.availabilityStatus === 'AVAILABLE' && (
            <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
              <div className="flex items-start gap-2.5">
                <Info className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 dark:text-slate-300 flex-1">
                  <p className="font-semibold text-emerald-950 dark:text-emerald-200">How to Claim This Item</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">
                    To claim this item, please submit an online claim with your Student ID card and proof of
                    ownership, or visit the <strong>{item.designatedSecurityOfficeName}</strong>. The duty officer
                    will verify your identity before releasing the item.
                  </p>
                  {onClaimItem && (
                    <div className="mt-3">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          onClose();
                          onClaimItem(item);
                        }}
                      >
                        Claim This Item
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Guidance Note: For Pending Owner */}
          {isOwner && item.handoverStatus === 'PENDING' && (
            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-4">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 dark:text-amber-200">
                  <p className="font-semibold">Handover Pending</p>
                  <p className="mt-1 text-amber-900 dark:text-amber-300 leading-relaxed">
                    This item is unconfirmed and hidden from the public catalog. Please hand it over to
                    the <strong>{item.designatedSecurityOfficeName}</strong> to verify physical custody and
                    earn your reputation points.
                  </p>
                </div>
              </div>
            </div>
          )}

          {isOwner && item.handoverStatus === 'WITH_FINDER' && (
            <div className="rounded-2xl border border-amber-200/80 dark:border-amber-800/40 bg-amber-50/70 dark:bg-amber-950/20 p-4">
              <div className="flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-950 dark:text-amber-200">
                  <p className="font-semibold">Still with You — Publicly Listed</p>
                  <p className="mt-1 text-amber-900 dark:text-amber-300 leading-relaxed">
                    This report is visible in Browse Found Items so owners can claim it. After you physically hand it over to <strong>{item.designatedSecurityOfficeName}</strong>, click Confirm Handover on My Found Reports within 7 days.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            {isOwner && item.handoverStatus === 'PENDING' && onEditItem ? (
              <Button variant="outline" size="sm" onClick={onEditItem}>
                Edit Report
              </Button>
            ) : (
              <div />
            )}
            <Button variant="primary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
};
