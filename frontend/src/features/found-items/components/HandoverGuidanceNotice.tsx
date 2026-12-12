import React from 'react';
import { Shield, Clock, Building2, MapPin, Phone, Mail, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { SecurityOfficeResponse } from '../types';

export interface HandoverGuidanceNoticeProps {
  office?: SecurityOfficeResponse | null;
  compact?: boolean;
  className?: string;
}

export const HandoverGuidanceNotice: React.FC<HandoverGuidanceNoticeProps> = ({
  office,
  compact = false,
  className = '',
}) => {
  if (compact) {
    return (
      <Card className={`rounded-2xl border-amber-200/80 dark:border-amber-800/60 bg-amber-50/60 dark:bg-amber-950/20 shadow-sm ${className}`}>
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start gap-3.5">
            <div className="rounded-2xl bg-amber-100 dark:bg-amber-950/80 p-2.5 text-amber-700 dark:text-amber-300 ring-4 ring-amber-100/50 dark:ring-amber-950/30 shrink-0">
              <Shield className="h-5 w-5" />
            </div>
            <div className="flex-1 text-sm text-amber-900 dark:text-amber-200">
              <p className="font-bold text-amber-950 dark:text-amber-100 tracking-tight">
                Physical Handover Required for Catalog Listing
              </p>
              <p className="mt-1 text-xs text-amber-800 dark:text-amber-300/90 leading-relaxed">
                Found reports start in <Badge variant="warning" size="sm">PENDING</Badge> status and are{' '}
                <strong>hidden from public search</strong>. Please hand over the item to an authorized officer
                at the {office?.name || 'Central Security Office'}{' '}
                {office?.campusLocation ? `(${office.campusLocation})` : ''} to verify and publish it.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`rounded-2xl border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-emerald-50/40 via-white to-campus-50/20 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900/90 shadow-bento ${className}`}>
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-campus-900 dark:bg-emerald-600 p-2.5 text-white shadow-sm">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Official Handover & Custody Policy
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                University of Moratuwa Lost & Found Security Protocol
              </p>
            </div>
          </div>
          <Badge variant="brand" size="sm" className="font-semibold">
            Strict Physical Verification
          </Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1 */}
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/80 text-xs font-bold text-amber-900 dark:text-amber-200">
                1
              </span>
              <span>Pending Handover</span>
            </div>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              When you submit a report, the item is registered in{' '}
              <strong className="text-slate-800">PENDING_HANDOVER</strong>. It is strictly private to you and{' '}
              <span className="font-medium text-rose-700">excluded from the public catalog</span>.
            </p>
          </div>

          {/* Step 2 */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-orange)] text-xs font-bold text-[#0A0D09]">
                2
              </span>
              <span>Physical Handover</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Bring the found item to the Central Security Office. An officer will inspect the item, check
              serial numbers or identifiers, and confirm physical custody.
            </p>
          </div>

          {/* Step 3 */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                3
              </span>
              <span>Published &amp; Points Awarded</span>
            </div>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Once verified by an officer, the item transitions to{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">AVAILABLE</strong> in the catalog, and your reputation points
              are awarded!
            </p>
          </div>
        </div>

        {/* Security Office Details Card */}
        {office && (
          <div className="mt-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              <Building2 className="h-4 w-4 text-[var(--accent-text)]" />
              <span>Custody Desk: {office.name}</span>
            </div>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--text-secondary)]">
              <div className="flex items-start gap-2 min-w-0">
                <MapPin className="h-4 w-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="font-medium text-[var(--text-primary)]">Campus Location:</span>
                  <p className="text-[var(--text-secondary)] break-words">{office.campusLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <Clock className="h-4 w-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="font-medium text-[var(--text-primary)]">Operating Hours:</span>
                  <p className="text-[var(--text-secondary)] break-words">{office.operatingHours || 'Mon - Fri 08:00 - 18:00'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2 min-w-0">
                <Phone className="h-4 w-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <span className="font-medium text-[var(--text-primary)]">Direct Contact:</span>
                  <p className="text-[var(--text-secondary)]">{office.contactPhone || 'Security Ext. 1999'}</p>
                  {office.contactEmail && (
                    <p className="text-[var(--text-secondary)] text-[11px] truncate flex items-center gap-1 mt-0.5">
                      <Mail className="h-3 w-3 shrink-0" />
                      <span className="truncate">{office.contactEmail}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 italic">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
          <span>
            Students cannot self-verify handovers. If you cannot deliver the item, you can cancel your pending
            report at any time.
          </span>
        </div>
      </CardContent>
    </Card>
  );
};
