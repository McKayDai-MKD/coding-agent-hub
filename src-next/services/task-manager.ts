/**
 * 任务状态管理器
 * 确保任务执行的可靠性和可恢复性
 */

export interface TaskState {
  id: string;
  sessionId: string;
  status: 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'timeout';
  prompt: string;
  workspace: string;
  startTime: number;
  lastHeartbeat: number;
  exitCode?: number;
  error?: string;
  retryCount: number;
  maxRetries: number;
  checkpoints: TaskCheckpoint[];
}

export interface TaskCheckpoint {
  id: string;
  timestamp: number;
  type: 'thinking' | 'content' | 'tool_use' | 'tool_result';
  data: any;
}

export class TaskManager {
  private tasks: Map<string, TaskState> = new Map();
  private heartbeatInterval: number = 30000; // 30秒心跳
  private timeoutMs: number = 600000; // 10分钟超时
  private maxRetries: number = 3;

  /**
   * 创建新任务
   */
  createTask(sessionId: string, prompt: string, workspace: string): TaskState {
    const task: TaskState = {
      id: `task_${sessionId}_${Date.now()}`,
      sessionId,
      status: 'pending',
      prompt,
      workspace,
      startTime: Date.now(),
      lastHeartbeat: Date.now(),
      retryCount: 0,
      maxRetries: this.maxRetries,
      checkpoints: []
    };
    this.tasks.set(task.id, task);
    return task;
  }

  /**
   * 获取任务状态
   */
  getTask(taskId: string): TaskState | undefined {
    return this.tasks.get(taskId);
  }

  /**
   * 获取Session的活动任务
   */
  getActiveTaskBySession(sessionId: string): TaskState | undefined {
    for (const task of this.tasks.values()) {
      if (task.sessionId === sessionId &&
          (task.status === 'running' || task.status === 'pending')) {
        return task;
      }
    }
    return undefined;
  }

  /**
   * 更新任务状态
   */
  updateTask(taskId: string, updates: Partial<TaskState>): TaskState | undefined {
    const task = this.tasks.get(taskId);
    if (!task) return undefined;

    Object.assign(task, updates);
    return task;
  }

  /**
   * 记录心跳
   */
  heartbeat(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.lastHeartbeat = Date.now();
    }
  }

  /**
   * 添加检查点（用于恢复）
   */
  addCheckpoint(taskId: string, checkpoint: TaskCheckpoint): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.checkpoints.push(checkpoint);
      // 保留最近100个检查点
      if (task.checkpoints.length > 100) {
        task.checkpoints = task.checkpoints.slice(-100);
      }
    }
  }

  /**
   * 检查任务是否超时
   */
  isTimeout(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task) return false;

    const elapsed = Date.now() - task.lastHeartbeat;
    return elapsed > this.heartbeatInterval * 2; // 两个心跳周期无响应视为超时
  }

  /**
   * 检查任务是否可以重试
   */
  canRetry(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task) return false;
    return task.retryCount < task.maxRetries;
  }

  /**
   * 增加重试计数
   */
  incrementRetry(taskId: string): number {
    const task = this.tasks.get(taskId);
    if (!task) return 0;
    task.retryCount++;
    task.status = 'pending';
    task.startTime = Date.now();
    task.lastHeartbeat = Date.now();
    return task.retryCount;
  }

  /**
   * 标记任务完成
   */
  completeTask(taskId: string, exitCode: number): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = exitCode === 0 ? 'completed' : 'failed';
      task.exitCode = exitCode;
    }
  }

  /**
   * 标记任务失败
   */
  failTask(taskId: string, error: string): void {
    const task = this.tasks.get(taskId);
    if (task) {
      task.status = 'failed';
      task.error = error;
    }
  }

  /**
   * 获取任务的恢复提示词
   */
  getRecoveryPrompt(taskId: string): string | null {
    const task = this.tasks.get(taskId);
    if (!task || task.checkpoints.length === 0) return null;

    // 找到最后一个有意义的检查点
    const lastContent = [...task.checkpoints].reverse()
      .find(cp => cp.type === 'content' || cp.type === 'thinking');

    if (!lastContent) return null;

    return `继续之前的任务。上次执行进度：
${lastContent.data}

请继续完成未完成的任务。如果已经完成，请总结已完成的工作。`;
  }

  /**
   * 清理过期任务
   */
  cleanupExpiredTasks(maxAgeMs: number = 3600000): void {
    const now = Date.now();
    for (const [id, task] of this.tasks) {
      if (task.status !== 'running' && now - task.startTime > maxAgeMs) {
        this.tasks.delete(id);
      }
    }
  }

  /**
   * 获取所有运行中的任务
   */
  getRunningTasks(): TaskState[] {
    return Array.from(this.tasks.values())
      .filter(t => t.status === 'running');
  }

  /**
   * 暂停任务
   */
  pauseTask(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task && task.status === 'running') {
      task.status = 'paused';
    }
  }

  /**
   * 恢复任务
   */
  resumeTask(taskId: string): void {
    const task = this.tasks.get(taskId);
    if (task && task.status === 'paused') {
      task.status = 'running';
      task.lastHeartbeat = Date.now();
    }
  }
}

// 单例实例
export const taskManager = new TaskManager();