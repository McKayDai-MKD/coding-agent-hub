/**
 * 定时任务服务
 */

import { db } from '../context.js';
import { calculateNextExecution } from './scheduler.js';
import type { ScheduledTask, ScheduleConfig, ExecutionHistory } from './scheduler.js';

class ScheduledTaskService {
  /**
   * 获取所有任务
   */
  async getAllTasks(): Promise<ScheduledTask[]> {
    const rows = await db.query(`
      SELECT id, title, prompt, project_id, workspace, agent_id, schedule,
             status, last_execution, last_result, next_execution,
             execution_count, created_at, updated_at
      FROM scheduled_tasks
      WHERE deleted_at IS NULL
      ORDER BY next_execution ASC
    `);

    return rows.map(this.mapRowToTask);
  }

  /**
   * 获取单个任务
   */
  async getTask(id: string): Promise<ScheduledTask | null> {
    const rows = await db.query(`
      SELECT id, title, prompt, project_id, workspace, agent_id, schedule,
             status, last_execution, last_result, next_execution,
             execution_count, created_at, updated_at
      FROM scheduled_tasks
      WHERE id = ? AND deleted_at IS NULL
    `, [id]);

    if (rows.length === 0) return null;

    const task = this.mapRowToTask(rows[0]);

    // 获取执行历史
    const history = await this.getExecutionHistory(id);
    (task as any).executionHistory = history;

    return task;
  }

  /**
   * 创建任务
   */
  async createTask(data: {
    title: string;
    prompt: string;
    projectId: string;
    workspace: string;
    agentId: string;
    schedule: ScheduleConfig;
  }): Promise<ScheduledTask> {
    const id = `st_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const scheduleJson = JSON.stringify(data.schedule);
    const nextExecution = calculateNextExecution(data.schedule);

    await db.query(`
      INSERT INTO scheduled_tasks
      (id, title, prompt, project_id, workspace, agent_id, schedule, status, next_execution, execution_count, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, NOW(), NOW())
    `, [id, data.title, data.prompt, data.projectId, data.workspace, data.agentId, scheduleJson, nextExecution]);

    return this.getTask(id) as Promise<ScheduledTask>;
  }

  /**
   * 更新任务状态
   */
  async updateTaskStatus(id: string, status: 'active' | 'paused' | 'completed' | 'failed'): Promise<ScheduledTask | null> {
    await db.query(`
      UPDATE scheduled_tasks
      SET status = ?, updated_at = NOW()
      WHERE id = ?
    `, [status, id]);

    return this.getTask(id);
  }

  /**
   * 更新任务
   */
  async updateTask(id: string, data: {
    title?: string;
    prompt?: string;
    projectId?: string;
    workspace?: string;
    agentId?: string;
    schedule?: ScheduleConfig;
  }): Promise<ScheduledTask | null> {
    const updates: string[] = [];
    const values: any[] = [];

    if (data.title !== undefined) {
      updates.push('title = ?');
      values.push(data.title);
    }
    if (data.prompt !== undefined) {
      updates.push('prompt = ?');
      values.push(data.prompt);
    }
    if (data.projectId !== undefined) {
      updates.push('project_id = ?');
      values.push(data.projectId);
    }
    if (data.workspace !== undefined) {
      updates.push('workspace = ?');
      values.push(data.workspace);
    }
    if (data.agentId !== undefined) {
      updates.push('agent_id = ?');
      values.push(data.agentId);
    }
    if (data.schedule !== undefined) {
      updates.push('schedule = ?');
      values.push(JSON.stringify(data.schedule));
      // 重新计算下次执行时间
      const nextExecution = calculateNextExecution(data.schedule);
      updates.push('next_execution = ?');
      values.push(nextExecution);
    }

    if (updates.length === 0) {
      return this.getTask(id);
    }

    updates.push('updated_at = NOW()');
    values.push(id);

    await db.query(`
      UPDATE scheduled_tasks
      SET ${updates.join(', ')}
      WHERE id = ?
    `, values);

    return this.getTask(id);
  }

  /**
   * 记录执行
   */
  async recordExecution(taskId: string, status: 'success' | 'failed' | 'timeout', result?: string): Promise<void> {
    const historyId = `eh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    await db.query(`
      INSERT INTO task_execution_history
      (id, scheduled_task_id, executed_at, status, result, duration)
      VALUES (?, ?, NOW(), ?, ?, 0)
    `, [historyId, taskId, status, result || null]);

    // 更新任务状态
    await db.query(`
      UPDATE scheduled_tasks
      SET last_execution = NOW(),
          last_result = ?,
          execution_count = execution_count + 1,
          updated_at = NOW()
      WHERE id = ?
    `, [status, taskId]);

    // 计算下次执行时间
    const task = await this.getTask(taskId);
    if (task && task.schedule) {
      const nextExecution = calculateNextExecution(task.schedule);
      await db.query(`
        UPDATE scheduled_tasks
        SET next_execution = ?
        WHERE id = ?
      `, [nextExecution, taskId]);
    }
  }

  /**
   * 获取执行历史
   */
  async getExecutionHistory(taskId: string): Promise<ExecutionHistory[]> {
    const rows = await db.query(`
      SELECT id, scheduled_task_id, executed_at, status, result, duration
      FROM task_execution_history
      WHERE scheduled_task_id = ?
      ORDER BY executed_at DESC
      LIMIT 20
    `, [taskId]);

    return rows.map((row: any) => ({
      id: row.id,
      scheduledTaskId: row.scheduled_task_id,
      executedAt: row.executed_at,
      status: row.status,
      result: row.result,
      duration: row.duration
    }));
  }

  /**
   * 删除任务
   */
  async deleteTask(id: string): Promise<void> {
    await db.query(`
      UPDATE scheduled_tasks
      SET deleted_at = NOW()
      WHERE id = ?
    `, [id]);
  }

  /**
   * 获取待执行的任务
   */
  async getPendingTasks(): Promise<ScheduledTask[]> {
    const rows = await db.query(`
      SELECT id, title, prompt, project_id, workspace, agent_id, schedule,
             status, last_execution, last_result, next_execution,
             execution_count, created_at, updated_at
      FROM scheduled_tasks
      WHERE deleted_at IS NULL
        AND status = 'active'
        AND next_execution <= NOW()
    `);

    return rows.map(this.mapRowToTask);
  }

  /**
   * 映射数据库行到任务对象
   */
  private mapRowToTask(row: any): ScheduledTask {
    // MySQL JSON 类型可能返回对象或字符串，需要兼容处理
    let schedule = row.schedule;
    if (typeof schedule === 'string') {
      try {
        schedule = JSON.parse(schedule);
      } catch (e) {
        console.error('Failed to parse schedule:', schedule);
        schedule = { type: 'once', enabled: true };
      }
    }

    return {
      id: row.id,
      sessionId: row.id, // 复用session概念
      projectId: row.project_id,
      workspace: row.workspace,
      title: row.title,
      prompt: row.prompt,
      schedule,
      status: row.status,
      lastExecution: row.last_execution,
      lastResult: row.last_result,
      nextExecution: row.next_execution,
      executionCount: row.execution_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export const scheduledTaskService = new ScheduledTaskService();