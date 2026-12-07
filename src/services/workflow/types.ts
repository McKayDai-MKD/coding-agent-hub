/**
 * Workflow Types
 */

export type TriggerType = 'manual' | 'auto' | 'scheduled';
export type ExecutionStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed';

export interface WorkflowStep {
  step: number;
  role_id: string;
  action: string;
  name: string;
  description?: string;
  timeout?: number;
  retry_count?: number;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string | null;
  team_id: string | null;
  steps: WorkflowStep[];
  trigger_type: TriggerType;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateWorkflowInput {
  name: string;
  description?: string;
  team_id?: string;
  steps: WorkflowStep[];
  trigger_type?: TriggerType;
  is_active?: boolean;
}

export interface UpdateWorkflowInput {
  name?: string;
  description?: string;
  team_id?: string | null;
  steps?: WorkflowStep[];
  trigger_type?: TriggerType;
  is_active?: boolean;
}

export interface ExecutionContext {
  current_prompt?: string;
  step_results?: Record<string, any>;
  variables?: Record<string, any>;
  error_step?: number;
}

export interface WorkflowExecution {
  id: string;
  workflow_id: string;
  session_id: string;
  current_step: number;
  status: ExecutionStatus;
  context: ExecutionContext | null;
  result: string | null;
  error: string | null;
  started_at: Date | null;
  completed_at: Date | null;
  created_at: Date;
}

export interface CreateExecutionInput {
  workflow_id: string;
  session_id: string;
  context?: ExecutionContext;
}

export interface WorkflowListResponse {
  workflows: WorkflowTemplate[];
  total: number;
}

export interface ExecutionListResponse {
  executions: WorkflowExecution[];
  total: number;
}

// Workflow Events
export type WorkflowEventType =
  | 'workflow_start'
  | 'workflow_step'
  | 'workflow_done'
  | 'workflow_error'
  | 'workflow_paused';

export interface WorkflowEvent {
  type: WorkflowEventType;
  executionId: string;
  workflowId: string;
  sessionId: string;
  step?: number;
  stepName?: string;
  roleId?: string;
  result?: any;
  error?: string;
  timestamp: number;
}