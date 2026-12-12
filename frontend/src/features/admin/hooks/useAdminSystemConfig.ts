import { useState, useEffect, useCallback } from 'react';
import { adminService } from '../services/adminService';
import type {
  SystemConfigResponse,
  WorkflowModeConfigResponse,
  WorkflowModeHistoryResponse,
  SwitchWorkflowModeRequest,
} from '../types';
import { getErrorMessage } from '@/lib/api/apiError';

export interface UseAdminSystemConfigResult {
  data: SystemConfigResponse | null;
  workflowConfig: WorkflowModeConfigResponse | null;
  workflowHistory: WorkflowModeHistoryResponse[];
  isLoading: boolean;
  isSwitchingMode: boolean;
  isError: boolean;
  error: string | null;
  switchModeError: string | null;
  refetch: () => Promise<void>;
  switchWorkflowMode: (payload: SwitchWorkflowModeRequest) => Promise<WorkflowModeConfigResponse>;
}

export function useAdminSystemConfig(): UseAdminSystemConfigResult {
  const [data, setData] = useState<SystemConfigResponse | null>(null);
  const [workflowConfig, setWorkflowConfig] = useState<WorkflowModeConfigResponse | null>(null);
  const [workflowHistory, setWorkflowHistory] = useState<WorkflowModeHistoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSwitchingMode, setIsSwitchingMode] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [switchModeError, setSwitchModeError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await adminService.getSystemConfig();
      setData(response);

      // Load optional mode details and change history safely without breaking mocks that omit them
      if (typeof adminService.getWorkflowMode === 'function') {
        try {
          const wfCfg = await adminService.getWorkflowMode();
          setWorkflowConfig(wfCfg);
        } catch {
          // Optional enrichment
        }
      }
      if (typeof adminService.getWorkflowModeHistory === 'function') {
        try {
          const histPage = await adminService.getWorkflowModeHistory(0, 10);
          setWorkflowHistory(histPage.content || []);
        } catch {
          // Optional enrichment
        }
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load system configuration.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const switchWorkflowMode = useCallback(
    async (payload: SwitchWorkflowModeRequest): Promise<WorkflowModeConfigResponse> => {
      setIsSwitchingMode(true);
      setSwitchModeError(null);
      try {
        const updated = await adminService.switchWorkflowMode(payload);
        setWorkflowConfig(updated);
        setData((prev) => (prev ? { ...prev, activeWorkflowMode: updated.activeMode } : prev));
        if (typeof adminService.getWorkflowModeHistory === 'function') {
          try {
            const histPage = await adminService.getWorkflowModeHistory(0, 10);
            setWorkflowHistory(histPage.content || []);
          } catch {
            // Optional refresh
          }
        }
        return updated;
      } catch (err) {
        const msg = getErrorMessage(err, 'Failed to switch workflow mode.');
        setSwitchModeError(msg);
        throw new Error(msg);
      } finally {
        setIsSwitchingMode(false);
      }
    },
    []
  );

  return {
    data,
    workflowConfig,
    workflowHistory,
    isLoading,
    isSwitchingMode,
    isError: !!error,
    error,
    switchModeError,
    refetch: fetchConfig,
    switchWorkflowMode,
  };
}
