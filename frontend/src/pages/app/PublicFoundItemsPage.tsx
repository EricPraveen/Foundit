import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  PackageSearch,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCategories } from '@/features/categories';
import {
  usePublicFoundItems,
  PublicFoundItemCard,
  PublicFoundItemDetailModal,
  type PublicFoundItemResponse,
} from '@/features/found-items';
import { foundItemService } from '@/features/found-items/services/foundItemService';
import { SubmitClaimModal, type ClaimResponse } from '@/features/claims';
import { useWorkflowMode } from '@/features/workflow';
import { ROUTES } from '@/routes/paths';

export const PublicFoundItemsPage: React.FC = () => {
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
  } = usePublicFoundItems();

  const { categories } = useCategories();
  const { isMode2 } = useWorkflowMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedItem, setSelectedItem] = useState<PublicFoundItemResponse | null>(null);
  const [claimTargetItem, setClaimTargetItem] = useState<PublicFoundItemResponse | null>(null);
  const [submittedClaim, setSubmittedClaim] = useState<ClaimResponse | null>(null);

  const deepLinkItemId = searchParams.get('itemId');

  useEffect(() => {
    if (!deepLinkItemId) return;
    const existing = items.find((i) => i.id === deepLinkItemId);
    if (existing) {
      setSelectedItem(existing);
      return;
    }
    let cancelled = false;
    foundItemService
      .getPublicFoundItemById(deepLinkItemId)
      .then((item) => {
        if (!cancelled) {
          setSelectedItem(item);
        }
      })
      .catch(() => {
        // Item may no longer be publicly visible; ignore silently
      });
    return () => {
      cancelled = true;
    };
  }, [deepLinkItemId, items]);

  const handleCloseDetailModal = () => {
    setSelectedItem(null);
    if (searchParams.has('itemId')) {
      const next = new URLSearchParams(searchParams);
      next.delete('itemId');
      setSearchParams(next, { replace: true });
    }
  };

  const handleClaimSuccess = (claim: ClaimResponse) => {
    setSubmittedClaim(claim);
    refetch();
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <Badge variant="brand" size="sm" dot>
              <ShieldCheck className="mr-1 h-3 w-3" />
              {isMode2 ? 'Campus Found Board' : 'Verified Custody Listings'}
            </Badge>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-medium">
              Privacy-Protected Discovery
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Browse Found Items
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {isMode2
              ? 'Explore all student-reported found items across campus—including items currently still with finders and items already handed over to the University Security Office.'
              : 'Explore items physically verified at the Central Security Office. Finder identities, confidential storage locations, and identifying clues stay protected.'}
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

      {submittedClaim && (
        <Alert
          variant="success"
          title="Ownership Claim Submitted"
          onClose={() => setSubmittedClaim(null)}
          className="mb-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>
                {isMode2 ? (
                  <>
                    Your claim for <strong>{submittedClaim.foundItemTitle}</strong> has been submitted.
                    {submittedClaim.foundItemHandoverStatus === 'WITH_FINDER'
                      ? ' The finder has been notified to hand the item over to the University Security Office.'
                      : ' Visit the University Security Office for offline ownership verification and confirm collection in My Claims.'}
                  </>
                ) : (
                  <>
                    Your claim for <strong>{submittedClaim.foundItemTitle}</strong> has been submitted for Security Officer verification.
                  </>
                )}
              </span>
            </span>
            <Link to={ROUTES.APP.CLAIMS}>
              <Button variant="outline" size="sm">
                View My Claims
              </Button>
            </Link>
          </div>
        </Alert>
      )}

      {/* Category Filter Pills */}
      <div className="mb-5 flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar" role="group" aria-label="Category filter pills">
        <button
          type="button"
          onClick={() => updateFilter('categoryId', '')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
            !filters.categoryId
              ? 'bg-[#090B09] text-[#F5F7F2] border-[#090B09] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] dark:border-[var(--accent-orange)] shadow-fern-sm'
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
                  ? 'bg-[var(--accent-orange)] text-[#0A0D09] border-[var(--accent-orange)] shadow-fern-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Search & Filter Surface */}
      <div className="mb-8 rounded-[22px] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-9">
            <Input
              type="search"
              placeholder="Search by item name, category, location, colour, or description..."
              value={filters.query || ''}
              onChange={(e) => updateFilter('query', e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
              aria-label="Search found items"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              aria-label="Filter by availability status"
              value={filters.status || ''}
              onChange={(e) =>
                updateFilter(
                  'status',
                  (e.target.value || undefined) as 'AVAILABLE' | 'CLAIM_PENDING' | 'CLAIMED' | 'RETURNED' | undefined
                )
              }
              className="h-[42px] py-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40"
            >
              <option value="">{isMode2 ? 'All Claim States' : 'All Eligible'}</option>
              <option value="AVAILABLE">{isMode2 ? 'Unclaimed (Available)' : 'Available to Claim'}</option>
              {isMode2 ? (
                <option value="CLAIMED">Claimed</option>
              ) : (
                <>
                  <option value="CLAIM_PENDING">Claim Pending Review</option>
                  <option value="RETURNED">Returned to Owner</option>
                </>
              )}
            </select>
          </div>
        </div>

        {isMode2 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[var(--text-secondary)] mr-1">
              Handover Status:
            </span>
            {[
              { label: 'All', value: undefined },
              { label: 'Still with Finder', value: 'WITH_FINDER' as const },
              { label: 'Handed Over to Security Office', value: 'SELF_CONFIRMED' as const },
            ].map((opt) => {
              const selected = filters.handoverStatus === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => updateFilter('handoverStatus', opt.value)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition-all border ${
                    selected
                      ? 'bg-[var(--accent-orange)] text-[#0A0D09] font-semibold border-[var(--accent-orange)] shadow-fern-sm'
                      : 'bg-[var(--bg-secondary)]/60 text-[var(--text-primary)] border-[var(--border-subtle)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-end">
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset Filters
          </Button>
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
        <Alert variant="danger" title="Unable to load verified found items">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs">{error}</p>
            <Button variant="outline" size="sm" onClick={refetch}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<PackageSearch className="h-8 w-8" />}
          title={isMode2 ? 'No found items match your filters' : 'No verified found items match your filters'}
          description={
            isMode2
              ? 'No reported found items match your current filters. Try clearing your filters or submit a Lost Item report.'
              : 'Items appear here only after Security Officers physically receive and verify them. Try broadening your search or submit a private Lost Report.'
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear All Filters
              </Button>
              <Link to={ROUTES.APP.REPORT_LOST}>
                <Button variant="primary" size="sm">
                  Report a Lost Item
                </Button>
              </Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>
              Showing <strong className="text-[var(--text-primary)]">{items.length}</strong> of{' '}
              <strong className="text-[var(--text-primary)]">{pageData?.totalElements ?? items.length}</strong>{' '}
              {isMode2 ? 'reported listings' : 'security-verified listings'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
            {items.map((item, idx) => {
              const isFeatured = idx === 0 && (pageData?.number ?? 0) === 0 && items.length > 1;
              return (
                <div
                  key={item.id}
                  className={isFeatured ? 'md:col-span-2 lg:col-span-8' : 'lg:col-span-4'}
                >
                  <PublicFoundItemCard
                    item={item}
                    featured={isFeatured}
                    onViewDetails={setSelectedItem}
                    onClaimItem={setClaimTargetItem}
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

      <PublicFoundItemDetailModal
        item={selectedItem}
        isOpen={Boolean(selectedItem)}
        onClose={handleCloseDetailModal}
        onClaimItem={setClaimTargetItem}
      />

      <SubmitClaimModal
        itemId={claimTargetItem?.id}
        itemTitle={claimTargetItem?.title || ''}
        itemWorkflowMode={claimTargetItem?.workflowMode}
        itemHandoverStatus={claimTargetItem?.handoverStatus}
        isOpen={Boolean(claimTargetItem)}
        onClose={() => setClaimTargetItem(null)}
        onSuccess={handleClaimSuccess}
      />
    </PageContainer>
  );
};

export default PublicFoundItemsPage;
