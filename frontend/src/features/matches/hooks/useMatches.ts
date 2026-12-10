import { useState, useEffect, useCallback, useMemo } from 'react';
import { matchService } from '../services/matchService';
import type { MatchResponse, MatchDisplayStatus } from '../types';
import type { Page } from '@/types/api';
import { getErrorMessage } from '@/lib/api/apiError';

export type MatchStatusFilter = 'ALL' | MatchDisplayStatus;

export function useMatches(lostReportId?: string, pageSize = 20) {
  const [pageData, setPageData] = useState<Page<MatchResponse> | null>(null);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<MatchStatusFilter>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMatches = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await matchService.getMyMatches({
        lostReportId,
        page,
        size: pageSize,
      });
      setPageData(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load potential matches.'));
    } finally {
      setIsLoading(false);
    }
  }, [lostReportId, page, pageSize]);

  useEffect(() => {
    fetchMatches();
  }, [fetchMatches]);

  const matches = useMemo(() => pageData?.content ?? [], [pageData]);

  const statusCounts = useMemo(() => {
    const counts: Record<MatchStatusFilter, number> = {
      ALL: matches.length,
      POTENTIAL_MATCH: 0,
      CLAIM_SUBMITTED: 0,
      CLAIM_APPROVED: 0,
      CLAIM_REJECTED: 0,
      ITEM_COLLECTED: 0,
    };
    for (const m of matches) {
      if (m.status in counts) {
        counts[m.status]++;
      }
    }
    return counts;
  }, [matches]);

  const filteredMatches = useMemo(() => {
    if (statusFilter === 'ALL') return matches;
    return matches.filter((m) => m.status === statusFilter);
  }, [matches, statusFilter]);

  return {
    matches,
    filteredMatches,
    statusFilter,
    setStatusFilter,
    statusCounts,
    pageData,
    page,
    setPage,
    totalPages: pageData?.totalPages ?? 0,
    totalElements: pageData?.totalElements ?? 0,
    isLoading,
    error,
    refetch: fetchMatches,
  };
}
