/**
 * Session Git 操作
 */

import type { Database } from '../database.js';
import type { RedisService } from '../redis.js';
import type { GitService } from '../git/index.js';
import type { Session } from './types.js';

export class SessionGit {
  private db: Database;
  private redis: RedisService;
  private gitService: GitService;
  private getSession: (id: string) => Promise<Session | null>;

  constructor(
    db: Database,
    redis: RedisService,
    gitService: GitService,
    getSession: (id: string) => Promise<Session | null>
  ) {
    this.db = db;
    this.redis = redis;
    this.gitService = gitService;
    this.getSession = getSession;
  }

  async getSessionGitStatus(sessionId: string): Promise<any> {
    const session = await this.getSession(sessionId);
    if (!session || !session.workspace) {
      return { status: 'no_repo', error: 'Session not found or no workspace' };
    }
    return this.gitService.getStatus(session.workspace);
  }

  async getSessionCommits(sessionId: string, limit = 50): Promise<any[]> {
    return this.gitService.getSessionCommits(sessionId, limit);
  }

  async getSessionConflicts(sessionId: string, status?: string): Promise<any[]> {
    return this.gitService.getSessionConflicts(sessionId, status);
  }

  async resolveConflict(
    sessionId: string,
    filePath: string,
    strategy: 'ours' | 'theirs' | 'manual',
    content?: string
  ): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session || !session.workspace) {
      throw new Error('Session not found or no workspace');
    }
    await this.gitService.resolveConflict(session.workspace, sessionId, filePath, strategy, content);
  }

  async mergeSessionToMain(sessionId: string): Promise<{
    success: boolean;
    conflicts?: any[];
    message?: string;
  }> {
    const session = await this.getSession(sessionId);
    if (!session || !session.workspace) {
      return { success: false, message: 'Session not found or no workspace' };
    }
    return this.gitService.mergeToMain(session.workspace, sessionId);
  }

  async commitSession(sessionId: string, message?: string): Promise<string | null> {
    const session = await this.getSession(sessionId);
    if (!session || !session.workspace) {
      throw new Error('Session not found or no workspace');
    }
    return this.gitService.autoCommit(session.workspace, sessionId, message);
  }

  async checkoutSessionBranch(sessionId: string): Promise<void> {
    const session = await this.getSession(sessionId);
    if (!session || !session.workspace || !session.git_branch) {
      return;
    }
    await this.gitService.checkoutSessionBranch(session.workspace, sessionId);
  }

  async completeSession(id: string, updateSession: (id: string, updates: Partial<Session>) => Promise<void>): Promise<void> {
    const session = await this.getSession(id);
    if (!session) return;

    if (session.workspace && session.git_branch) {
      try {
        await this.gitService.autoCommit(id, session.workspace, `Complete session: ${session.title || id}`);
      } catch (error) {
        console.error('Failed to commit on complete:', error);
      }
    }

    await updateSession(id, { status: 'completed' });
    await this.db.execute('UPDATE agents SET status = ? WHERE id = ?', ['online', session.agent_id]);
  }

  async deleteSessionBranch(id: string): Promise<void> {
    const session = await this.getSession(id);
    if (!session) return;

    if (session.workspace && session.git_branch) {
      try {
        await this.gitService.deleteSessionBranch(session.workspace, id);
      } catch (error) {
        console.error('Failed to delete git branch:', error);
      }
    }
  }
}