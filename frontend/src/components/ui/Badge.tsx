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
    brand: 'bg-[#E96B2C]/12 text-[#B84A14] border-[#E96B2C]/30 dark:bg-[#E96B2C]/20 dark:text-[#F6A37A] dark:border-[#E96B2C]/40',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
    danger: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    info: 'bg-slate-100 text-[#19242C] border-slate-300 dark:bg-[#202B33] dark:text-[#F7F2EA] dark:border-[#2D3944]',
    outline: 'bg-transparent text-[var(--text-secondary)] border-[var(--border-subtle)]',
  };

  const dotColors = {
    default: 'bg-[#77736D]',
    brand: 'bg-[#E96B2C]',
    success: 'bg-emerald-600',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-[#19242C] dark:bg-[#F7F2EA]',
    outline: 'bg-[#77736D]',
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
