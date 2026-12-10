import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'default' | 'lg' | 'full';
}

export const PageContainer: React.FC<PageContainerProps> = ({
  className,
  size = 'default',
  children,
  ...props
}) => {
  const sizeClasses = {
    sm: 'max-w-3xl',
    default: 'max-w-editorial',
    lg: 'max-w-editorial',
    full: 'max-w-full',
  };

  return (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-10',
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
