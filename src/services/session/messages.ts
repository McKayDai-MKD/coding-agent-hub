/**
 * Session 消息操作
 */

import type { Database } from '../database.js';
import type { Message } from './types.js';

export class SessionMessages {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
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

    await this.db.execute('UPDATE sessions SET updated_at = NOW() WHERE id = ?', [sessionId]);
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
}