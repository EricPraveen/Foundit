import React, { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'dark' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'brand';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex max-w-full items-center justify-center font-semibold tracking-tight transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none rounded-lg active:scale-[0.98]';

    const variants = {
      primary:
        'bg-[var(--accent-orange)] text-[#0A0D09] hover:bg-[var(--accent-orange-hover)] focus-visible:ring-[var(--accent-orange)] shadow-fern-sm',
      brand:
        'bg-[var(--accent-orange)] text-[#0A0D09] hover:bg-[var(--accent-orange-hover)] focus-visible:ring-[var(--accent-orange)] shadow-fern-sm',
      dark:
        'bg-[#171B15] text-[#F5F7F2] border border-white/15 hover:bg-[#21261E] focus-visible:ring-[var(--accent-orange)] shadow-subtle',
      secondary:
        'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:opacity-90 border border-[var(--border-subtle)] focus-visible:ring-[var(--text-secondary)]',
      outline:
        'border border-[var(--border-subtle)] bg-white/[0.03] text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/80 hover:border-[var(--text-secondary)]/40 focus-visible:ring-[var(--text-secondary)]',
      ghost:
        'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/70 focus-visible:ring-[var(--text-secondary)]',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus-visible:ring-rose-500 shadow-subtle',
    };

    const sizes = {
      sm: 'h-8 px-3.5 text-xs gap-1.5',
      md: 'h-10 px-5 text-sm gap-2',
      lg: 'h-11 px-6 text-sm font-semibold gap-2.5',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin text-current" />
        ) : (
          leftIcon
        )}
        {children}
        {!isLoading && rightIcon}
      </button>
    );
  }
);

Button.displayName = 'Button';
