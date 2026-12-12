import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { workflowService } from './workflowService';
import type { WorkflowMode, WorkflowModeConfigResponse } from './types';

export interface WorkflowContextValue {
  activeMode: WorkflowMode;
  isMode2: boolean;
  modeConfig: WorkflowModeConfigResponse | null;
  isLoading: boolean;
  refreshMode: () => Promise<void>;
}

const DEFAULT_VALUE: WorkflowContextValue = {
  activeMode: 'SECURITY_MANAGED',
  isMode2: false,
  modeConfig: null,
  isLoading: false,
  refreshMode: async () => {},
};

const WorkflowContext = createContext<WorkflowContextValue>(DEFAULT_VALUE);

export const WorkflowProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [modeConfig, setModeConfig] = useState<WorkflowModeConfigResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshMode = useCallback(async () => {
    try {
      const cfg = await workflowService.getActiveWorkflowMode();
      setModeConfig(cfg);
    } catch {
      // Retain previous or fallback mode cleanly if offline
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMode();
  }, [refreshMode]);

  const activeMode: WorkflowMode = modeConfig?.activeMode ?? 'SECURITY_MANAGED';

  return (
    <WorkflowContext.Provider
      value={{
        activeMode,
        isMode2: activeMode === 'STUDENT_REPORTED_SECURITY_COLLECTION',
        modeConfig,
        isLoading,
        refreshMode,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
};

export function useWorkflowMode(): WorkflowContextValue {
  return useContext(WorkflowContext);
}
