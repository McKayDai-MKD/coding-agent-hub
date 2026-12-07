/**
 * Session 类型定义
 */

export type ExecutionMode = 'single' | 'team' | 'workflow';

export interface Session {
  id: string;
  project_id: string | null;
  agent_id: string;
  team_id: string | null;
  workflow_id: string | null;
  execution_mode: ExecutionMode;
  workspace: string | null;
  git_branch: string | null;
  git_status: string | null;
  last_commit_hash: string | null;
  last_commit_at: Date | null;
  title: string | null;
  status: string;
  mbti_type: string | null;
  metadata: any;
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null;
}

export interface Message {
  id: number;
  session_id: string;
  role: 'user' | 'agent' | 'system' | 'tool';
  content: string;
  tool_name: string | null;
  tool_args: any;
  tool_result: string | null;
  metadata: any;
  created_at: Date;
}