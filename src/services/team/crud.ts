/**
 * Team CRUD Service - 团队和角色管理
 */

import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../database.js';
import type {
  Team,
  CreateTeamInput,
  UpdateTeamInput,
  AgentRole,
  CreateRoleInput,
  UpdateRoleInput,
  TeamListResponse,
  TeamConfig,
} from './types.js';

export class TeamCRUD {
  constructor(private db: Database) {}

  // =====================================================
  // Team CRUD
  // =====================================================

  async createTeam(input: CreateTeamInput): Promise<Team> {
    const id = uuidv4();
    const config = input.config ? JSON.stringify(input.config) : null;

    await this.db.execute(
      `INSERT INTO agent_teams (id, name, description, is_default, config, status)
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [id, input.name, input.description || null, input.is_default || false, config]
    );

    const team = await this.getTeam(id);
    if (!team) {
      throw new Error('Failed to create team');
    }
    return team;
  }

  async getTeam(id: string): Promise<Team | null> {
    const team = await this.db.queryOne<any>(
      'SELECT * FROM agent_teams WHERE id = ? AND status != "deleted"',
      [id]
    );

    if (!team) {
      return null;
    }

    return this.formatTeam(team);
  }

  async listTeams(status?: string): Promise<TeamListResponse> {
    let sql = 'SELECT * FROM agent_teams WHERE 1=1';
    const params: any[] = [];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    } else {
      sql += ' AND status != "deleted"';
    }

    sql += ' ORDER BY is_default DESC, created_at DESC';

    const teams = await this.db.query<any>(sql, params);
    const total = teams.length;

    // 获取每个团队的角色数量
    const teamsWithRoles = await Promise.all(
      teams.map(async (team) => {
        const roles = await this.listRoles(team.id);
        return {
          ...this.formatTeam(team),
          roles,
        };
      })
    );

    return {
      teams: teamsWithRoles,
      total,
    };
  }

  async updateTeam(id: string, input: UpdateTeamInput): Promise<Team | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      params.push(input.name);
    }
    if (input.description !== undefined) {
      updates.push('description = ?');
      params.push(input.description);
    }
    if (input.is_default !== undefined) {
      updates.push('is_default = ?');
      params.push(input.is_default);
    }
    if (input.status !== undefined) {
      updates.push('status = ?');
      params.push(input.status);
    }
    if (input.config !== undefined) {
      updates.push('config = ?');
      params.push(JSON.stringify(input.config));
    }

    if (updates.length === 0) {
      return this.getTeam(id);
    }

    params.push(id);
    await this.db.execute(
      `UPDATE agent_teams SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getTeam(id);
  }

  async deleteTeam(id: string): Promise<boolean> {
    // 软删除
    const result = await this.db.execute(
      'UPDATE agent_teams SET status = "deleted" WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // =====================================================
  // Role CRUD
  // =====================================================

  async createRole(input: CreateRoleInput): Promise<AgentRole> {
    const id = uuidv4();
    const toolsConfig = input.tools_config ? JSON.stringify(input.tools_config) : null;

    await this.db.execute(
      `INSERT INTO agent_roles (id, team_id, name, agent_id, system_prompt, tools_config, collaboration_mode, priority, max_concurrent_tasks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.team_id,
        input.name,
        input.agent_id || null,
        input.system_prompt || null,
        toolsConfig,
        input.collaboration_mode || 'parallel',
        input.priority || 0,
        input.max_concurrent_tasks || 1,
      ]
    );

    const role = await this.getRole(id);
    if (!role) {
      throw new Error('Failed to create role');
    }
    return role;
  }

  async getRole(id: string): Promise<AgentRole | null> {
    const role = await this.db.queryOne<any>(
      `SELECT r.*, a.id as agent_table_id, a.name as agent_name, a.type as agent_type
       FROM agent_roles r
       LEFT JOIN agents a ON r.agent_id = a.id
       WHERE r.id = ?`,
      [id]
    );

    if (!role) {
      return null;
    }

    return this.formatRole(role);
  }

  async listRoles(teamId: string): Promise<AgentRole[]> {
    const roles = await this.db.query<any>(
      `SELECT r.*, a.id as agent_table_id, a.name as agent_name, a.type as agent_type
       FROM agent_roles r
       LEFT JOIN agents a ON r.agent_id = a.id
       WHERE r.team_id = ?
       ORDER BY r.priority ASC, r.created_at ASC`,
      [teamId]
    );

    return roles.map((role) => this.formatRole(role));
  }

  async updateRole(id: string, input: UpdateRoleInput): Promise<AgentRole | null> {
    const updates: string[] = [];
    const params: any[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      params.push(input.name);
    }
    if (input.agent_id !== undefined) {
      updates.push('agent_id = ?');
      params.push(input.agent_id);
    }
    if (input.system_prompt !== undefined) {
      updates.push('system_prompt = ?');
      params.push(input.system_prompt);
    }
    if (input.tools_config !== undefined) {
      updates.push('tools_config = ?');
      params.push(JSON.stringify(input.tools_config));
    }
    if (input.collaboration_mode !== undefined) {
      updates.push('collaboration_mode = ?');
      params.push(input.collaboration_mode);
    }
    if (input.priority !== undefined) {
      updates.push('priority = ?');
      params.push(input.priority);
    }
    if (input.max_concurrent_tasks !== undefined) {
      updates.push('max_concurrent_tasks = ?');
      params.push(input.max_concurrent_tasks);
    }

    if (updates.length === 0) {
      return this.getRole(id);
    }

    params.push(id);
    await this.db.execute(
      `UPDATE agent_roles SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getRole(id);
  }

  async deleteRole(id: string): Promise<boolean> {
    const result = await this.db.execute(
      'DELETE FROM agent_roles WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // =====================================================
  // Helper Methods
  // =====================================================

  private formatTeam(row: any): Team {
    let config = null;
    if (row.config) {
      config = typeof row.config === 'string' ? JSON.parse(row.config) : row.config;
    }
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      is_default: Boolean(row.is_default),
      status: row.status,
      config,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  private formatRole(row: any): AgentRole {
    let toolsConfig = null;
    if (row.tools_config) {
      toolsConfig = typeof row.tools_config === 'string' ? JSON.parse(row.tools_config) : row.tools_config;
    }
    return {
      id: row.id,
      team_id: row.team_id,
      name: row.name,
      agent_id: row.agent_id,
      system_prompt: row.system_prompt,
      tools_config: toolsConfig,
      collaboration_mode: row.collaboration_mode,
      priority: row.priority,
      max_concurrent_tasks: row.max_concurrent_tasks,
      created_at: row.created_at,
      updated_at: row.updated_at,
      agent: row.agent_table_id
        ? {
            id: row.agent_table_id,
            name: row.agent_name,
            type: row.agent_type,
          }
        : undefined,
    };
  }
}