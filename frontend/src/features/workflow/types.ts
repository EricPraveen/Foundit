export type WorkflowMode =
  | 'SECURITY_MANAGED'
  | 'STUDENT_REPORTED_SECURITY_COLLECTION';

export interface WorkflowModeOption {
  mode: WorkflowMode;
  title: string;
  description: string;
}

export interface WorkflowModeConfigResponse {
  activeMode: WorkflowMode;
  modeTitle: string;
  modeDescription: string;
  updatedAt: string;
  availableModes: WorkflowModeOption[];
}

export interface WorkflowModeHistoryResponse {
  id: string;
  previousMode: WorkflowMode | null;
  newMode: WorkflowMode;
  changedByUserId: string | null;
  changedByEmail: string | null;
  changedByName: string;
  reason: string | null;
  changedAt: string;
}

export interface SwitchWorkflowModeRequest {
  workflowMode: WorkflowMode;
  reason: string;
}
