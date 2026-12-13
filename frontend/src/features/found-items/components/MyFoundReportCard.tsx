import React, { useRef, useState } from 'react';
import {
  MapPin,
  Calendar,
  Clock,
  Building2,
  Trash2,
  Edit2,
  Upload,
  CheckCircle2,
  XCircle,
  Eye,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { OfficerNoteCallout } from '@/components/ui/OfficerNoteCallout';
import { resolveImageUrl, MAX_IMAGES_PER_ITEM } from '../services/foundItemService';
import type { FoundItemResponse, HandoverStatus, ItemAvailabilityStatus } from '../types';

export interface MyFoundReportCardProps {
  report: FoundItemResponse;
  onEdit?: (report: FoundItemResponse) => void;
  onCancel?: (id: string) => void;
  onConfirmHandover?: (id: string) => Promise<unknown> | void;
  onUploadImage?: (id: string, file: File) => Promise<void>;
  onDeleteImage?: (id: string, imageId: string) => Promise<void>;
  onViewDetails?: (id: string) => void;
  isActionLoading?: boolean;
  className?: string;
}

export const MyFoundReportCard: React.FC<MyFoundReportCardProps> = ({
  report,
  onEdit,
  onCancel,
  onConfirmHandover,
  onUploadImage,
  onDeleteImage,
  onViewDetails,
  isActionLoading = false,
  className = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [deletingImageId, setDeletingImageId] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState<boolean>(false);
  const [showHandoverConfirm, setShowHandoverConfirm] = useState<boolean>(false);

  const isPending = report.handoverStatus === 'PENDING' || report.handoverStatus === 'WITH_FINDER';
  const isConfirmed = report.handoverStatus === 'CONFIRMED' || report.handoverStatus === 'SELF_CONFIRMED';

  const renderHandoverBadge = (status: HandoverStatus) => {
    switch (status) {
      case 'PENDING':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Pending Handover</span>
          </Badge>
        );
      case 'WITH_FINDER':
        return (
          <Badge variant="warning" className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Still with Finder</span>
          </Badge>
        );
      case 'CONFIRMED':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Handed Over &amp; Verified</span>
          </Badge>
        );
      case 'SELF_CONFIRMED':
        return (
          <Badge variant="success" className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" />
            <span>Handed Over to Security Office</span>
          </Badge>
        );
      case 'OVERDUE':
        return (
          <Badge variant="danger" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            <span>Handover Overdue</span>
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge variant="danger" className="flex items-center gap-1">
            <XCircle className="h-3 w-3" />
            <span>Cancelled</span>
          </Badge>
        );
    }
  };

  const isMode2 = report.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION';

  const renderAvailabilityBadge = (status: ItemAvailabilityStatus) => {
    switch (status) {
      case 'AVAILABLE':
        return (
          <Badge variant="success">
            {isMode2 ? 'Publicly Listed' : 'Catalog Available'}
          </Badge>
        );
      case 'UNAVAILABLE':
        return (
          <Badge variant={report.handoverStatus === 'WITH_FINDER' ? 'info' : 'outline'}>
            {report.handoverStatus === 'WITH_FINDER' ? 'Publicly Listed' : 'Hidden from Public'}
          </Badge>
        );
      case 'CLAIM_PENDING':
        return <Badge variant="info">Claim Under Review</Badge>;
      case 'CLAIMED':
        return (
          <Badge variant="warning">
            Claimed{report.activeClaimsCount && report.activeClaimsCount > 0 ? ` (${report.activeClaimsCount})` : ''}
          </Badge>
        );
      case 'COMPLETED':
        return null;
      case 'COLLECTED':
      case 'RETURNED':
        return <Badge variant="default">Returned to Owner</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formattedDate = (() => {
    try {
      return new Date(report.foundAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return report.foundAt;
    }
  })();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadImage) return;

    setImageError(null);
    setIsUploading(true);
    try {
      await onUploadImage(report.id, file);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to upload photo';
      setImageError(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!onDeleteImage) return;
    setDeletingImageId(imageId);
    try {
      await onDeleteImage(report.id, imageId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to delete photo';
      setImageError(msg);
    } finally {
      setDeletingImageId(null);
    }
  };

  const imagesCount = report.images?.length || 0;
  const canUploadMore = isPending && imagesCount < MAX_IMAGES_PER_ITEM;

  return (
    <Card className={`rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-bento hover:shadow-bento-hover transition-all ${className}`}>
      <CardContent className="p-5 sm:p-6">
        {/* Header & Badges */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {renderHandoverBadge(report.handoverStatus)}
            {renderAvailabilityBadge(report.availabilityStatus)}
            <Badge variant="default" size="sm">
              {report.categoryName}
            </Badge>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Reported {new Date(report.createdAt).toLocaleDateString()}
          </span>
        </div>

        {/* Title & Description */}
        <div className="mt-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{report.title}</h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {report.description}
          </p>
        </div>

        {/* Location & Metadata (Bento style) */}
        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50/70 dark:bg-slate-800/40 rounded-xl p-3.5 border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong className="text-slate-700 dark:text-slate-200">Found at:</strong> {report.locationName}
              {report.specificLocation ? ` (${report.specificLocation})` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong className="text-slate-700 dark:text-slate-200">Found time:</strong> {formattedDate}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
            <Building2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              <strong className="text-slate-700 dark:text-slate-200">Designated Custody Office:</strong> {report.designatedSecurityOfficeName}
            </span>
          </div>
        </div>

        {/* Handover Guidance Alert for Pending / WITH_FINDER Items */}
        {isPending && (
          <div className="mt-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 p-3.5 text-xs text-amber-900 dark:text-amber-200">
            <div className="flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-950 dark:text-amber-100">
                  {report.handoverStatus === 'WITH_FINDER'
                    ? 'Next Step: Physical Handover to University Security Office'
                    : 'Next Step: Physical Handover Required'}
                </p>
                <p className="mt-0.5 text-amber-800 dark:text-amber-300 leading-relaxed">
                  {report.handoverStatus === 'WITH_FINDER' ? (
                    <>
                      This report is publicly visible in <strong>Browse Found Items</strong>. Please hand
                      the item over to <strong>{report.designatedSecurityOfficeName}</strong> within 7
                      days and click <strong>Confirm Handover</strong> below so your points can be reserved.
                      {report.activeClaimsCount && report.activeClaimsCount > 0 ? (
                        <> ({report.activeClaimsCount} active claim(s) waiting for handover.)</>
                      ) : null}
                    </>
                  ) : (
                    <>
                      This report is currently unconfirmed and hidden from the public catalog. Please hand
                      over the item to an officer at the <strong>{report.designatedSecurityOfficeName}</strong>.
                      Once verified, it becomes available and your reputation points will be awarded.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Associated Manual / Verified Potential Matches (Anonymized) */}
        {report.linkedMatches && report.linkedMatches.length > 0 && (
          <div className="mt-3.5 rounded-xl border border-indigo-200/80 dark:border-indigo-800/40 bg-indigo-50/70 dark:bg-indigo-950/20 p-3.5 text-xs space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-indigo-950 dark:text-indigo-200">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span>Linked Lost Report Potential Matches ({report.linkedMatches.length})</span>
            </div>
            <div className="space-y-1.5">
              {report.linkedMatches.map((match) => (
                <div
                  key={match.matchId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/80 dark:bg-slate-900/60 px-2.5 py-2 border border-indigo-100 dark:border-indigo-900/40"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {match.lostReportTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {match.lostItemCategoryName || 'Item'} &middot; {match.lostItemLocationName || 'Campus'}
                    </p>
                  </div>
                  <Badge
                    variant={
                      match.matchStatus === 'AWAITING_HANDOVER'
                        ? 'warning'
                        : match.matchStatus === 'COMPLETED'
                          ? 'success'
                          : 'info'
                    }
                    size="sm"
                  >
                    {match.matchStatus === 'AWAITING_HANDOVER'
                      ? 'Waiting for Handover'
                      : match.matchStatus === 'READY_FOR_OWNER_REVIEW'
                        ? 'Owner Notified'
                        : match.matchStatus === 'CLAIM_SUBMITTED'
                          ? 'Claim Submitted'
                          : match.matchStatus === 'CLAIM_APPROVED'
                            ? 'Claim Approved'
                            : match.matchStatus === 'COMPLETED'
                              ? 'Completed'
                              : 'Under Review'}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Officer Verification Notes if Confirmed */}
        {isConfirmed && report.officerNotes && (
          <OfficerNoteCallout
            className="mt-3.5"
            variant="handover"
            label="Officer Verification Notes"
            note={report.officerNotes}
            meta={report.receivingOfficerName ? `Verified by Officer ${report.receivingOfficerName}` : undefined}
          />
        )}

        {/* Photo Gallery & Upload Section */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              Attached Photos ({imagesCount}/{MAX_IMAGES_PER_ITEM})
            </span>
            {canUploadMore && (
              <label className="cursor-pointer text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium inline-flex items-center gap-1.5 transition-colors">
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Add Photo</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={isUploading || isActionLoading}
                />
              </label>
            )}
          </div>

          {imageError && (
            <Alert variant="danger" className="mb-2 text-xs py-1.5">
              {imageError}
            </Alert>
          )}

          {/* Photos thumbnail preview */}
          {imagesCount > 0 ? (
            <div className="flex flex-wrap gap-2.5">
              {report.images.map((img) => (
                <div
                  key={img.id}
                  className="group relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
                >
                  <img
                    src={resolveImageUrl(img.publicUrl)}
                    alt={img.originalFilename || 'Found item photo'}
                    className="h-full w-full object-cover"
                  />
                  {isPending && onDeleteImage && (
                    <button
                      type="button"
                      aria-label="Delete image"
                      onClick={() => handleDeleteImage(img.id)}
                      disabled={deletingImageId === img.id}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                    >
                      {deletingImageId === img.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4 text-rose-300" />
                      )}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 italic">No photos attached</p>
          )}
        </div>

        {/* Confirm Handover (Mode 2 WITH_FINDER) Prompt */}
        {showHandoverConfirm && (
          <div className="mt-4 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-3.5 text-xs text-emerald-950 dark:text-emerald-200">
            <p className="font-semibold">
              Please confirm that you have physically handed this item over to the University Security Office.
            </p>
            <p className="mt-0.5 opacity-90">
              Your status will update to Handed Over to Security Office and eligible finder points will be reserved until the rightful owner confirms collection.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="primary"
                size="sm"
                onClick={async () => {
                  setShowHandoverConfirm(false);
                  if (onConfirmHandover) await onConfirmHandover(report.id);
                }}
                disabled={isActionLoading}
              >
                Yes, Handed Over
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowHandoverConfirm(false)}
                disabled={isActionLoading}
              >
                Not Yet
              </Button>
            </div>
          </div>
        )}

        {/* Cancel Confirmation Prompt */}
        {showCancelConfirm && (
          <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/20 p-3.5 text-xs text-rose-900 dark:text-rose-200">
            <p className="font-semibold text-rose-950 dark:text-rose-100">Cancel this report?</p>
            <p className="mt-0.5 text-rose-800 dark:text-rose-300">
              This action cannot be undone. You will not receive reputation points for this item.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  setShowCancelConfirm(false);
                  if (onCancel) onCancel(report.id);
                }}
                disabled={isActionLoading}
              >
                Yes, Cancel
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCancelConfirm(false)}
                disabled={isActionLoading}
              >
                No
              </Button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            {report.handoverStatus === 'WITH_FINDER' && onConfirmHandover && !showHandoverConfirm && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setShowHandoverConfirm(true)}
                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                disabled={isActionLoading}
              >
                Confirm Handover
              </Button>
            )}

            {onViewDetails && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onViewDetails(report.id)}
                leftIcon={<Eye className="h-3.5 w-3.5" />}
              >
                View Details
              </Button>
            )}

            {isPending && onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(report)}
                leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                disabled={isActionLoading}
              >
                Edit
              </Button>
            )}
          </div>

          {isPending && onCancel && !showCancelConfirm && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowCancelConfirm(true)}
              className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
              disabled={isActionLoading}
            >
              Cancel Report
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
