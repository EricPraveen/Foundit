import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  variant?: 'default' | 'bento' | 'glass' | 'dark' | 'linen';
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverable = false,
  variant = 'default',
  ...props
}) => (
  <div
    className={cn(
      'rounded-[20px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-subtle transition-all duration-200',
      variant === 'glass' && 'bg-[var(--bg-elevated)]/85 backdrop-blur-md',
      variant === 'bento' && 'shadow-bento hover:shadow-bento-hover',
      variant === 'linen' && 'bg-[var(--bg-secondary)] shadow-none',
      variant === 'dark' && 'bg-[var(--bg-dark)] text-[#F7F2EA] border-[#2D3944] shadow-bento',
      hoverable && 'hover:shadow-bento-hover hover:-translate-y-0.5',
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
