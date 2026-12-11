import React from 'react';
import { MessageSquareQuote, ShieldCheck, AlertTriangle, ClipboardCheck } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface OfficerNoteCalloutProps {
  label: string;
  note: string;
  meta?: string | null;
  variant?: 'approval' | 'rejection' | 'handover' | 'collection';
  className?: string;
}

const VARIANT_STYLES = {
  approval: {
    container:
      'border-[var(--border-subtle)] border-l-emerald-600 dark:border-l-emerald-400 bg-[var(--bg-elevated)]',
    label: 'text-emerald-700 dark:text-emerald-300',
    icon: <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />,
  },
  rejection: {
    container:
      'border-[var(--border-subtle)] border-l-rose-600 dark:border-l-rose-400 bg-[var(--bg-elevated)]',
    label: 'text-rose-700 dark:text-rose-300',
    icon: <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />,
  },
  handover: {
    container:
      'border-[var(--border-subtle)] border-l-[var(--accent-orange)] bg-[var(--bg-elevated)]',
    label: 'text-[var(--accent-orange)]',
    icon: <MessageSquareQuote className="h-4 w-4 shrink-0 text-[var(--accent-orange)]" />,
  },
  collection: {
    container:
      'border-[var(--border-subtle)] border-l-[var(--accent-orange)] bg-[var(--bg-elevated)]',
    label: 'text-[var(--accent-orange)]',
    icon: <ClipboardCheck className="h-4 w-4 shrink-0 text-[var(--accent-orange)]" />,
  },
} as const;

export const OfficerNoteCallout: React.FC<OfficerNoteCalloutProps> = ({
  label,
  note,
  meta,
  variant = 'approval',
  className,
}) => {
  const styles = VARIANT_STYLES[variant];

  return (
    <div
      className={cn(
        'rounded-2xl border border-l-4 p-4 sm:p-5 shadow-xs',
        styles.container,
        className
      )}
    >
      <div className={cn('flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]', styles.label)}>
        {styles.icon}
        <span>{label}</span>
      </div>

      <p className="mt-2 text-base sm:text-lg font-semibold leading-snug tracking-tight text-[var(--text-primary)] whitespace-pre-line">
        "{note}"
      </p>

      {meta && (
        <p className="mt-2 text-xs font-medium text-[var(--text-secondary)]">
          {meta}
        </p>
      )}
    </div>
  );
};
