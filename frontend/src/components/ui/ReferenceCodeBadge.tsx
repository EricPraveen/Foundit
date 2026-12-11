import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatReferenceCode, type ReferenceEntityType } from '@/lib/utils/referenceCode';

export interface ReferenceCodeBadgeProps {
  type: ReferenceEntityType;
  id?: string | null;
  label?: string;
  variant?: 'pill' | 'inline';
  className?: string;
}

export const ReferenceCodeBadge: React.FC<ReferenceCodeBadgeProps> = ({
  type,
  id,
  label,
  variant = 'pill',
  className,
}) => {
  const [copied, setCopied] = useState(false);

  const code = formatReferenceCode(type, id);
  if (!code) return null;

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  if (variant === 'inline') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]',
          className
        )}
      >
        {label && <span>{label}:</span>}
        <code
          title={`Reference ${code} (Full ID: ${id})`}
          className="font-mono font-semibold tracking-wide text-[var(--text-primary)]"
        >
          {code}
        </code>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? `Copied ${code}` : `Copy reference ${code}`}
          title={copied ? `Copied ${code}` : `Copy ${code}`}
          className="inline-flex h-5 w-5 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          {copied ? (
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
        </button>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 px-2.5 py-1 text-xs text-[var(--text-secondary)]',
        className
      )}
    >
      {label && <span className="font-medium">{label}:</span>}
      <code
        title={`Reference ${code} (Full ID: ${id})`}
        className="font-mono font-semibold tracking-wider text-[var(--text-primary)]"
      >
        {code}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? `Copied ${code}` : `Copy reference ${code}`}
        title={copied ? `Copied ${code}` : `Copy ${code}`}
        className="ml-0.5 inline-flex items-center gap-1 rounded px-1 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-primary)] transition-colors"
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
          </>
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </button>
    </span>
  );
};
