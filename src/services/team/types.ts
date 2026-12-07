/**
 * Multi-Agent Collaboration Types
 */

// =====================================================
// Team Types
// =====================================================

export type TeamStatus = 'active' | 'archived' | 'deleted';

export interface TeamConfig {
  icon?: string;
  color?: string;
  maxMembers?: number;
  features?: string[];
}

export interface Team {
  id: string;
  name: string;
  description: string | null;
  is_default: boolean;
  status: TeamStatus;
  config: TeamConfig | null;
  created_at: Date;
  updated_at: Date;
  roles?: AgentRole[];
}

export interface CreateTeamInput {
  name: string;
  description?: string;
  is_default?: boolean;
  config?: TeamConfig;
}

export interface UpdateTeamInput {
  name?: string;
  description?: string | null;
  is_default?: boolean;
  status?: TeamStatus;
  config?: TeamConfig;
}

// =====================================================
// Role Types
// =====================================================

export type CollaborationMode = 'sequential' | 'parallel' | 'supervised';

export interface ToolsConfig {
  allowed?: string[];
  restricted?: string[];
  config?: Record<string, any>;
}

export interface AgentRole {
  id: string;
  team_id: string;
  name: string;
  agent_id: string | null;
  system_prompt: string | null;
  tools_config: ToolsConfig | null;
  collaboration_mode: CollaborationMode;
  priority: number;
  max_concurrent_tasks: number;
  created_at: Date;
  updated_at: Date;
  agent?: {
    id: string;
    name: string;
    type: string;
  };
}

export interface CreateRoleInput {
  team_id: string;
  name: string;
  agent_id?: string;
  system_prompt?: string;
  tools_config?: ToolsConfig;
  collaboration_mode?: CollaborationMode;
  priority?: number;
  max_concurrent_tasks?: number;
}

export interface UpdateRoleInput {
  name?: string;
  agent_id?: string;
  system_prompt?: string;
  tools_config?: ToolsConfig;
  collaboration_mode?: CollaborationMode;
  priority?: number;
  max_concurrent_tasks?: number;
}

// =====================================================
// Agent Message Types
// =====================================================

export type MessageType = 'task' | 'query' | 'response' | 'notification' | 'handoff';
export type MessageStatus = 'pending' | 'delivered' | 'read';

export interface AgentMessage {
  id: number;
  session_id: string;
  from_role_id: string | null;
  to_role_id: string | null;
  from_agent_id: string | null;
  to_agent_id: string | null;
  message_type: MessageType;
  content: string;
  task_id: string | null;
  parent_message_id: number | null;
  status: MessageStatus;
  created_at: Date;
  from_role?: AgentRole;
  to_role?: AgentRole;
}

export interface CreateMessageInput {
  session_id: string;
  from_role_id?: string | null;
  to_role_id?: string | null;
  from_agent_id?: string | null;
  to_agent_id?: string | null;
  message_type: MessageType;
  content: string;
  task_id?: string | null;
  parent_message_id?: number | null;
}

// =====================================================
// Workflow Types
// =====================================================

export type TriggerType = 'manual' | 'auto' | 'scheduled';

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
  team?: Team;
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
  steps?: WorkflowStep[];
  trigger_type?: TriggerType;
  is_active?: boolean;
}

// =====================================================
// Workflow Execution Types
// =====================================================

export type ExecutionStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed';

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
  workflow?: WorkflowTemplate;
}

export interface CreateExecutionInput {
  workflow_id: string;
  session_id: string;
  context?: ExecutionContext;
}

// =====================================================
// Session Extension Types
// =====================================================

export type ExecutionMode = 'single' | 'team' | 'workflow';

export interface SessionTeamInfo {
  team: Team;
  roles: AgentRole[];
  active_roles: string[];
  message_count: number;
}

// =====================================================
// API Response Types
// =====================================================

export interface TeamListResponse {
  teams: Team[];
  total: number;
}

export interface WorkflowListResponse {
  workflows: WorkflowTemplate[];
  total: number;
}

export interface ExecutionListResponse {
  executions: WorkflowExecution[];
  total: number;
}