/**
 * 定时任务服务 (压缩版)
 */

import { db } from '../context.js';
import { calculateNextExecution } from './scheduler.js';
import type { ScheduledTask, ScheduleConfig, ExecutionHistory } from './scheduler.js';

class ScheduledTaskService {
  async getAllTasks(): Promise<ScheduledTask[]> {
    try {
      const rows = await db.query('SELECT id, title, prompt, system_prompt, project_id, workspace, agent_id, schedule, status, last_execution, last_result, next_execution, execution_count, created_at, updated_at FROM scheduled_tasks WHERE deleted_at IS NULL ORDER BY next_execution ASC');
      return rows.map((r: any) => this.mapRowToTask(r));
    } catch { return []; }
  }

  async getTask(id: string): Promise<ScheduledTask | null> {
    const rows = await db.query('SELECT st.*, p.workspace as project_workspace FROM scheduled_tasks st LEFT JOIN projects p ON st.project_id = p.id WHERE st.id = ? AND st.deleted_at IS NULL', [id]);
    if (!rows.length) return null;
    const task = this.mapRowToTask(rows[0]);
    if (!task.workspace && rows[0].project_workspace) task.workspace = rows[0].project_workspace;
    (task as any).executionHistory = await this.getExecutionHistory(id);
    return task;
  }

  async createTask(data: { title: string; prompt: string; systemPrompt?: string; projectId: string; workspace: string; agentId: string; schedule: ScheduleConfig }): Promise<ScheduledTask> {
    const id = `st_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const next = calculateNextExecution(data.schedule);
    await db.query('INSERT INTO scheduled_tasks (id, title, prompt, system_prompt, project_id, workspace, agent_id, schedule, status, next_execution, execution_count, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, "active", ?, 0, NOW(), NOW())', [id, data.title, data.prompt, data.systemPrompt || null, data.projectId, data.workspace, data.agentId, JSON.stringify(data.schedule), next]);
    return this.getTask(id) as Promise<ScheduledTask>;
  }

  async updateTaskStatus(id: string, status: 'active' | 'paused' | 'completed' | 'failed'): Promise<ScheduledTask | null> {
    await db.query('UPDATE scheduled_tasks SET status = ?, updated_at = NOW() WHERE id = ?', [status, id]);
    return this.getTask(id);
  }

  async updateTask(id: string, data: { title?: string; prompt?: string; systemPrompt?: string; projectId?: string; workspace?: string; agentId?: string; schedule?: ScheduleConfig }): Promise<ScheduledTask | null> {
    const updates: string[] = [], values: any[] = [];
    const fields = { title: data.title, prompt: data.prompt, system_prompt: data.systemPrompt, project_id: data.projectId, workspace: data.workspace, agent_id: data.agentId };
    for (const [k, v] of Object.entries(fields)) if (v !== undefined) { updates.push(`${k} = ?`); values.push(v); }
    if (data.schedule) { updates.push('schedule = ?', 'next_execution = ?'); values.push(JSON.stringify(data.schedule), calculateNextExecution(data.schedule)); }
    if (!updates.length) return this.getTask(id);
    updates.push('updated_at = NOW()'); values.push(id);
    await db.query(`UPDATE scheduled_tasks SET ${updates.join(', ')} WHERE id = ?`, values);
    return this.getTask(id);
  }

  async recordExecution(taskId: string, status: 'success' | 'failed' | 'timeout', result?: string): Promise<void> {
    const hid = `eh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await db.query('INSERT INTO task_execution_history (id, scheduled_task_id, executed_at, status, result, duration) VALUES (?, ?, NOW(), ?, ?, 0)', [hid, taskId, status, result || null]);
    await db.query('UPDATE scheduled_tasks SET last_execution = NOW(), last_result = ?, execution_count = execution_count + 1, updated_at = NOW() WHERE id = ?', [status, taskId]);
    const task = await this.getTask(taskId);
    if (task?.schedule) await db.query('UPDATE scheduled_tasks SET next_execution = ? WHERE id = ?', [calculateNextExecution(task.schedule), taskId]);
  }

  async getExecutionHistory(taskId: string): Promise<ExecutionHistory[]> {
    const rows = await db.query('SELECT id, scheduled_task_id, executed_at, status, result, duration FROM task_execution_history WHERE scheduled_task_id = ? ORDER BY executed_at DESC LIMIT 20', [taskId]);
    return rows.map((r: any) => ({ id: r.id, scheduledTaskId: r.scheduled_task_id, executedAt: r.executed_at, status: r.status, result: r.result, duration: r.duration }));
  }

  async deleteTask(id: string): Promise<void> {
    await db.query('UPDATE scheduled_tasks SET deleted_at = NOW() WHERE id = ?', [id]);
  }

  async getPendingTasks(): Promise<ScheduledTask[]> {
    const rows = await db.query('SELECT id, title, prompt, system_prompt, project_id, workspace, agent_id, schedule, status, last_execution, last_result, next_execution, execution_count, created_at, updated_at FROM scheduled_tasks WHERE deleted_at IS NULL AND status = "active" AND next_execution <= NOW()');
    return rows.map(this.mapRowToTask);
  }

  private mapRowToTask(r: any): ScheduledTask {
    let schedule = r.schedule || { type: 'once', enabled: true };
    if (typeof schedule === 'string') try { schedule = JSON.parse(schedule); } catch { schedule = { type: 'once', enabled: true }; }
    return { id: r.id, sessionId: r.id, projectId: r.project_id, workspace: r.workspace, agentId: r.agent_id, title: r.title, prompt: r.prompt, systemPrompt: r.system_prompt, schedule, status: r.status, lastExecution: r.last_execution, lastResult: r.last_result, nextExecution: r.next_execution, executionCount: r.execution_count, createdAt: r.created_at, updatedAt: r.updated_at };
  }
}

export const scheduledTaskService = new ScheduledTaskService();