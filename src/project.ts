/**
 * Project Service - 项目管理
 */

import { v4 as uuidv4 } from 'uuid';
import { Database } from './database.js';
import { RedisService } from './redis.js';

export interface Project {
  id: string;
  name: string;
  description: string | null;
  workspace: string;
  default_agent: string | null;
  status: string;
  metadata: any;
  created_at: Date;
  updated_at: Date;
}

export class ProjectService {
  private db: Database;
  private redis: RedisService;

  constructor(db: Database, redis: RedisService) {
    this.db = db;
    this.redis = redis;
  }

  async createProject(name: string, workspace: string, description?: string, defaultAgent?: string): Promise<Project> {
    const id = uuidv4();

    await this.db.execute(
      `INSERT INTO projects (id, name, description, workspace, default_agent, status)
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [id, name, description || null, workspace, defaultAgent || null]
    );

    return this.getProject(id) as Promise<Project>;
  }

  async getProject(id: string): Promise<Project | null> {
    const project = await this.db.queryOne<any>(
      'SELECT * FROM projects WHERE id = ? AND status != "deleted"',
      [id]
    );
    return project || null;
  }

  async listProjects(status?: string): Promise<Project[]> {
    let sql = 'SELECT * FROM projects WHERE status != "deleted" ORDER BY updated_at DESC';
    const params: any[] = [];

    if (status) {
      sql = 'SELECT * FROM projects WHERE status = ? ORDER BY updated_at DESC';
      params.push(status);
    }

    return this.db.query(sql, params);
  }

  async updateProject(id: string, updates: Partial<Project>): Promise<void> {
    const fields: string[] = [];
    const values: any[] = [];

    if (updates.name !== undefined) {
      fields.push('name = ?');
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push('description = ?');
      values.push(updates.description);
    }
    if (updates.workspace !== undefined) {
      fields.push('workspace = ?');
      values.push(updates.workspace);
    }
    if (updates.default_agent !== undefined) {
      fields.push('default_agent = ?');
      values.push(updates.default_agent);
    }
    if (updates.status !== undefined) {
      fields.push('status = ?');
      values.push(updates.status);
    }

    if (fields.length > 0) {
      values.push(id);
      await this.db.execute(
        `UPDATE projects SET ${fields.join(', ')} WHERE id = ?`,
        values
      );
    }
  }

  async deleteProject(id: string): Promise<void> {
    await this.db.execute(
      'UPDATE projects SET status = "deleted" WHERE id = ?',
      [id]
    );
  }

  async getProjectSessions(projectId: string, limit = 50): Promise<any[]> {
    return this.db.query(
      'SELECT * FROM sessions WHERE project_id = ? ORDER BY updated_at DESC LIMIT ?',
      [projectId, limit]
    );
  }

  async getProjectStats(projectId: string): Promise<any> {
    const stats = await this.db.queryOne<any>(
      `SELECT
        COUNT(DISTINCT s.id) as session_count,
        COUNT(m.id) as message_count
       FROM projects p
       LEFT JOIN sessions s ON s.project_id = p.id
       LEFT JOIN messages m ON m.session_id = s.id
       WHERE p.id = ?`,
      [projectId]
    );
    return stats || { session_count: 0, message_count: 0 };
  }
}