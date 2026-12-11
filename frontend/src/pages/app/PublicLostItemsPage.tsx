import React, { useState } from 'react';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  FileQuestion,
  Shield,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCategories } from '@/features/categories';
import { useLocations } from '@/features/locations';
import {
  usePublicLostItems,
  PublicLostItemCard,
  PublicLostItemDetailModal,
  type PublicLostItemResponse,
  type LostReportStatus,
} from '@/features/lost-reports';
import { LinkFoundItemModal } from '@/features/matches';

export const PublicLostItemsPage: React.FC = () => {
  const {
    items,
    pageData,
    filters,
    isLoading,
    error,
    updateFilter,
    resetFilters,
    setPage,
    refetch,
  } = usePublicLostItems();

  const { categories } = useCategories();
  const { locations } = useLocations();
  const [selectedItem, setSelectedItem] = useState<PublicLostItemResponse | null>(null);
  const [linkTargetItem, setLinkTargetItem] = useState<PublicLostItemResponse | null>(null);

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <Badge variant="brand" size="sm" dot>
              <Shield className="mr-1 h-3 w-3" />
              Anonymized Board
            </Badge>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-medium">
              Campus Community Discovery
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Browse Lost Items
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Explore anonymized lost reports across campus buildings. Personal identities, index numbers, and private security details are never exposed.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={refetch}
          disabled={isLoading}
          className="self-start md:self-auto"
        >
          <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Category Filter Pills (Reference Editorial Style) */}
      <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar" role="group" aria-label="Category filter pills">
        <button
          type="button"
          onClick={() => updateFilter('categoryId', '')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
            !filters.categoryId
              ? 'bg-[var(--bg-dark)] text-[#FFFCF7] border-[var(--bg-dark)] dark:bg-[var(--accent-orange)] dark:border-[var(--accent-orange)]'
              : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const active = filters.categoryId === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateFilter('categoryId', active ? '' : cat.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
                active
                  ? 'bg-[var(--accent-orange)] text-white border-[var(--accent-orange)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Surface */}
      <div className="mb-8 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-5">
            <Input
              type="search"
              placeholder="Search by item name or description keywords..."
              value={filters.query || ''}
              onChange={(e) => updateFilter('query', e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label="Search lost items"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by category"
              value={filters.categoryId || ''}
              onChange={(e) => updateFilter('categoryId', e.target.value)}
              className="h-[42px] py-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by location"
              value={filters.locationId || ''}
              onChange={(e) => updateFilter('locationId', e.target.value)}
              className="h-[42px] py-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40"
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              aria-label="Filter by report status"
              value={filters.status || ''}
              onChange={(e) =>
                updateFilter(
                  'status',
                  (e.target.value || undefined) as LostReportStatus | undefined
                )
              }
              className="h-[42px] py-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40"
            >
              <option value="">Active &amp; Resolved</option>
              <option value="ACTIVE">Active Search</option>
              <option value="RESOLVED">Resolved</option>
              <option value="RECOVERED">Recovered</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end pt-1">
          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[var(--text-secondary)] mb-1">
              Lost From Date
            </label>
            <Input
              type="date"
              value={filters.fromDate || ''}
              onChange={(e) => updateFilter('fromDate', e.target.value)}
              aria-label="Lost from date"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-wider font-semibold text-[var(--text-secondary)] mb-1">
              Lost To Date
            </label>
            <Input
              type="date"
              value={filters.toDate || ''}
              onChange={(e) => updateFilter('toDate', e.target.value)}
              aria-label="Lost to date"
            />
          </div>

          <div className="flex justify-start sm:justify-end">
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Results Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-5 space-y-3"
            >
              <Skeleton className="h-44 w-full rounded-2xl" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="danger" title="Unable to load lost items">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs">{error}</p>
            <Button variant="outline" size="sm" onClick={refetch}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FileQuestion className="h-8 w-8" />}
          title="No lost items match your filters"
          description="Try broadening your search keywords, date range, or location filter."
          action={
            <Button variant="outline" size="sm" onClick={resetFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>
              Showing <strong className="text-[var(--text-primary)]">{items.length}</strong> of{' '}
              <strong className="text-[var(--text-primary)]">{pageData?.totalElements ?? items.length}</strong> anonymized reports
            </span>
          </div>

          {/* Asymmetrical Editorial Card Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {items.map((item, idx) => {
              const isFeatured = idx === 0 && (pageData?.number ?? 0) === 0 && items.length > 1;
              return (
                <div
                  key={item.id}
                  className={
                    isFeatured
                      ? 'md:col-span-2 lg:col-span-8'
                      : idx === 1 && (pageData?.number ?? 0) === 0 && items.length > 1
                        ? 'lg:col-span-4'
                        : 'lg:col-span-4'
                  }
                >
                  <PublicLostItemCard
                    item={item}
                    featured={isFeatured}
                    onViewDetails={setSelectedItem}
                    onSimilarFound={setLinkTargetItem}
                  />
                </div>
              );
            })}
          </div>

          {pageData && pageData.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-4">
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.first}
                onClick={() => setPage(pageData.number - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Page <strong className="text-[var(--text-primary)]">{pageData.number + 1}</strong> of{' '}
                {pageData.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pageData.last}
                onClick={() => setPage(pageData.number + 1)}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      <PublicLostItemDetailModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        onSimilarFound={setLinkTargetItem}
      />

      <LinkFoundItemModal
        lostItem={linkTargetItem}
        isOpen={Boolean(linkTargetItem)}
        onClose={() => setLinkTargetItem(null)}
      />
    </PageContainer>
  );
};

export default PublicLostItemsPage;
