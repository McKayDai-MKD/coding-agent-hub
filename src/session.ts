/**
 * Session Service - 会话管理
 */

import { v4 as uuidv4 } from 'uuid';
import { Database } from './database.js';
import { RedisService } from './redis.js';

export interface Session {
  id: string;
  project_id: string | null;
  agent_id: string;
  workspace: string | null;
  title: string | null;
  status: string;
  metadata: any;
  created_at: Date;
  updated_at: Date;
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

export class SessionService {
  private db: Database;
  private redis: RedisService;

  constructor(db: Database, redis: RedisService) {
    this.db = db;
    this.redis = redis;
  }

  async createSession(agentId: string, projectId?: string, workspace?: string, title?: string): Promise<Session> {
    const id = uuidv4();

    await this.db.execute(
      `INSERT INTO sessions (id, project_id, agent_id, workspace, title, status) VALUES (?, ?, ?, ?, ?, 'active')`,
      [id, projectId || null, agentId, workspace || null, title || null]
    );

    // 更新 Agent 状态
    await this.db.execute(
      'UPDATE agents SET status = ? WHERE id = ?',
      ['busy', agentId]
    );

    return this.getSession(id) as Promise<Session>;
  }

  async getSession(id: string): Promise<Session | null> {
    // 先查 Redis 缓存
    const cached = await this.redis.getSession(id);
    if (cached) return cached;

    // 查数据库
    const session = await this.db.queryOne<any>(
      'SELECT * FROM sessions WHERE id = ?',
      [id]
    );

    if (session) {
      await this.redis.cacheSession(id, session);
    }

    return session || null;
  }

  async listSessions(status?: string, limit = 50): Promise<Session[]> {
    let sql = 'SELECT * FROM sessions ORDER BY updated_at DESC LIMIT ?';
    const params: any[] = [limit];

    if (status) {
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

    if (fields.length > 0) {
      values.push(id);
      await this.db.execute(
        `UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`,
        values
      );

      // 更新缓存
      const session = await this.getSession(id);
      if (session) {
        await this.redis.cacheSession(id, { ...session, ...updates });
      }
    }
  }

  async addMessage(
    sessionId: string,
    role: 'user' | 'agent' | 'system' | 'tool',
    content: string,
    toolName?: string,
    toolArgs?: any,
    toolResult?: string
  ): Promise<number> {
    const result = await this.db.execute(
      `INSERT INTO messages (session_id, role, content, tool_name, tool_args, tool_result)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sessionId, role, content, toolName || null, JSON.stringify(toolArgs || {}), toolResult || null]
    );

    // 更新会话时间
    await this.db.execute(
      'UPDATE sessions SET updated_at = NOW() WHERE id = ?',
      [sessionId]
    );

    return result.insertId;
  }

  async getMessages(sessionId: string, limit = 100): Promise<Message[]> {
    return this.db.query(
      'SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC LIMIT ?',
      [sessionId, limit]
    );
  }

  async recordFileChange(
    sessionId: string,
    path: string,
    action: 'created' | 'modified' | 'deleted',
    content?: string,
    diff?: string
  ): Promise<void> {
    await this.db.execute(
      `INSERT INTO file_changes (session_id, path, action, content, diff)
       VALUES (?, ?, ?, ?, ?)`,
      [sessionId, path, action, content || null, diff || null]
    );
  }

  async getFileChanges(sessionId: string): Promise<any[]> {
    return this.db.query(
      'SELECT * FROM file_changes WHERE session_id = ? ORDER BY created_at ASC',
      [sessionId]
    );
  }

  async completeSession(id: string): Promise<void> {
    // 获取会话信息
    const session = await this.getSession(id);
    if (!session) return;

    // 更新会话状态
    await this.updateSession(id, { status: 'completed' });

    // 更新 Agent 状态
    await this.db.execute(
      'UPDATE agents SET status = ? WHERE id = ?',
      ['online', session.agent_id]
    );
  }
}