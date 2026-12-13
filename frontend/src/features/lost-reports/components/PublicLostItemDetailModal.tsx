import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, PackagePlus, FileQuestion, Shield } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { resolveImageUrl } from '@/features/found-items/services/foundItemService';
import { ROUTES } from '@/routes/paths';
import type { PublicLostItemResponse } from '../types';

export interface PublicLostItemDetailModalProps {
  item: PublicLostItemResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onSimilarFound?: (item: PublicLostItemResponse) => void;
}

export const PublicLostItemDetailModal: React.FC<PublicLostItemDetailModalProps> = ({
  item,
  isOpen,
  onClose,
  onSimilarFound,
}) => {
  if (!item) return null;

  const formattedDate = (() => {
    try {
      return new Date(item.lostAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return item.lostAt;
    }
  })();

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Lost Item Details" size="lg">
      <div className="space-y-5">
        <Alert variant="info" title="Found Something Similar?">
          Reporter contact details are kept private for student safety. If you have found this item, report it as a Found Item and hand it over to the Central Security Office so the owner is automatically matched.
        </Alert>

        {item.imageUrls && item.imageUrls.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {item.imageUrls.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800"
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
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 py-8 text-slate-400">
            <FileQuestion className="h-8 w-8 mb-1.5 opacity-60" />
            <span className="text-xs">No public images attached to this report</span>
          </div>
        )}

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={item.status === 'ACTIVE' ? 'warning' : 'success'}>
              {item.status === 'ACTIVE'
                ? 'Active Search'
                : item.status === 'RESOLVED'
                  ? 'Resolved'
                  : item.status === 'RECOVERED'
                    ? 'Recovered'
                    : item.status}
            </Badge>
            <Badge variant="outline">{item.categoryName || 'General'}</Badge>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            {item.title}
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
            {item.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>General Location: <strong>{item.locationName || 'Campus'}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Lost Date: <strong>{formattedDate}</strong></span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Shield className="h-3.5 w-3.5 text-emerald-600" />
            Privacy protected &mdash; no personal contact info shared
          </span>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            {item.status === 'ACTIVE' && (
              onSimilarFound ? (
                <Button
                  variant="primary"
                  onClick={() => {
                    onClose();
                    onSimilarFound(item);
                  }}
                >
                  <PackagePlus className="mr-1.5 h-4 w-4" />
                  I Found Something Similar
                </Button>
              ) : (
                <Link to={`${ROUTES.APP.REPORT_FOUND}?lostReportId=${encodeURIComponent(item.id)}`} onClick={onClose}>
                  <Button variant="primary">
                    <PackagePlus className="mr-1.5 h-4 w-4" />
                    I Found Something Similar
                  </Button>
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
