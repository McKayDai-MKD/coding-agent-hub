/**
 * 全局上下文和类型定义
 */

import type { Database } from './services/database.js';
import type { RedisService } from './services/redis.js';
import type { AgentManager } from './services/agent-manager.js';
import type { SessionService } from './services/session.js';
import type { ProjectService } from './services/project.js';
import type { GitService } from './services/git.js';
import type { TeamService } from './services/team/index.js';
import type { WorkflowService } from './services/workflow/index.js';
import type { AgentMessageRouter } from './services/agent-router.js';

// 全局实例
export let db: Database;
export let redis: RedisService;
export let agentManager: AgentManager;
export let sessionService: SessionService;
export let projectService: ProjectService;
export let gitService: GitService;
export let teamService: TeamService;
export let workflowService: WorkflowService;
export let messageRouter: AgentMessageRouter;

// 初始化函数 - 设置全局实例
export function setInstances(instances: {
  db: Database;
  redis: RedisService;
  agentManager: AgentManager;
  sessionService: SessionService;
  projectService: ProjectService;
  gitService: GitService;
  teamService: TeamService;
  workflowService: WorkflowService;
  messageRouter: AgentMessageRouter;
}) {
  db = instances.db;
  redis = instances.redis;
  agentManager = instances.agentManager;
  sessionService = instances.sessionService;
  projectService = instances.projectService;
  gitService = instances.gitService;
  teamService = instances.teamService;
  workflowService = instances.workflowService;
  messageRouter = instances.messageRouter;
}

// Hono 上下文类型
export type AppContext = {
  Variables: {
    db: Database;
    redis: RedisService;
    agentManager: AgentManager;
    sessionService: SessionService;
    projectService: ProjectService;
    gitService: GitService;
    teamService: TeamService;
    workflowService: WorkflowService;
    messageRouter: AgentMessageRouter;
  };
};