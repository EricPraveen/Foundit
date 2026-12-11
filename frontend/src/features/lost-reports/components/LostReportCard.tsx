import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2, Eye, Edit3, CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ROUTES } from '@/routes/paths';
import { resolveImageUrl } from '@/features/found-items/services/foundItemService';
import type { LostReportResponse, LostReportStatus } from '../types';

export interface LostReportCardProps {
  report: LostReportResponse;
  onView: (report: LostReportResponse) => void;
  onEdit?: (report: LostReportResponse) => void;
  onResolve?: (report: LostReportResponse) => void;
  onCancel?: (report: LostReportResponse) => void;
}

export const LostReportCard: React.FC<LostReportCardProps> = ({
  report,
  onView,
  onEdit,
  onResolve,
  onCancel,
}) => {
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

  const formattedDate = (() => {
    try {
      return new Date(report.lostAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return report.lostAt;
    }
  })();

  const thumbnail = report.images && report.images.length > 0 ? report.images[0] : null;
  const isEditable = report.status === 'ACTIVE';

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-all duration-200 hover:shadow-bento-hover hover:-translate-y-0.5">
      <div>
        {/* Header Badges & Date */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {renderStatusBadge(report.status)}
            <Badge variant="outline" className="text-slate-600 dark:text-slate-300 dark:border-slate-700">
              {report.category?.name || 'Item'}
            </Badge>
          </div>
          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">
            {formattedDate}
          </span>
        </div>

        {/* Title and Thumbnail */}
        <div className="flex gap-4">
          <div className="flex-1">
            <h3
              onClick={() => onView(report)}
              className="cursor-pointer text-base font-semibold text-slate-900 dark:text-slate-100 transition-colors group-hover:text-emerald-600 dark:group-hover:text-emerald-400 line-clamp-1"
            >
              {report.title}
            </h3>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
              {report.description}
            </p>
          </div>

          {thumbnail && (
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
              <img
                src={resolveImageUrl(thumbnail.publicUrl)}
                alt={report.title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
              {report.images.length > 1 && (
                <span className="absolute bottom-1 right-1 rounded-md bg-black/60 px-1 py-0.5 text-[9px] font-bold text-white">
                  +{report.images.length - 1}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Distinctive Features Highlight */}
        {report.distinctiveFeatures && (
          <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 p-2.5 text-xs text-amber-900 dark:text-amber-200 border border-amber-200/60 dark:border-amber-800/40">
            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="line-clamp-1 italic">
              Features: {report.distinctiveFeatures}
            </p>
          </div>
        )}

        {(report.matchCount ?? 0) > 0 && (
          <Link
            to={`${ROUTES.APP.MATCHES}?lostReportId=${report.id}`}
            className="mt-3 flex items-center justify-between rounded-xl bg-[var(--accent-orange)]/10 px-3.5 py-2.5 text-xs font-semibold text-[#B84A14] dark:text-[#F6A37A] border border-[var(--accent-orange)]/30 hover:bg-[var(--accent-orange)]/15 transition-colors"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-orange)]" />
              {report.matchCount} Potential {report.matchCount === 1 ? 'Match' : 'Matches'}
            </span>
            <span>Review &rarr;</span>
          </Link>
        )}

        {/* Meta Info (Bento style) */}
        <div className="mt-4 space-y-1.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">
              {report.location?.name}
              {report.specificLocation && ` (${report.specificLocation})`}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">
              Office: {report.designatedSecurityOffice?.name}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onView(report)}
          className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 p-0 h-auto"
        >
          <Eye className="mr-1 h-3.5 w-3.5" />
          View Details
        </Button>

        {isEditable && (
          <div className="flex items-center gap-1.5">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(report)}
                className="h-7 text-xs px-2"
                title="Edit Report"
              >
                <Edit3 className="h-3.5 w-3.5" />
              </Button>
            )}

            {onResolve && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onResolve(report)}
                className="h-7 text-xs px-2 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                title="Mark as Resolved"
              >
                <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                Resolve
              </Button>
            )}

            {onCancel && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onCancel(report)}
                className="h-7 text-xs px-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                title="Cancel Report"
              >
                <XCircle className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
