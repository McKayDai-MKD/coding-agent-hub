/**
 * Workflow CRUD Service - 工作流模板管理
 */

import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../database.js';
import type {
  WorkflowTemplate,
  CreateWorkflowInput,
  UpdateWorkflowInput,
  WorkflowListResponse,
  WorkflowStep,
} from './types.js';

export class WorkflowCRUD {
  constructor(private db: Database) {}

  // =====================================================
  // Workflow Template CRUD
  // =====================================================

  async createWorkflow(input: CreateWorkflowInput): Promise<WorkflowTemplate> {
    const id = uuidv4();
    const steps = JSON.stringify(input.steps);

    await this.db.execute(
      `INSERT INTO workflow_templates (id, name, description, team_id, steps, trigger_type, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.name,
        input.description || null,
        input.team_id || null,
        steps,
        input.trigger_type || 'manual',
        input.is_active !== undefined ? input.is_active : true,
      ]
    );

    const workflow = await this.getWorkflow(id);
    if (!workflow) {
      throw new Error('Failed to create workflow');
    }
    return workflow;
  }

  async getWorkflow(id: string): Promise<WorkflowTemplate | null> {
    const workflow = await this.db.queryOne<any>(
      'SELECT * FROM workflow_templates WHERE id = ?',
      [id]
    );

    if (!workflow) {
      return null;
    }

    return this.formatWorkflow(workflow);
  }

  async listWorkflows(teamId?: string, activeOnly?: boolean): Promise<WorkflowListResponse> {
    let sql = 'SELECT * FROM workflow_templates WHERE 1=1';
    const params: any[] = [];

    if (teamId) {
      sql += ' AND team_id = ?';
      params.push(teamId);
    }

    if (activeOnly) {
      sql += ' AND is_active = TRUE';
    }

    sql += ' ORDER BY created_at DESC';

    const workflows = await this.db.query<any>(sql, params);
    const total = workflows.length;

    return {
      workflows: workflows.map((w) => this.formatWorkflow(w)),
      total,
    };
  }

  async updateWorkflow(id: string, input: UpdateWorkflowInput): Promise<WorkflowTemplate | null> {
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
    if (input.team_id !== undefined) {
      updates.push('team_id = ?');
      params.push(input.team_id);
    }
    if (input.steps !== undefined) {
      updates.push('steps = ?');
      params.push(JSON.stringify(input.steps));
    }
    if (input.trigger_type !== undefined) {
      updates.push('trigger_type = ?');
      params.push(input.trigger_type);
    }
    if (input.is_active !== undefined) {
      updates.push('is_active = ?');
      params.push(input.is_active);
    }

    if (updates.length === 0) {
      return this.getWorkflow(id);
    }

    params.push(id);
    await this.db.execute(
      `UPDATE workflow_templates SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getWorkflow(id);
  }

  async deleteWorkflow(id: string): Promise<boolean> {
    const result = await this.db.execute(
      'DELETE FROM workflow_templates WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  // =====================================================
  // Helper Methods
  // =====================================================

  private formatWorkflow(row: any): WorkflowTemplate {
    let steps: WorkflowStep[] = [];
    try {
      steps = typeof row.steps === 'string' ? JSON.parse(row.steps) : row.steps;
    } catch {
      steps = [];
    }

    return {
      id: row.id,
      name: row.name,
      description: row.description,
      team_id: row.team_id,
      steps,
      trigger_type: row.trigger_type,
      is_active: Boolean(row.is_active),
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }
}