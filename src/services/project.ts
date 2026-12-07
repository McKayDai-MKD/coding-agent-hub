/**
 * Project Service - 项目管理
 */

import { v4 as uuidv4 } from 'uuid';
import { promises as fs } from 'fs';
import path from 'path';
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

    // 确保workspace路径是绝对路径
    let workspacePath = workspace;
    if (!workspacePath.startsWith('/')) {
      workspacePath = '/workspaces/' + workspacePath;
    }
    // 如果路径不以 /workspaces/ 开头，默认添加
    if (!workspacePath.startsWith('/workspaces/')) {
      workspacePath = '/workspaces/' + workspacePath.replace(/^\//, '');
    }

    // 创建workspace目录
    try {
      await fs.mkdir(workspacePath, { recursive: true });
      console.log(`Created workspace directory: ${workspacePath}`);
    } catch (error: any) {
      // 如果目录已存在，忽略错误
      if (error.code !== 'EEXIST') {
        console.error(`Failed to create workspace directory: ${error.message}`);
        // 不阻止项目创建，只是记录错误
      }
    }

    await this.db.execute(
      `INSERT INTO projects (id, name, description, workspace, default_agent, status)
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [id, name, description || null, workspacePath, defaultAgent || null]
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
    let sql = `
      SELECT p.*, COUNT(DISTINCT s.id) as session_count
      FROM projects p
      LEFT JOIN sessions s ON s.project_id = p.id AND s.status != 'deleted'
      WHERE p.status != 'deleted'
      GROUP BY p.id
      ORDER BY p.updated_at DESC
    `;
    const params: any[] = [];

    if (status) {
      sql = `
        SELECT p.*, COUNT(DISTINCT s.id) as session_count
        FROM projects p
        LEFT JOIN sessions s ON s.project_id = p.id AND s.status != 'deleted'
        WHERE p.status = ?
        GROUP BY p.id
        ORDER BY p.updated_at DESC
      `;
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

  async deleteProject(id: string): Promise<{ deletedSessions: number }> {
    // 先统计该项目下未删除的 session 数量
    const result = await this.db.queryOne<{ count: number }>(
      'SELECT COUNT(*) as count FROM sessions WHERE project_id = ? AND status != "deleted"',
      [id]
    );
    const deletedSessions = result?.count || 0;

    // 软删除项目下的所有 session
    await this.db.execute(
      'UPDATE sessions SET status = "deleted", deleted_at = NOW() WHERE project_id = ? AND status != "deleted"',
      [id]
    );

    // 软删除项目
    await this.db.execute(
      'UPDATE projects SET status = "deleted" WHERE id = ?',
      [id]
    );

    return { deletedSessions };
  }

  async getProjectSessions(projectId: string, limit = 50): Promise<any[]> {
    return this.db.query(
      'SELECT * FROM sessions WHERE project_id = ? AND status != "deleted" ORDER BY updated_at DESC LIMIT ?',
      [projectId, limit]
    );
  }

  async getProjectStats(projectId: string): Promise<any> {
    const stats = await this.db.queryOne<any>(
      `SELECT
        COUNT(DISTINCT s.id) as session_count,
        COUNT(m.id) as message_count
       FROM projects p
       LEFT JOIN sessions s ON s.project_id = p.id AND s.status != 'deleted'
       LEFT JOIN messages m ON m.session_id = s.id
       WHERE p.id = ?`,
      [projectId]
    );
    return stats || { session_count: 0, message_count: 0 };
  }
}