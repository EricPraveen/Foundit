import { useState, useEffect, useCallback } from 'react';
import { foundItemService } from '../services/foundItemService';
import type { PublicFoundItemFilters, PublicFoundItemResponse } from '../types';
import type { Page } from '@/types/api';
import { getErrorMessage } from '@/lib/api/apiError';

const DEFAULT_FILTERS: PublicFoundItemFilters = {
  query: '',
  categoryId: '',
  locationId: '',
  fromDate: '',
  toDate: '',
  status: undefined,
  handoverStatus: undefined,
  page: 0,
  size: 12,
  sort: 'foundAt,desc',
};

export function usePublicFoundItems() {
  const [filters, setFilters] = useState<PublicFoundItemFilters>(DEFAULT_FILTERS);
  const [pageData, setPageData] = useState<Page<PublicFoundItemResponse> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await foundItemService.browsePublicFoundItems(filters);
      setPageData(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load verified found items.'));
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const updateFilter = useCallback(
    <K extends keyof PublicFoundItemFilters>(key: K, value: PublicFoundItemFilters[K]) => {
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
