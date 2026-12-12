import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, Lock, Search } from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { Alert } from '@/components/ui/Alert';
import { ROUTES } from '@/routes/paths';
import { Modal } from '@/components/ui/Modal';
import {
  useMyClaims,
  claimService,
  ClaimCard,
  ClaimDetailModal,
  CancelClaimModal,
  SubmitClaimModal,
  type ClaimSummaryResponse,
  type ClaimResponse,
  type ClaimStatusFilter,
} from '@/features/claims';

export const ClaimsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    filteredClaims,
    statusFilter,
    setStatusFilter,
    statusCounts,
    isLoading,
    error,
    refetch,
    page,
    totalPages,
    setPage,
  } = useMyClaims();

  // Modals
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [claimToCancel, setClaimToCancel] = useState<ClaimSummaryResponse | ClaimResponse | null>(null);
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [collectionTarget, setCollectionTarget] = useState<ClaimSummaryResponse | ClaimResponse | null>(null);
  const [isConfirmingCollection, setIsConfirmingCollection] = useState(false);
  const [collectionMessage, setCollectionMessage] = useState<string | null>(null);
  const [collectionError, setCollectionError] = useState<string | null>(null);

  // Resubmission modal state
  const [resubmitTarget, setResubmitTarget] = useState<{
    itemId: string;
    itemTitle: string;
  } | null>(null);
  const [isResubmitOpen, setIsResubmitOpen] = useState(false);

  const filterTabs: { label: string; value: ClaimStatusFilter; count: number }[] = [
    { label: 'All Claims', value: 'ALL', count: statusCounts.ALL },
    { label: 'Under Review / Submitted', value: 'PENDING', count: statusCounts.PENDING },
    { label: 'Approved', value: 'APPROVED', count: statusCounts.APPROVED },
    { label: 'Rejected', value: 'REJECTED', count: statusCounts.REJECTED },
    ...(statusCounts.NOT_FULFILLED > 0
      ? [{ label: 'Not Fulfilled', value: 'NOT_FULFILLED' as ClaimStatusFilter, count: statusCounts.NOT_FULFILLED }]
      : []),
    { label: 'Collected', value: 'COMPLETED', count: statusCounts.COMPLETED },
    { label: 'Cancelled', value: 'CANCELLED', count: statusCounts.CANCELLED },
  ];

  const handleView = (claim: ClaimSummaryResponse) => {
    setSelectedClaimId(claim.id);
    setIsDetailOpen(true);
  };

  const handleCancel = (claim: ClaimSummaryResponse | ClaimResponse) => {
    setClaimToCancel(claim);
    setIsCancelOpen(true);
  };

  const handleResubmit = (claim: ClaimSummaryResponse | ClaimResponse) => {
    setResubmitTarget({
      itemId: claim.foundItemId,
      itemTitle: claim.foundItemTitle,
    });
    setIsResubmitOpen(true);
  };

  const handleConfirmCollection = async () => {
    if (!collectionTarget) return;
    setIsConfirmingCollection(true);
    setCollectionError(null);
    try {
      const res = await claimService.confirmStudentCollection(collectionTarget.id);
      setCollectionMessage(
        `Collection confirmed for "${collectionTarget.foundItemTitle}". ${
          res.pointsAwarded > 0
            ? `${res.pointsAwarded} reserved reputation points have been credited to the finder.`
            : ''
        }`
      );
      setCollectionTarget(null);
      await refetch();
    } catch (err) {
      setCollectionError(err instanceof Error ? err.message : 'Failed to confirm collection.');
    } finally {
      setIsConfirmingCollection(false);
    }
  };

  return (
    <PageContainer>
      {collectionMessage && (
        <Alert
          variant="success"
          title="Collection Confirmed"
          onClose={() => setCollectionMessage(null)}
          className="mb-6"
        >
          {collectionMessage}
        </Alert>
      )}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)]">
              <Lock className="h-3 w-3 text-[var(--accent-orange)]" />
              Private Evidence
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            My Ownership Claims
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Track ownership claims, verify review decisions by Security Officers, and coordinate physical collection.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={() => navigate(ROUTES.APP.MATCHES)}
          className="shrink-0 self-start md:self-auto"
        >
          <Search className="mr-1.5 h-4 w-4" />
          View Potential Matches
        </Button>
      </div>

      {/* Filter Pills Navigation */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
        {filterTabs.map((tab) => {
          const isActive = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all border ${
                isActive
                  ? 'bg-[#090B09] text-[#F5F7F2] border-[#090B09] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] dark:border-[var(--accent-orange)] shadow-fern-sm'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  isActive
                    ? 'bg-white/20 text-[#F5F7F2] dark:bg-[#0A0D09]/15 dark:text-[#0A0D09]'
                    : 'bg-[var(--bg-secondary)] text-[var(--text-primary)]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <LoadingIndicator size="md" message="Loading your claims..." />
        </div>
      ) : error ? (
        <Alert variant="danger">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs">{error || 'Failed to load claims.'}</p>
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : filteredClaims.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-10 w-10 text-slate-400" />}
          title={statusFilter === 'ALL' ? 'No claims submitted yet' : `No ${statusFilter.toLowerCase()} claims found`}
          description={
            statusFilter === 'ALL'
              ? 'When your Lost Report matches an item in Security Custody, you can submit ownership evidence from Potential Matches.'
              : `You have no claims with "${statusFilter}" status.`
          }
          action={
            statusFilter === 'ALL' ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(ROUTES.APP.MATCHES)}
              >
                <Search className="mr-1.5 h-4 w-4" />
                Check Potential Matches
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredClaims.map((claim: ClaimSummaryResponse) => (
              <ClaimCard
                key={claim.id}
                claim={claim}
                onView={handleView}
                onCancel={handleCancel}
                onResubmit={handleResubmit}
                onConfirmCollection={(c) => {
                  setCollectionError(null);
                  setCollectionTarget(c);
                }}
              />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 pt-4 text-xs text-slate-600 dark:text-slate-400">
              <span>
                Page {page + 1} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {selectedClaimId && (
        <ClaimDetailModal
          claimId={selectedClaimId}
          isOpen={isDetailOpen}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedClaimId(null);
          }}
          onCancelClaim={(claim) => {
            setIsDetailOpen(false);
            setSelectedClaimId(null);
            handleCancel(claim);
          }}
        />
      )}

      {claimToCancel && (
        <CancelClaimModal
          claim={claimToCancel}
          isOpen={isCancelOpen}
          onClose={() => {
            setIsCancelOpen(false);
            setClaimToCancel(null);
          }}
          onSuccess={() => refetch()}
        />
      )}

      {resubmitTarget && (
        <SubmitClaimModal
          itemId={resubmitTarget.itemId}
          itemTitle={resubmitTarget.itemTitle}
          isOpen={isResubmitOpen}
          onClose={() => {
            setIsResubmitOpen(false);
            setResubmitTarget(null);
          }}
          onSuccess={() => refetch()}
        />
      )}

      <Modal
        isOpen={Boolean(collectionTarget)}
        onClose={() => !isConfirmingCollection && setCollectionTarget(null)}
        title="Confirm Physical Collection"
        description="Confirm only after you have physically collected the item from the University Security Office."
        size="md"
      >
        <div className="space-y-4">
          {collectionError && <Alert variant="danger">{collectionError}</Alert>}
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Confirming physical collection for <strong className="text-[var(--text-primary)]">{collectionTarget?.foundItemTitle}</strong> will mark your claim as <strong>Completed</strong>, close competing claims as <strong>Not Fulfilled</strong>, hide the public listing, and release any reserved finder points.
          </p>
          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="outline" size="sm" onClick={() => setCollectionTarget(null)} disabled={isConfirmingCollection}>
              Not Yet
            </Button>
            <Button variant="primary" size="sm" onClick={handleConfirmCollection} isLoading={isConfirmingCollection}>
              I Have Collected My Item
            </Button>
          </div>
        </div>
      </Modal>
    </PageContainer>
  );
};

export default ClaimsPage;
