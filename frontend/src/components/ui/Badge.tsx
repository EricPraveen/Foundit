import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline' | 'brand';
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  ...props
}) => {
  const variants = {
    default: 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border-subtle)]',
    brand: 'bg-[#D4E759]/18 text-[#4A5B0B] border-[#D4E759]/45 dark:bg-[#D4E759]/15 dark:text-[#D4E759] dark:border-[#D4E759]/35',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    danger: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70',
    info: 'bg-slate-100 text-[#0F140D] border-slate-300 dark:bg-[#1B2019] dark:text-[#F5F7F2] dark:border-white/15',
    outline: 'bg-transparent text-[var(--text-secondary)] border-[var(--border-subtle)]',
  };

  const dotColors = {
    default: 'bg-[#6E766B]',
    brand: 'bg-[#4A5B0B] dark:bg-[#D4E759]',
    success: 'bg-emerald-600',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-[#090B09] dark:bg-[#F5F7F2]',
    outline: 'bg-[#6E766B]',
  };

  const sizes = {
    sm: 'text-[11px] px-2.5 py-0.5 gap-1.5',
    md: 'text-xs px-3 py-1 gap-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border transition-colors whitespace-nowrap',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotColors[variant])} />}
      {children}
    </span>
  );
};
