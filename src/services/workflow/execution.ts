/**
 * Workflow Execution Service - 工作流执行管理
 */

import { v4 as uuidv4 } from 'uuid';
import type { Database } from '../database.js';
import type {
  WorkflowExecution,
  CreateExecutionInput,
  ExecutionListResponse,
  ExecutionContext,
  ExecutionStatus,
  WorkflowEvent,
} from './types.js';
import { WorkflowCRUD } from './crud.js';

export class WorkflowExecutionService {
  private crud: WorkflowCRUD;

  constructor(private db: Database) {
    this.crud = new WorkflowCRUD(db);
  }

  // =====================================================
  // Execution CRUD
  // =====================================================

  async createExecution(input: CreateExecutionInput): Promise<WorkflowExecution> {
    const id = uuidv4();
    const context = input.context ? JSON.stringify(input.context) : null;

    await this.db.execute(
      `INSERT INTO workflow_executions (id, workflow_id, session_id, current_step, status, context, started_at)
       VALUES (?, ?, ?, 0, 'pending', ?, NOW())`,
      [id, input.workflow_id, input.session_id, context]
    );

    const execution = await this.getExecution(id);
    if (!execution) {
      throw new Error('Failed to create execution');
    }
    return execution;
  }

  async getExecution(id: string): Promise<WorkflowExecution | null> {
    const execution = await this.db.queryOne<any>(
      `SELECT e.*, w.name as workflow_name, w.steps as workflow_steps
       FROM workflow_executions e
       LEFT JOIN workflow_templates w ON e.workflow_id = w.id
       WHERE e.id = ?`,
      [id]
    );

    if (!execution) {
      return null;
    }

    return this.formatExecution(execution);
  }

  async listExecutions(workflowId?: string, sessionId?: string, status?: ExecutionStatus): Promise<ExecutionListResponse> {
    let sql = 'SELECT e.*, w.name as workflow_name FROM workflow_executions e LEFT JOIN workflow_templates w ON e.workflow_id = w.id WHERE 1=1';
    const params: any[] = [];

    if (workflowId) {
      sql += ' AND e.workflow_id = ?';
      params.push(workflowId);
    }

    if (sessionId) {
      sql += ' AND e.session_id = ?';
      params.push(sessionId);
    }

    if (status) {
      sql += ' AND e.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY e.created_at DESC';

    const executions = await this.db.query<any>(sql, params);
    const total = executions.length;

    return {
      executions: executions.map((e) => this.formatExecution(e)),
      total,
    };
  }

  async updateExecutionStatus(id: string, status: ExecutionStatus, updates?: {
    current_step?: number;
    context?: ExecutionContext;
    result?: string;
    error?: string;
  }): Promise<WorkflowExecution | null> {
    const setClauses: string[] = ['status = ?'];
    const params: any[] = [status];

    if (updates?.current_step !== undefined) {
      setClauses.push('current_step = ?');
      params.push(updates.current_step);
    }

    if (updates?.context !== undefined) {
      setClauses.push('context = ?');
      params.push(JSON.stringify(updates.context));
    }

    if (updates?.result !== undefined) {
      setClauses.push('result = ?');
      params.push(updates.result);
    }

    if (updates?.error !== undefined) {
      setClauses.push('error = ?');
      params.push(updates.error);
    }

    if (status === 'completed' || status === 'failed') {
      setClauses.push('completed_at = NOW()');
    }

    params.push(id);
    await this.db.execute(
      `UPDATE workflow_executions SET ${setClauses.join(', ')} WHERE id = ?`,
      params
    );

    return this.getExecution(id);
  }

  // =====================================================
  // Execution Control
  // =====================================================

  async startExecution(id: string): Promise<WorkflowExecution | null> {
    return this.updateExecutionStatus(id, 'running');
  }

  async pauseExecution(id: string): Promise<WorkflowExecution | null> {
    return this.updateExecutionStatus(id, 'paused');
  }

  async resumeExecution(id: string): Promise<WorkflowExecution | null> {
    return this.updateExecutionStatus(id, 'running');
  }

  async completeExecution(id: string, result?: string): Promise<WorkflowExecution | null> {
    return this.updateExecutionStatus(id, 'completed', { result });
  }

  async failExecution(id: string, error: string): Promise<WorkflowExecution | null> {
    return this.updateExecutionStatus(id, 'failed', { error });
  }

  async advanceStep(id: string, stepResult?: any): Promise<WorkflowExecution | null> {
    const execution = await this.getExecution(id);
    if (!execution) {
      return null;
    }

    const workflow = await this.crud.getWorkflow(execution.workflow_id);
    if (!workflow) {
      return null;
    }

    const nextStep = execution.current_step + 1;

    // Update context with step result
    let context = execution.context || {};
    if (stepResult) {
      context = {
        ...context,
        step_results: {
          ...(context.step_results || {}),
          [`step_${execution.current_step}`]: stepResult,
        },
      };
    }

    // Check if workflow is complete
    if (nextStep >= workflow.steps.length) {
      return this.updateExecutionStatus(id, 'completed', {
        current_step: nextStep,
        context,
        result: 'Workflow completed successfully',
      });
    }

    return this.updateExecutionStatus(id, 'running', {
      current_step: nextStep,
      context,
    });
  }

  // =====================================================
  // Helper Methods
  // =====================================================

  private formatExecution(row: any): WorkflowExecution {
    let context: ExecutionContext | null = null;
    try {
      context = typeof row.context === 'string' ? JSON.parse(row.context) : row.context;
    } catch {
      context = null;
    }

    return {
      id: row.id,
      workflow_id: row.workflow_id,
      session_id: row.session_id,
      current_step: row.current_step,
      status: row.status,
      context,
      result: row.result,
      error: row.error,
      started_at: row.started_at,
      completed_at: row.completed_at,
      created_at: row.created_at,
    };
  }
}