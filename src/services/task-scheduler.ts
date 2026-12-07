/**
 * 定时任务调度器服务
 * 定期检查待执行的任务并触发执行
 */

import { scheduledTaskService } from './scheduled-task-service.js';
import { agentManager, db } from '../context.js';

class TaskScheduler {
  private intervalId: NodeJS.Timeout | null = null;
  private checkIntervalMs: number = 60000; // 每分钟检查一次
  private isRunning: boolean = false;

  /**
   * 启动调度器
   */
  start() {
    if (this.isRunning) {
      console.log('Task scheduler already running');
      return;
    }

    console.log('Starting task scheduler...');
    this.isRunning = true;

    // 立即执行一次检查
    this.checkAndExecute();

    // 设置定时检查
    this.intervalId = setInterval(() => {
      this.checkAndExecute();
    }, this.checkIntervalMs);

    console.log(`Task scheduler started, checking every ${this.checkIntervalMs / 1000} seconds`);
  }

  /**
   * 停止调度器
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('Task scheduler stopped');
  }

  /**
   * 检查并执行到期任务
   */
  private async checkAndExecute() {
    try {
      const pendingTasks = await scheduledTaskService.getPendingTasks();

      if (pendingTasks.length > 0) {
        console.log(`Found ${pendingTasks.length} pending task(s) to execute`);
      }

      for (const task of pendingTasks) {
        await this.executeTask(task);
      }
    } catch (error) {
      console.error('Error checking pending tasks:', error);
    }
  }

  /**
   * 获取项目的 workspace
   */
  private async getProjectWorkspace(projectId: string): Promise<string | null> {
    try {
      const project = await db.queryOne<any>(
        'SELECT workspace FROM projects WHERE id = ? AND deleted_at IS NULL',
        [projectId]
      );
      return project?.workspace || null;
    } catch (error) {
      console.error('Failed to get project workspace:', error);
      return null;
    }
  }

  /**
   * 执行单个任务
   */
  private async executeTask(task: any) {
    console.log(`Executing scheduled task: ${task.id} - ${task.title}`);

    try {
      const agent = agentManager.getAgent(task.agentId);

      if (!agent) {
        console.error(`Agent not found: ${task.agentId}`);
        await scheduledTaskService.recordExecution(task.id, 'failed', `Agent not found: ${task.agentId}`);
        return;
      }

      // 获取 workspace：优先使用任务设置的 workspace，否则使用项目的 workspace
      let workspace = task.workspace;
      if (!workspace && task.projectId) {
        workspace = await this.getProjectWorkspace(task.projectId);
        console.log(`Using project workspace: ${workspace}`);
      }
      if (!workspace) {
        workspace = '/workspaces';
        console.log(`Using default workspace: ${workspace}`);
      }

      let result = '';
      let hasError = false;

      for await (const event of agent.execute(task.prompt, {
        sessionId: `scheduled-${task.id}`,
        workspace: workspace,
      })) {
        if (event.type === 'stream' && event.content) {
          result += event.content;
        }
        if (event.type === 'error') {
          hasError = true;
          await scheduledTaskService.recordExecution(task.id, 'failed', event.error);
          return;
        }
      }

      await scheduledTaskService.recordExecution(
        task.id,
        hasError ? 'failed' : 'success',
        result.substring(0, 1000) // 只保存前1000字符
      );

      console.log(`Task ${task.id} executed successfully`);

    } catch (error) {
      console.error(`Failed to execute task ${task.id}:`, error);
      await scheduledTaskService.recordExecution(task.id, 'failed', String(error));
    }
  }
}

export const taskScheduler = new TaskScheduler();