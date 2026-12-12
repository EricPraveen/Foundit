import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Eye,
  Lock,
  RefreshCw,
  PackageCheck,
  Search,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingIndicator } from '@/components/ui/LoadingIndicator';
import { EmptyState } from '@/components/ui/EmptyState';
import { ReferenceCodeBadge } from '@/components/ui/ReferenceCodeBadge';
import {
  useOfficerClaims,
  ApproveClaimModal,
  RejectClaimModal,
  type ClaimResponse,
  type ClaimStatus,
} from '@/features/officer';

export const OfficerClaimsPage: React.FC = () => {
  const {
    claims,
    pageData,
    isLoading,
    error,
    statusFilter,
    setStatusFilter,
    query,
    setQuery,
    page,
    totalPages,
    setPage,
    approveClaim,
    rejectClaim,
    refetch,
  } = useOfficerClaims();

  const [selectedForApprove, setSelectedForApprove] = useState<ClaimResponse | null>(null);
  const [selectedForReject, setSelectedForReject] = useState<ClaimResponse | null>(null);
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState(query);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(searchInput);
  };

  const getStatusBadge = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="warning">UNDER REVIEW</Badge>;
      case 'APPROVED':
        return <Badge variant="info">APPROVED (Awaiting Collection)</Badge>;
      case 'COMPLETED':
        return <Badge variant="success">COMPLETED (Collected)</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">REJECTED</Badge>;
      case 'CANCELLED':
        return <Badge variant="outline">CANCELLED</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="warning">Sensitive Evidence</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Ownership Claims Review Desk
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Examine Student IDs and ownership proof submitted by claimants; make binding ownership decisions.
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
            Refresh Queue
          </Button>
        </div>
      </div>

      {/* Privacy Notice */}
      <Alert variant="warning" title="Sensitive Evidence Authorization" className="mb-6">
        <div className="flex items-start gap-2">
          <Lock className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            Claim review involves confidential university records (University Student ID cards and Index Numbers). Access is restricted exclusively to authorized Security Officers. Never store or disclose this evidence.
          </span>
        </div>
      </Alert>

      {actionSuccessMessage && (
        <Alert
          variant="success"
          title="Decision Recorded"
          className="mb-6"
          onClose={() => setActionSuccessMessage(null)}
        >
          {actionSuccessMessage}
        </Alert>
      )}

      {error && (
        <Alert variant="danger" title="Claims Queue Error" className="mb-6">
          {error}
        </Alert>
      )}

      {/* Search Bar (Item + Student Name / Email / Index) */}
      <form onSubmit={handleSearchSubmit} className="mb-4 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search claims by item name, student name, email, or index number..."
            aria-label="Search ownership claims"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 pl-9 pr-3 py-2 text-sm focus:border-[var(--accent-orange)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-orange)]/40"
          />
        </div>
        <Button type="submit" variant="primary" size="md">
          Search
        </Button>
        {query && (
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => {
              setSearchInput('');
              setQuery('');
            }}
          >
            Clear
          </Button>
        )}
      </form>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] mb-6 pb-2 overflow-x-auto">
        {(['ALL', 'PENDING', 'APPROVED', 'COMPLETED', 'REJECTED'] as const).map((status) => {
          const isActive = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#090B09] text-[#F5F7F2] dark:bg-[var(--accent-orange)] dark:text-[#0A0D09] shadow-fern-sm'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {status === 'ALL'
                ? 'All Claims'
                : status === 'PENDING'
                ? 'Pending Review'
                : status === 'APPROVED'
                ? 'Approved (Pending Collection)'
                : status === 'COMPLETED'
                ? 'Collected'
                : 'Rejected'}
            </button>
          );
        })}
      </div>

      {/* Claims List */}
      {isLoading && claims.length === 0 ? (
        <div className="py-16 flex justify-center">
          <LoadingIndicator size="lg" message="Loading claims queue..." />
        </div>
      ) : claims.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-8 w-8 text-[var(--text-secondary)]" />}
          title="No Claims Found"
          description="No ownership claims match the selected status filter."
        />
      ) : (
        <div className="space-y-4">
          <div className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] shadow-sm overflow-hidden">
            {claims.map((claim) => (
              <div
                key={claim.id}
                className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="font-semibold text-[var(--text-primary)] text-base">
                      {claim.foundItemTitle}
                    </span>
                    {getStatusBadge(claim.status)}
                    {claim.workflowMode === 'STUDENT_REPORTED_SECURITY_COLLECTION' && (
                      <Badge variant="outline" size="sm">Student-Reported (Read-Only)</Badge>
                    )}
                    <ReferenceCodeBadge type="CLAIM" id={claim.id} label="Claim ID" variant="inline" />
                  </div>

                  <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
                    {claim.ownershipDescription}
                  </p>

                  <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[var(--text-secondary)]">
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Claimant: </span>
                      <span className="font-semibold text-[var(--text-primary)]">{claim.claimant.fullName}</span>
                      <span className="text-[var(--text-secondary)]"> ({claim.claimant.email})</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Index Number: </span>
                      <span className="font-mono font-medium text-[var(--text-primary)]">{claim.claimant.indexNumber}</span>
                    </div>
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">Submitted: </span>
                      <span>{new Date(claim.submittedAt).toLocaleString()}</span>
                    </div>
                    {claim.evidence && (
                      <div>
                        <span className="font-medium text-[var(--text-primary)]">Evidence files: </span>
                        <span>{claim.evidence.length} file(s) attached</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {claim.status === 'PENDING' && claim.workflowMode !== 'STUDENT_REPORTED_SECURITY_COLLECTION' && (
                    <>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => setSelectedForApprove(claim)}
                        leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      >
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => setSelectedForReject(claim)}
                        leftIcon={<XCircle className="h-4 w-4" />}
                      >
                        Reject
                      </Button>
                    </>
                  )}

                  {claim.status === 'APPROVED' && (
                    <Link to={`/officer/collections/${claim.id}`}>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        leftIcon={<PackageCheck className="h-4 w-4" />}
                      >
                        Proceed to Collection
                      </Button>
                    </Link>
                  )}

                  <Link to={`/officer/claims/${claim.id}`}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="h-3.5 w-3.5" />}
                    >
                      Review Evidence
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pageData && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4">
              <span className="text-xs text-[var(--text-secondary)]">
                Page {page + 1} of {totalPages} ({pageData.totalElements} total claims)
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

      {/* Approve Modal */}
      <ApproveClaimModal
        isOpen={Boolean(selectedForApprove)}
        onClose={() => setSelectedForApprove(null)}
        claim={selectedForApprove}
        onConfirm={async (claimId, request) => {
          await approveClaim(claimId, request);
          setActionSuccessMessage(`Claim for "${selectedForApprove?.foundItemTitle}" approved. Item marked CLAIM_PENDING and ready for physical collection.`);
        }}
      />

      {/* Reject Modal */}
      <RejectClaimModal
        isOpen={Boolean(selectedForReject)}
        onClose={() => setSelectedForReject(null)}
        claim={selectedForReject}
        onConfirm={async (claimId, request) => {
          await rejectClaim(claimId, request);
          setActionSuccessMessage(`Claim for "${selectedForReject?.foundItemTitle}" has been rejected.`);
        }}
      />
    </PageContainer>
  );
};

export default OfficerClaimsPage;
