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
      'inline-flex items-center justify-center font-medium tracking-tight transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none rounded-full active:scale-[0.98]';

    const variants = {
      primary:
        'bg-[var(--accent-orange)] text-white hover:bg-[var(--accent-orange-hover)] focus-visible:ring-[var(--accent-orange)] shadow-subtle',
      brand:
        'bg-[var(--bg-dark)] text-[#FFFCF7] hover:bg-[var(--bg-dark-surface)] focus-visible:ring-[var(--bg-dark)] shadow-subtle dark:bg-[var(--accent-orange)] dark:hover:bg-[var(--accent-orange-hover)]',
      dark:
        'bg-[var(--bg-dark)] text-[#FFFCF7] hover:bg-[var(--bg-dark-surface)] focus-visible:ring-[var(--bg-dark)] shadow-subtle',
      secondary:
        'bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:opacity-90 border border-[var(--border-subtle)] focus-visible:ring-[var(--text-secondary)]',
      outline:
        'border border-[var(--border-subtle)] bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/70 focus-visible:ring-[var(--text-secondary)]',
      ghost:
        'bg-transparent text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]/60 focus-visible:ring-[var(--text-secondary)]',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus-visible:ring-rose-500 shadow-subtle',
    };

    const sizes = {
      sm: 'h-8 px-3.5 text-xs gap-1.5',
      md: 'h-10 px-5 text-sm gap-2',
      lg: 'h-12 px-7 text-sm font-semibold gap-2.5',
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
