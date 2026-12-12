import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  variant?: 'default' | 'bento' | 'glass' | 'dark' | 'linen' | 'frost';
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverable = false,
  variant = 'default',
  ...props
}) => (
  <div
    className={cn(
      'rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-subtle transition-all duration-200',
      variant === 'glass' && 'obsidian-glass-card backdrop-blur-md',
      variant === 'bento' && 'shadow-bento hover:shadow-bento-hover',
      variant === 'linen' && 'bg-[var(--bg-secondary)] shadow-none',
      variant === 'dark' && 'bg-[var(--bg-dark-surface)] text-[#F5F7F2] border-white/10 shadow-bento',
      variant === 'frost' && 'bg-[#E6EAE4] text-[#0B0E0A] border-black/10 shadow-bento',
      hoverable && 'hover:shadow-bento-hover hover:-translate-y-0.5 hover:border-[var(--accent-orange)]/35',
      className
    )}
    {...props}
  />
);

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('flex flex-col space-y-1.5 p-6', className)} {...props} />;

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  ...props
}) => (
  <h3
    className={cn('text-lg font-semibold leading-snug tracking-tight text-[var(--text-primary)]', className)}
    {...props}
  />
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className,
  ...props
}) => <p className={cn('text-sm text-[var(--text-secondary)] leading-relaxed', className)} {...props} />;

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('p-6 pt-0', className)} {...props} />;

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => <div className={cn('flex items-center p-6 pt-0', className)} {...props} />;
