import React from 'react';
import { MapPin, Calendar, ArrowUpRight, FileQuestion, PackagePlus } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { resolveImageUrl } from '@/features/found-items/services/foundItemService';
import type { PublicLostItemResponse } from '../types';

export interface PublicLostItemCardProps {
  item: PublicLostItemResponse;
  onViewDetails: (item: PublicLostItemResponse) => void;
  onSimilarFound?: (item: PublicLostItemResponse) => void;
  featured?: boolean;
}

export const PublicLostItemCard: React.FC<PublicLostItemCardProps> = ({
  item,
  onViewDetails,
  onSimilarFound,
  featured = false,
}) => {
  const formattedDate = (() => {
    try {
      return new Date(item.lostAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return item.lostAt;
    }
  })();

  const renderStatusBadge = () => {
    switch (item.status) {
      case 'ACTIVE':
        return <Badge variant="brand" size="sm" dot>Active Search</Badge>;
      case 'RESOLVED':
        return <Badge variant="success" size="sm">Resolved</Badge>;
      case 'RECOVERED':
        return <Badge variant="info" size="sm">Recovered</Badge>;
      default:
        return <Badge variant="default" size="sm">{item.status}</Badge>;
    }
  };

  const firstImage = item.imageUrls && item.imageUrls.length > 0 ? item.imageUrls[0] : null;

  return (
    <article
      className={`group flex flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] transition-all duration-200 hover:shadow-bento-hover hover:-translate-y-0.5 ${
        featured ? 'md:grid md:grid-cols-12' : ''
      }`}
    >
      {/* Rounded Editorial Image / Placeholder Container */}
      <div
        onClick={() => onViewDetails(item)}
        className={`relative cursor-pointer overflow-hidden bg-[var(--bg-secondary)] ${
          featured ? 'aspect-[16/10] md:aspect-auto md:col-span-6 md:min-h-[280px]' : 'aspect-[16/10] w-full'
        }`}
      >
        {firstImage ? (
          <>
            <img
              src={resolveImageUrl(firstImage)}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#19242C]/80 via-[#19242C]/15 to-transparent" />
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-[var(--text-secondary)]">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] mb-2">
              <FileQuestion className="h-6 w-6 text-[var(--accent-orange)]" />
            </div>
            <span className="text-[11px] font-medium tracking-wide uppercase">
              No public photo
            </span>
          </div>
        )}

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
          {renderStatusBadge()}
        </div>

        <div className="absolute top-3.5 right-3.5">
          <span className="rounded-full bg-[#FFFCF7]/95 dark:bg-[#19242C]/90 px-3 py-1 text-[11px] font-semibold text-[#202830] dark:text-[#F7F2EA] backdrop-blur-sm border border-[var(--border-subtle)]">
            {item.categoryName || 'Item'}
          </span>
        </div>

        {firstImage && (
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-xs text-[#F7F2EA]">
            <span className="inline-flex items-center gap-1.5 font-medium drop-shadow-sm min-w-0 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#F07B3F]" />
              {item.locationName || 'Campus area'}
            </span>
            <span className="text-[11px] opacity-90">{formattedDate}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className={`flex flex-col justify-between p-5 sm:p-6 ${featured ? 'md:col-span-6' : 'flex-1'}`}>
        <div>
          {featured && (
            <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--accent-orange)] mb-2">
              Recently Reported Lost Item
            </span>
          )}

          <h3
            onClick={() => onViewDetails(item)}
            className={`cursor-pointer font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-orange)] transition-colors ${
              featured ? 'text-xl sm:text-2xl line-clamp-2' : 'text-lg line-clamp-1'
            }`}
          >
            {item.title}
          </h3>

          <p className={`mt-2 text-sm text-[var(--text-secondary)] leading-relaxed ${featured ? 'line-clamp-3' : 'line-clamp-2'}`}>
            {item.description}
          </p>

          {!firstImage && (
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
                {item.locationName || 'Campus area'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[var(--accent-orange)] shrink-0" />
                Lost {formattedDate}
              </span>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onViewDetails(item)}
            rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
          >
            View Details
          </Button>
          {onSimilarFound && item.status === 'ACTIVE' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onSimilarFound(item)}
              leftIcon={<PackagePlus className="h-3.5 w-3.5" />}
            >
              I Found Something Similar
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
