import React from 'react';
import { PackageSearch } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-[24px] border border-dashed border-[var(--border-subtle)] p-10 sm:p-14 text-center bg-[var(--bg-elevated)] transition-all',
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-secondary)] text-[var(--accent-orange)] border border-[var(--border-subtle)] mb-5">
        {icon || <PackageSearch className="h-6 w-6" />}
      </div>
      <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1.5 tracking-tight">{title}</h3>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6 leading-relaxed">{description}</p>
      {action && <div>{action}</div>}
    </div>
  );
};
