/**
 * Session 基本操作
 */

import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../database.js';
import type { RedisService } from '../redis.js';
import type { Session, ExecutionMode } from './types.js';
import type { GitService } from '../git/index.js';

export interface CreateSessionOptions {
  agentId: string;
  projectId?: string;
  workspace?: string;
  title?: string;
  mbtiType?: string;
  teamId?: string;
  workflowId?: string;
  executionMode?: ExecutionMode;
}

export class SessionCRUD {
  private db: Database;
  private redis: RedisService;
  private gitService: GitService;

  constructor(db: Database, redis: RedisService, gitService: GitService) {
    this.db = db;
    this.redis = redis;
    this.gitService = gitService;
  }

  async createSession(agentId: string, projectId?: string, workspace?: string, title?: string, mbtiType?: string, teamId?: string, workflowId?: string, executionMode?: ExecutionMode): Promise<Session> {
    const id = uuidv4();
    let gitBranch: string | null = null;

    if (workspace) {
      try {
        gitBranch = await this.gitService.createSessionBranch(workspace, id);
      } catch (error) {
        console.error('Failed to create git branch:', error);
      }
    }

    await this.db.execute(
      `INSERT INTO sessions (id, project_id, agent_id, team_id, workflow_id, execution_mode, workspace, git_branch, git_status, title, mbti_type, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [id, projectId || null, agentId, teamId || null, workflowId || null, executionMode || 'single', workspace || null, gitBranch, gitBranch ? 'clean' : 'no_repo', title || null, mbtiType || 'INTP']
    );

    await this.db.execute('UPDATE agents SET status = ? WHERE id = ?', ['busy', agentId]);
    return this.getSession(id) as Promise<Session>;
  }

  async getSession(id: string): Promise<Session | null> {
    const cached = await this.redis.getSession(id);
    if (cached && cached.status !== 'deleted') return cached;

    const session = await this.db.queryOne<any>(
      'SELECT * FROM sessions WHERE id = ? AND status != "deleted"',
      [id]
    );

    if (session) {
      await this.redis.cacheSession(id, session);
    }

    return session || null;
  }

  async listSessions(status?: string, limit = 50): Promise<Session[]> {
    let sql = 'SELECT * FROM sessions WHERE status != "deleted" ORDER BY updated_at DESC LIMIT ?';
    const params: any[] = [limit];

    if (status && status !== 'deleted') {
      sql = 'SELECT * FROM sessions WHERE status = ? ORDER BY updated_at DESC LIMIT ?';
      params.unshift(status);
    }

    return this.db.query(sql, params);
  }

  async updateSession(id: string, updates: Partial<Session>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.title !== undefined) {
      fields.push('title = ?');
      values.push(updates.title);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }
    if (updates.metadata !== undefined) {
      fields.push('metadata = ?');
      values.push(JSON.stringify(updates.metadata));
    }
    if (updates.team_id !== undefined) {
      fields.push('team_id = ?');
      values.push(updates.team_id);
    }
    if (updates.workflow_id !== undefined) {
      fields.push('workflow_id = ?');
      values.push(updates.workflow_id);
    }
    if (updates.execution_mode !== undefined) {
      fields.push('execution_mode = ?');
      values.push(updates.execution_mode);
    }

    if (fields.length > 0) {
      values.push(id);
      await this.db.execute(`UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`, values);

      const session = await this.getSession(id);
      if (session) {
        await this.redis.cacheSession(id, { ...session, ...updates });
      }
    }
  }

  async listSessionsByProject(projectId: string, limit = 50): Promise<Session[]> {
    return this.db.query(
      'SELECT * FROM sessions WHERE project_id = ? AND status != "deleted" ORDER BY updated_at DESC LIMIT ?',
      [projectId, limit]
    );
  }
}