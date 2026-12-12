import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  PackageCheck,
  History,
  RefreshCw,
  UserCheck,
  User,
  ExternalLink,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  useReturnedItems,
  CollectionDetailsModal,
  HandoverHistoryModal,
  type FoundItemResponse,
} from '@/features/officer';

export const OfficerReturnedItemsPage: React.FC = () => {
  const {
    items,
    pageData,
    isLoading,
    error,
    page,
    totalPages,
    setPage,
    refetch,
  } = useReturnedItems();

  const [selectedForReceipt, setSelectedForReceipt] = useState<FoundItemResponse | null>(null);
  const [selectedForHistory, setSelectedForHistory] = useState<FoundItemResponse | null>(null);

  return (
    <PageContainer>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Returned Items & Collection History
            </h1>
            <Badge variant="success">Completed Lifecycle</Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Historical log of items physically handed over to verified claimants with recorded collection receipts and reputation awards.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" title="Error Loading Returned Items" className="mb-6">
          {error}
        </Alert>
      )}

      {/* List */}
      {isLoading && items.length === 0 ? (
        <div className="py-16 flex justify-center">
          <LoadingIndicator size="lg" message="Loading returned items history..." />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Archive className="h-8 w-8 text-[var(--text-secondary)]" />}
          title="No Returned Items Yet"
          description="Items whose physical collection has been confirmed by officers will appear in this historical register."
        />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-sm overflow-hidden">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-semibold text-[var(--text-primary)] text-base">
                      {item.title}
                    </span>
                    <Badge variant="success">
                      {item.availabilityStatus === 'COMPLETED' ? 'COMPLETED' : 'RETURNED'}
                    </Badge>
                    {item.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION' && (
                      <Badge variant="info" size="sm">Student-Confirmed</Badge>
                    )}
                    <Badge variant="outline">{item.categoryName}</Badge>
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[var(--text-secondary)]">
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Location: </span>
                      <span>{item.locationName}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Found Date: </span>
                      <span>{new Date(item.foundAt).toLocaleDateString()}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Returned Date: </span>
                      <span>{new Date(item.collectedAt || item.updatedAt).toLocaleString()}</span>
                    </div>
                    {item.receivingOfficerName && (
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">Receiving Officer: </span>
                        <span>{item.receivingOfficerName}</span>
                      </div>
                    )}
                  </div>

                  {/* Structured Finder & Claimant Details */}
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-3 text-xs space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <User className="h-3.5 w-3.5 text-[var(--accent-text)] shrink-0" />
                        <span>Found &amp; Reported By (Finder)</span>
                      </div>
                      <div className="text-[var(--text-primary)] font-medium break-words">
                        {item.finderName || 'Not recorded'}
                      </div>
                      {item.finderEmail && (
                        <div className="text-[var(--text-secondary)] break-all">
                          {item.finderEmail}
                        </div>
                      )}
                      {item.finderIndexNumber && (
                        <div className="text-[var(--text-secondary)]">
                          Index No: <span className="font-mono text-[var(--text-primary)]">{item.finderIndexNumber}</span>
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/50 p-3 text-xs space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>Claimed &amp; Collected By (Owner)</span>
                      </div>
                      {item.claimantName ? (
                        <>
                          <div className="text-[var(--text-primary)] font-medium break-words">
                            {item.claimantName}
                          </div>
                          {item.claimantEmail && (
                            <div className="text-[var(--text-secondary)] break-all">
                              {item.claimantEmail}
                            </div>
                          )}
                          {item.claimantIndexNumber && (
                            <div className="text-[var(--text-secondary)]">
                              Index No: <span className="font-mono text-[var(--text-primary)]">{item.claimantIndexNumber}</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-[var(--text-secondary)] italic">
                          No completed claim record linked
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {item.completedClaimId && (
                    <Link to={`/officer/claims/${item.completedClaimId}`}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                      >
                        View Claim
                      </Button>
                    </Link>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedForHistory(item)}
                    leftIcon={<History className="h-3.5 w-3.5" />}
                  >
                    Custody Log
                  </Button>

                  {item.workflowMode !== 'STUDENT_REPORTED_SECURITY_COLLECTION' && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => setSelectedForReceipt(item)}
                      leftIcon={<PackageCheck className="h-4 w-4" />}
                    >
                      Collection Receipt
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pageData && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
              <span className="text-xs text-[var(--text-secondary)]">
                Page {page + 1} of {totalPages} ({pageData.totalElements} total returned items)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setPage(page + 1)}
                  disabled={page + 1 >= totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Collection Receipt Modal */}
      <CollectionDetailsModal
        isOpen={Boolean(selectedForReceipt)}
        onClose={() => setSelectedForReceipt(null)}
        foundItemId={selectedForReceipt?.id}
        title={selectedForReceipt ? `Collection Receipt: ${selectedForReceipt.title}` : undefined}
      />

      {/* Handover History Modal */}
      <HandoverHistoryModal
        isOpen={Boolean(selectedForHistory)}
        onClose={() => setSelectedForHistory(null)}
        itemId={selectedForHistory?.id || null}
        itemTitle={selectedForHistory?.title}
      />
    </PageContainer>
  );
};

export default OfficerReturnedItemsPage;
