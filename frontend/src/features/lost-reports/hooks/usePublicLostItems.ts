import { useState, useEffect, useCallback } from 'react';
import { lostReportService } from '../services/lostReportService';
import type { PublicLostItemFilters, PublicLostItemResponse } from '../types';
import type { Page } from '@/types/api';
import { getErrorMessage } from '@/lib/api/apiError';

const DEFAULT_FILTERS: PublicLostItemFilters = {
  query: '',
  categoryId: '',
  locationId: '',
  fromDate: '',
  toDate: '',
  status: undefined,
  page: 0,
  size: 12,
  sort: 'lostAt,desc',
};

export function usePublicLostItems() {
  const [filters, setFilters] = useState<PublicLostItemFilters>(DEFAULT_FILTERS);
  const [pageData, setPageData] = useState<Page<PublicLostItemResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await lostReportService.browsePublicLostItems(filters);
      setPageData(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load public lost items.'));
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const updateFilter = useCallback(
    <K extends keyof PublicLostItemFilters>(key: K, value: PublicLostItemFilters[K]) => {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: key === 'page' ? (value as number) : 0,
      }));
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const setPage = useCallback((page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  return {
    items: pageData?.content ?? [],
    pageData,
    filters,
    isLoading,
    error,
    updateFilter,
    resetFilters,
    setPage,
    refetch: fetchItems,
  };
}
