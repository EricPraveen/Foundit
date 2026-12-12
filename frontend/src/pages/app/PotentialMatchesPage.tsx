import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  FileQuestion,
  Shield,
  ArrowLeft,
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import {
  useMatches,
  matchService,
  MatchCard,
  MatchDetailModal,
  type MatchResponse,
  type MatchStatusFilter,
} from '@/features/matches';
import { SubmitClaimModal } from '@/features/claims';
import { useWorkflowMode } from '@/features/workflow';
import { ROUTES } from '@/routes/paths';
import { getErrorMessage } from '@/lib/api/apiError';

export const PotentialMatchesPage: React.FC = () => {
  const { isMode2 } = useWorkflowMode();
  const { matchId } = useParams<{ matchId?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const lostReportIdFilter = searchParams.get('lostReportId') || undefined;

  const {
    filteredMatches,
    statusFilter,
    setStatusFilter,
    statusCounts,
    pageData,
    page,
    setPage,
    totalPages,
    isLoading,
    error,
    refetch,
  } = useMatches(lostReportIdFilter, 12);

  const [selectedMatch, setSelectedMatch] = useState<MatchResponse | null>(null);
  const [claimMatchTarget, setClaimMatchTarget] = useState<MatchResponse | null>(null);
  const [deepLinkError, setDeepLinkError] = useState<string | null>(null);

  useEffect(() => {
    if (!matchId) {
      setDeepLinkError(null);
      return;
    }

    let cancelled = false;
    matchService
      .getMatchById(matchId)
      .then((match) => {
        if (!cancelled) {
          setSelectedMatch(match);
          setDeepLinkError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDeepLinkError(getErrorMessage(err, 'Match details could not be loaded or are unavailable.'));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [matchId]);

  const filterTabs: { label: string; value: MatchStatusFilter; count: number }[] = [
    { label: 'All Matches', value: 'ALL', count: statusCounts.ALL },
    { label: 'Potential Match', value: 'POTENTIAL_MATCH', count: statusCounts.POTENTIAL_MATCH },
    { label: 'Claim Submitted', value: 'CLAIM_SUBMITTED', count: statusCounts.CLAIM_SUBMITTED },
    { label: 'Claim Approved', value: 'CLAIM_APPROVED', count: statusCounts.CLAIM_APPROVED },
    { label: 'Claim Rejected', value: 'CLAIM_REJECTED', count: statusCounts.CLAIM_REJECTED },
    { label: 'Item Collected', value: 'ITEM_COLLECTED', count: statusCounts.ITEM_COLLECTED },
  ];

  const handleCloseDetailModal = () => {
    setSelectedMatch(null);
    if (matchId) {
      navigate(ROUTES.APP.MATCHES, { replace: true });
    }
  };

  return (
    <PageContainer>
      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap mb-2">
            <Badge variant="brand" size="sm" dot>
              <Shield className="mr-1 h-3 w-3" />
              Rule-Based &amp; Private
            </Badge>
            <span className="text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-medium">
              Custody Comparison
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            Potential Matches
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            {isMode2
              ? 'Found items matched with your active Lost Reports. If an item is handed over to the Security Office, submit a claim and confirm collection in CampusFind after offline verification.'
              : 'Found items held in Security Custody that align with your active Lost Reports. A match is informational only until Security Officers verify ownership proof.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          {lostReportIdFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchParams({})}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
            >
              Show All Reports
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={refetch} disabled={isLoading}>
            <RefreshCw className={`mr-1.5 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            Check Matches
          </Button>
        </div>
      </div>

      {deepLinkError && (
        <Alert variant="warning" title="Match Not Accessible" className="mb-6">
          {deepLinkError}
        </Alert>
      )}

      {/* Pill Filter Tabs */}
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

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
            >
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <Alert variant="danger" title="Failed to Load Matches">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs">{error}</span>
            <Button variant="outline" size="sm" onClick={refetch}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : filteredMatches.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-10 w-10 text-slate-400" />}
          title={
            statusFilter === 'ALL'
              ? 'No potential matches found yet'
              : `No matches in "${statusFilter.replace(/_/g, ' ')}" status`
          }
          description="Submit or keep an active Lost Report updated with accurate keywords and location. We will notify you automatically when a physically confirmed item matches."
          action={
            <Link to={ROUTES.APP.LOST_REPORTS}>
              <Button variant="primary" size="sm">
                <FileQuestion className="mr-1.5 h-4 w-4" />
                View My Lost Items
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                onViewDetails={setSelectedMatch}
                onSubmitClaim={setClaimMatchTarget}
              />
            ))}
          </div>

          {totalPages > 1 && pageData && (
            <div className="flex items-center justify-center gap-4 pt-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Previous
              </Button>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Page {page + 1} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page + 1 >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      )}

      <MatchDetailModal
        match={selectedMatch}
        isOpen={Boolean(selectedMatch)}
        onClose={handleCloseDetailModal}
        onSubmitClaim={(m) => setClaimMatchTarget(m)}
      />

      {claimMatchTarget && (
        <SubmitClaimModal
          matchId={claimMatchTarget.id}
          itemTitle={claimMatchTarget.matchedItem.title}
          itemWorkflowMode={claimMatchTarget.workflowMode}
          itemHandoverStatus={claimMatchTarget.matchedItem.handoverStatus}
          isOpen={Boolean(claimMatchTarget)}
          onClose={() => setClaimMatchTarget(null)}
          onSuccess={() => {
            setClaimMatchTarget(null);
            refetch();
          }}
        />
      )}
    </PageContainer>
  );
};

export default PotentialMatchesPage;
