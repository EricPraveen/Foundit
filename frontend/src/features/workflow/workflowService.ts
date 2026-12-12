import { apiClient } from '@/lib/api';
import type { WorkflowModeConfigResponse } from './types';

export const workflowService = {
  async getActiveWorkflowMode(): Promise<WorkflowModeConfigResponse> {
    return apiClient.get<WorkflowModeConfigResponse>('/system/workflow-mode');
  },
};
