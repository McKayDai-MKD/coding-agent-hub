/**
 * 定时任务调度器服务
 * 定期检查待执行的任务并触发执行
 */

import { scheduledTaskService } from './scheduled-task-service.js';
import { agentManager } from '../context.js';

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
   * 执行单个任务
   */
  private async executeTask(task: any) {
    console.log(`Executing scheduled task: ${task.id} - ${task.title}`);

    try {
      const agent = agentManager.getAgent(task.agent_id);

      if (!agent) {
        console.error(`Agent not found: ${task.agent_id}`);
        await scheduledTaskService.recordExecution(task.id, 'failed', `Agent not found: ${task.agent_id}`);
        return;
      }

      let result = '';
      let hasError = false;

      for await (const event of agent.execute(task.prompt, {
        sessionId: `scheduled-${task.id}`,
        workspace: task.workspace,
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