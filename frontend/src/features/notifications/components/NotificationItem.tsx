import React from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  CheckCircle2,
  Clock,
  FileText,
  CheckCircle,
  XCircle,
  ShieldCheck,
  Award,
  Sparkles,
  AlertTriangle,
  Check,
  ArrowRight,
} from 'lucide-react';
import { formatDate } from '@/lib/utils/formatters';
import { getNotificationTargetUrl } from '../utils/notificationNavigation';
import { useAuth } from '@/features/auth';
import type { NotificationResponse, NotificationType } from '../types';

interface NotificationItemProps {
  notification: NotificationResponse;
  onMarkAsRead?: (id: string) => Promise<unknown> | void;
  compact?: boolean;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onMarkAsRead,
  compact = false,
}) => {
  const { user } = useAuth();
  const targetUrl = getNotificationTargetUrl(notification, user?.role);

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'FOUND_ITEM_REPORTED':
        return <Package className="h-4 w-4 text-amber-600" />;
      case 'FOUND_ITEM_HANDOVER_CONFIRMED':
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case 'HANDOVER_REMINDER':
        return <Clock className="h-4 w-4 text-amber-600" />;
      case 'CLAIM_SUBMITTED':
        return <FileText className="h-4 w-4 text-sky-600" />;
      case 'CLAIM_APPROVED':
        return <CheckCircle className="h-4 w-4 text-emerald-600" />;
      case 'CLAIM_REJECTED':
        return <XCircle className="h-4 w-4 text-rose-600" />;
      case 'COLLECTION_CONFIRMED':
        return <ShieldCheck className="h-4 w-4 text-teal-600" />;
      case 'REPUTATION_AWARDED':
        return <Award className="h-4 w-4 text-indigo-600" />;
      case 'LOST_REPORT_RECOVERED':
        return <Sparkles className="h-4 w-4 text-emerald-600" />;
      case 'UNCLAIMED_ESCALATION':
        return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default:
        return <Package className="h-4 w-4 text-slate-600" />;
    }
  };

  const getIconContainerBg = (type: NotificationType) => {
    switch (type) {
      case 'FOUND_ITEM_REPORTED':
      case 'HANDOVER_REMINDER':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/40';
      case 'FOUND_ITEM_HANDOVER_CONFIRMED':
      case 'CLAIM_APPROVED':
      case 'LOST_REPORT_RECOVERED':
        return 'bg-fern-100 text-fern-700 dark:bg-fern-950/40 dark:text-fern-400 border border-fern-200/60 dark:border-fern-800/40';
      case 'CLAIM_SUBMITTED':
        return 'bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400 border border-sky-200/60 dark:border-sky-800/40';
      case 'CLAIM_REJECTED':
        return 'bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-200/60 dark:border-rose-800/40';
      case 'COLLECTION_CONFIRMED':
        return 'bg-teal-100 text-teal-700 dark:bg-teal-950/40 dark:text-teal-400 border border-teal-200/60 dark:border-teal-800/40';
      case 'REPUTATION_AWARDED':
        return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/40';
      case 'UNCLAIMED_ESCALATION':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400 border border-orange-200/60 dark:border-orange-800/40';
      default:
        return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
    }
  };

  return (
    <article
      className={`relative rounded-xl border transition-all duration-150 ${
        notification.isRead
          ? 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
          : 'bg-fern-50/30 dark:bg-fern-950/20 border-fern-200/70 dark:border-fern-800/50 hover:border-fern-300 dark:hover:border-fern-700/70 shadow-sm'
      } ${compact ? 'p-3' : 'p-4 sm:p-5'}`}
      aria-label={`${notification.title} - ${notification.isRead ? 'Read' : 'Unread'}`}
    >
      <div className="flex items-start gap-3 sm:gap-3.5">
        {/* Type Icon */}
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${getIconContainerBg(
            notification.notificationType
          )}`}
          aria-hidden="true"
        >
          {getNotificationIcon(notification.notificationType)}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4
              className={`text-sm tracking-tight truncate ${
                notification.isRead
                  ? 'font-medium text-slate-900 dark:text-slate-100'
                  : 'font-semibold text-slate-950 dark:text-white'
              }`}
            >
              {notification.title}
            </h4>

            {/* Read status indicator */}
            {!notification.isRead && (
              <span className="flex h-2 w-2 shrink-0 rounded-full bg-fern-600 dark:bg-fern-400 shadow-2xs" title="Unread">
                <span className="sr-only">Unread notification</span>
              </span>
            )}
          </div>

          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {notification.message}
          </p>

          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              {formatDate(notification.createdAt)}
            </span>

            <div className="flex items-center gap-2">
              {/* Target Entity Navigation */}
              {targetUrl && (
                <Link
                  to={targetUrl}
                  className="inline-flex items-center gap-1 text-xs font-medium text-fern-700 dark:text-fern-400 hover:text-fern-900 dark:hover:text-fern-300 transition-colors"
                >
                  View Details
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}

              {/* Mark as read button */}
              {!notification.isRead && onMarkAsRead && (
                <button
                  type="button"
                  onClick={() => onMarkAsRead(notification.id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200 transition-colors focus:outline-none focus:ring-1 focus:ring-fern-600"
                  aria-label={`Mark "${notification.title}" as read`}
                  title="Mark as read"
                >
                  <Check className="h-3 w-3" />
                  <span>Mark read</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
};
