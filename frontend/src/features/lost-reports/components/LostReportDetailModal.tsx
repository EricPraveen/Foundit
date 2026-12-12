import React, { useState } from 'react';
import {
  MapPin,
  Building2,
  Lock,
  Sparkles,
  CheckCircle2,
  XCircle,
  Edit3,
  PackageSearch,
  Clock,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import { resolveImageUrl } from '@/features/found-items/services/foundItemService';
import type { LostReportResponse, LostReportStatus } from '../types';

export interface LostReportDetailModalProps {
  report: LostReportResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit?: (report: LostReportResponse) => void;
  onResolve?: (report: LostReportResponse) => void;
  onCancel?: (report: LostReportResponse) => void;
}

export const LostReportDetailModal: React.FC<LostReportDetailModalProps> = ({
  report,
  isOpen,
  onClose,
  onEdit,
  onResolve,
  onCancel,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!isOpen || !report) return null;

  const renderStatusBadge = (status: LostReportStatus) => {
    switch (status) {
      case 'ACTIVE':
        return (
          <Badge variant="success" className="animate-pulse">
            Active Search
          </Badge>
        );
      case 'RESOLVED':
        return <Badge variant="default" className="bg-emerald-600 text-white">Resolved</Badge>;
      case 'RECOVERED':
        return <Badge variant="info">Recovered</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline" className="text-slate-500">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formattedLostDate = (() => {
    try {
      return new Date(report.lostAt).toLocaleString(undefined, {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return report.lostAt;
    }
  })();

  const formattedCreatedDate = (() => {
    try {
      return new Date(report.createdAt).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return report.createdAt;
    }
  })();

  const activeImage = report.images && report.images.length > 0 ? report.images[selectedImageIndex] : null;
  const isEditable = report.status === 'ACTIVE';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={report.title}
      size="xl"
    >
      <div className="space-y-6">
        {/* Top Badges & Privacy indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {renderStatusBadge(report.status)}
            <Badge variant="default">{report.category?.name || 'Item'}</Badge>
            <Badge variant="outline" className="flex items-center gap-1 text-campus-700 border-campus-200">
              <Lock className="h-3 w-3" />
              <span>Private to Owner & Officers</span>
            </Badge>
          </div>
          <ReferenceCodeBadge type="LOST_REPORT" id={report.id} label="Report ID" variant="inline" />
        </div>

        {/* Photo Gallery Carousel */}
        <div>
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
            {activeImage ? (
              <img
                src={resolveImageUrl(activeImage.publicUrl)}
                alt={report.title}
                className="h-full w-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <PackageSearch className="h-14 w-14 stroke-[1.5]" />
                <p className="mt-2 text-xs font-medium text-slate-500">No photos attached</p>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {report.images && report.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {report.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`relative rounded-md overflow-hidden border-2 transition-all ${
                    selectedImageIndex === idx
                      ? 'border-campus-700 ring-2 ring-campus-200'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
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

        {/* Core Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-[var(--bg-secondary)]/60 p-4 border border-[var(--border-subtle)] text-xs">
          <div className="space-y-1 min-w-0">
            <span className="font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[var(--accent-text)] shrink-0" />
              Estimated Location Lost
            </span>
            <p className="text-[var(--text-primary)] font-medium pl-5.5 break-words">{report.location?.name}</p>
            {report.specificLocation && (
              <p className="text-[var(--text-secondary)] pl-5.5 text-[11px] break-words">{report.specificLocation}</p>
            )}
          </div>

          <div className="space-y-1 min-w-0">
            <span className="font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[var(--accent-text)] shrink-0" />
              Time Lost
            </span>
            <p className="text-[var(--text-primary)] font-medium pl-5.5">{formattedLostDate}</p>
            <p className="text-[var(--text-secondary)] pl-5.5 text-[11px]">Reported: {formattedCreatedDate}</p>
          </div>

          <div className="space-y-1 sm:col-span-2 pt-2 border-t border-[var(--border-subtle)]">
            <span className="font-semibold text-[var(--text-secondary)] flex items-center gap-1.5">
              <Building2 className="h-4 w-4 text-[var(--accent-text)] shrink-0" />
              Assigned Security Office
            </span>
            <p className="text-[var(--text-primary)] font-medium pl-5.5">
              {report.designatedSecurityOffice?.name}
            </p>
            {report.designatedSecurityOffice?.contactPhone && (
              <p className="text-[var(--text-secondary)] pl-5.5 text-[11px]">
                Phone: {report.designatedSecurityOffice.contactPhone}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            General Description
          </h4>
          <div className="rounded-lg bg-[var(--bg-secondary)]/50 border border-[var(--border-subtle)] p-4 text-xs text-[var(--text-primary)] whitespace-pre-line break-words leading-relaxed">
            {report.description}
          </div>
        </div>

        {/* Distinctive Features */}
        {report.distinctiveFeatures && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Distinctive Features / Confidential Proof
            </h4>
            <div className="rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-4 text-xs text-amber-950 dark:text-amber-100 whitespace-pre-line break-words leading-relaxed">
              {report.distinctiveFeatures}
            </div>
          </div>
        )}

        {/* Resolution or Cancellation Notes if applicable */}
        {report.status === 'RESOLVED' && (
          <div className="rounded-lg border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 text-xs">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-semibold mb-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Report Resolved</span>
            </div>
            {report.resolvedAt && (
              <p className="text-emerald-700 dark:text-emerald-300/80 text-[11px]">
                Resolved on {new Date(report.resolvedAt).toLocaleDateString()}
              </p>
            )}
            {report.resolutionNotes && (
              <p className="mt-2 text-[var(--text-primary)] bg-[var(--bg-elevated)] p-2.5 rounded-md border border-emerald-200/70 dark:border-emerald-800/50 break-words">
                Notes: {report.resolutionNotes}
              </p>
            )}
          </div>
        )}

        {report.status === 'CANCELLED' && (
          <div className="rounded-lg border border-rose-200 dark:border-rose-800/60 bg-rose-50/60 dark:bg-rose-950/30 p-4 text-xs">
            <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-semibold mb-1">
              <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
              <span>Report Cancelled / Withdrawn</span>
            </div>
            {report.cancelledAt && (
              <p className="text-rose-700 dark:text-rose-300/80 text-[11px]">
                Cancelled on {new Date(report.cancelledAt).toLocaleDateString()}
              </p>
            )}
            {report.cancellationReason && (
              <p className="mt-2 text-[var(--text-primary)] bg-[var(--bg-elevated)] p-2.5 rounded-md border border-rose-200/70 dark:border-rose-800/50 break-words">
                Reason: {report.cancellationReason}
              </p>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
          <div className="flex items-center gap-2">
            {isEditable && onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onEdit(report);
                }}
              >
                <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </Button>
            )}
            {isEditable && onResolve && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onResolve(report);
                }}
                className="text-emerald-700 border-emerald-200 hover:bg-emerald-50"
              >
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                Mark Resolved
              </Button>
            )}
            {isEditable && onCancel && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onCancel(report);
                }}
                className="text-rose-700 border-rose-200 hover:bg-rose-50"
              >
                <XCircle className="mr-1.5 h-3.5 w-3.5" />
                Cancel Report
              </Button>
            )}
          </div>
          <Button variant="primary" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
