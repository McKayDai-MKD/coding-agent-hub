/**
 * Session Service - 会话管理
 * 组合所有子模块
 */

import type { Database } from '../database.js';
import type { RedisService } from '../redis.js';
import type { GitService } from '../git/index.js';
import { SessionCRUD } from './crud.js';
import { SessionMessages } from './messages.js';
import { SessionGit } from './git-session.js';
import type { Session, Message, ExecutionMode } from './types.js';

export type { Session, Message, ExecutionMode };

export class SessionService {
  private crud: SessionCRUD;
  private messages: SessionMessages;
  private gitOps: SessionGit;

  constructor(db: Database, redis: RedisService, gitService: GitService) {
    this.crud = new SessionCRUD(db, redis, gitService);
    this.messages = new SessionMessages(db);
    this.gitOps = new SessionGit(db, redis, gitService, (id) => this.crud.getSession(id));
  }

  // CRUD 操作
  createSession = (agentId: string, projectId?: string, workspace?: string, title?: string, mbtiType?: string, teamId?: string, workflowId?: string, executionMode?: ExecutionMode) =>
    this.crud.createSession(agentId, projectId, workspace, title, mbtiType, teamId, workflowId, executionMode);

  getSession = (id: string) => this.crud.getSession(id);

  listSessions = (status?: string, limit?: number) => this.crud.listSessions(status, limit);

  updateSession = (id: string, updates: Partial<Session>) => this.crud.updateSession(id, updates);

  listSessionsByProject = (projectId: string, limit?: number) => this.crud.listSessionsByProject(projectId, limit);

  // 消息操作
  addMessage = (sessionId: string, role: 'user' | 'agent' | 'system' | 'tool', content: string, toolName?: string, toolArgs?: any, toolResult?: string) =>
    this.messages.addMessage(sessionId, role, content, toolName, toolArgs, toolResult);

  getMessages = (sessionId: string, limit?: number) => this.messages.getMessages(sessionId, limit);

  recordFileChange = (sessionId: string, path: string, action: 'created' | 'modified' | 'deleted', content?: string, diff?: string) =>
    this.messages.recordFileChange(sessionId, path, action, content, diff);

  getFileChanges = (sessionId: string) => this.messages.getFileChanges(sessionId);

  // Git 操作
  getSessionGitStatus = (sessionId: string) => this.gitOps.getSessionGitStatus(sessionId);

  getSessionCommits = (sessionId: string, limit?: number) => this.gitOps.getSessionCommits(sessionId, limit);

  getSessionConflicts = (sessionId: string, status?: string) => this.gitOps.getSessionConflicts(sessionId, status);

  resolveConflict = (sessionId: string, filePath: string, strategy: 'ours' | 'theirs' | 'manual', content?: string) =>
    this.gitOps.resolveConflict(sessionId, filePath, strategy, content);

  mergeSessionToMain = (sessionId: string) => this.gitOps.mergeSessionToMain(sessionId);

  commitSession = (sessionId: string, message?: string) => this.gitOps.commitSession(sessionId, message);

  checkoutSessionBranch = (sessionId: string) => this.gitOps.checkoutSessionBranch(sessionId);

  // 生命周期操作
  async completeSession(id: string): Promise<void> {
    await this.gitOps.completeSession(id, (sid, updates) => this.crud.updateSession(sid, updates));
  }

  async deleteSession(id: string): Promise<void> {
    const session = await this.crud.getSession(id);
    if (!session) return;

    await this.gitOps.deleteSessionBranch(id);

    await this.crud['db'].execute(
      'UPDATE sessions SET status = "deleted", deleted_at = NOW() WHERE id = ?',
      [id]
    );

    await this.crud['redis'].del(`session:${id}`);
  }
}