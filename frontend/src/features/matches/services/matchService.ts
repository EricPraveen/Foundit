import { apiClient } from '@/lib/api';
import type { Page } from '@/types/api';
import type { MatchResponse } from '../types';

export const matchService = {
  async getMyMatches(params?: {
    lostReportId?: string;
    page?: number;
    size?: number;
  }): Promise<Page<MatchResponse>> {
    return apiClient.get<Page<MatchResponse>>('/matches', {
      params: {
        ...(params?.lostReportId ? { lostReportId: params.lostReportId } : {}),
        page: params?.page ?? 0,
        size: params?.size ?? 20,
      },
    });
  },

  async getMatchById(matchId: string): Promise<MatchResponse> {
    return apiClient.get<MatchResponse>(`/matches/${matchId}`);
  },
};
