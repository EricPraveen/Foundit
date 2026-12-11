import { apiClient } from '@/lib/api';
import type { Page } from '@/types/api';
import type { CreateManualMatchRequest, LinkedMatchInfo, MatchResponse } from '../types';

export const matchService = {
  async createManualMatch(payload: CreateManualMatchRequest): Promise<LinkedMatchInfo> {
    return apiClient.post<LinkedMatchInfo>('/matches/manual', payload);
  },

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
