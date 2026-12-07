/**
 * 定时任务 API 路由
 */

import { Hono } from 'hono';
import { scheduledTaskService } from '../services/scheduled-task-service.js';
import { agentManager, db } from '../context.js';
import { browseWorkspace, browseWorkspaceContent } from '../utils/workspace-browser.js';

const app = new Hono();

// 获取所有定时任务
app.get('/', async (c) => {
  try {
    return c.json(await scheduledTaskService.getAllTasks());
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 获取单个定时任务
app.get('/:id', async (c) => {
  try {
    const task = await scheduledTaskService.getTask(c.req.param('id'));
    return task ? c.json(task) : c.json({ error: 'Task not found' }, 404);
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 创建定时任务
app.post('/', async (c) => {
  try {
    const { title, prompt, systemPrompt, projectId, agentId, schedule } = await c.req.json();
    if (!title || !prompt || !projectId || !agentId || !schedule) {
      return c.json({ error: 'Missing required fields' }, 400);
    }
    const project = await db.queryOne<any>('SELECT workspace FROM projects WHERE id = ? AND status != "deleted"', [projectId]);
    if (!project) return c.json({ error: 'Project not found' }, 404);
    return c.json(await scheduledTaskService.createTask({ title, prompt, systemPrompt, projectId, workspace: project.workspace, agentId, schedule }), 201);
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 更新任务状态
app.patch('/:id/status', async (c) => {
  try {
    return c.json(await scheduledTaskService.updateTaskStatus(c.req.param('id'), (await c.req.json()).status));
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 更新任务
app.put('/:id', async (c) => {
  try {
    const taskId = c.req.param('id');
    const { title, prompt, systemPrompt, projectId, agentId, schedule } = await c.req.json();
    let workspace;
    if (projectId) {
      const project = await db.queryOne<any>('SELECT workspace FROM projects WHERE id = ? AND status != "deleted"', [projectId]);
      if (!project) return c.json({ error: 'Project not found' }, 404);
      workspace = project.workspace;
    }
    const task = await scheduledTaskService.updateTask(taskId, { title, prompt, systemPrompt, projectId, workspace, agentId, schedule });
    return task ? c.json(task) : c.json({ error: 'Task not found' }, 404);
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 立即执行任务
app.post('/:id/run', async (c) => {
  try {
    const taskId = c.req.param('id');
    const task = await scheduledTaskService.getTask(taskId);
    if (!task) return c.json({ error: 'Task not found' }, 404);
    if (!agentManager.getAgent(task.agentId)) return c.json({ error: 'Agent not found' }, 400);

    const historyId = `eh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    await db.query('INSERT INTO task_execution_history (id, scheduled_task_id, executed_at, status, result, duration) VALUES (?, ?, NOW(), "pending", NULL, 0)', [historyId, taskId]);
    await db.query('UPDATE scheduled_tasks SET last_execution = NOW(), execution_count = execution_count + 1, updated_at = NOW() WHERE id = ?', [taskId]);
    executeTaskAsync(task, historyId).catch(console.error);
    return c.json({ success: true, status: 'pending', historyId, message: '任务已开始执行', timestamp: new Date().toISOString() });
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 删除任务
app.delete('/:id', async (c) => {
  try {
    await scheduledTaskService.deleteTask(c.req.param('id'));
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 清空执行历史
app.delete('/:id/history', async (c) => {
  try {
    await db.query('DELETE FROM task_execution_history WHERE scheduled_task_id = ?', [c.req.param('id')]);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 删除单条执行历史
app.delete('/:id/history/:historyId', async (c) => {
  try {
    await db.query('DELETE FROM task_execution_history WHERE id = ? AND scheduled_task_id = ?', [c.req.param('historyId'), c.req.param('id')]);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: getErrorMessage(error) }, 500);
  }
});

// 浏览任务工作空间文件
app.get('/:id/workspace/browse', async (c) => {
  const task = await scheduledTaskService.getTask(c.req.param('id'));
  if (!task) return c.json({ error: 'Task not found' }, 404);
  return browseWorkspace(c, task.workspace || '/workspaces', c.req.query('path') || '/');
});

// 查看任务工作空间文件内容
app.get('/:id/workspace/browse/content', async (c) => {
  const task = await scheduledTaskService.getTask(c.req.param('id'));
  if (!task) return c.json({ error: 'Task not found' }, 404);
  return browseWorkspaceContent(c, task.workspace || '/workspaces', c.req.query('path'));
});

// Helper functions
function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

async function getProjectWorkspace(projectId: string): Promise<string | null> {
  try {
    const project = await db.queryOne<any>('SELECT workspace FROM projects WHERE id = ? AND deleted_at IS NULL', [projectId]);
    return project?.workspace || null;
  } catch {
    return null;
  }
}

async function executeTaskAsync(task: any, historyId?: string) {
  try {
    const agent = agentManager.getAgent(task.agentId);
    if (!agent) return updateExecutionHistory(historyId, 'failed', 'Agent not found');

    let workspace = task.workspace || (task.projectId && await getProjectWorkspace(task.projectId)) || '/workspaces';
    const fullPrompt = task.systemPrompt ? `${task.systemPrompt}\n\n---\n\n**任务指令：**\n${task.prompt}` : task.prompt;
    let result = '';
    for await (const event of agent.execute(fullPrompt, { sessionId: `scheduled-${task.id}`, workspace })) {
      if (event.type === 'stream' && event.content) result += event.content;
      if (event.type === 'error') return updateExecutionHistory(historyId, 'failed', event.error);
    }
    await updateExecutionHistory(historyId, 'success', result);
  } catch (error) {
    await updateExecutionHistory(historyId, 'failed', String(error));
  }
}

async function updateExecutionHistory(historyId: string | undefined, status: string, result?: string) {
  if (!historyId) return;
  try {
    await db.query('UPDATE task_execution_history SET status = ?, result = ? WHERE id = ?', [status, result || null, historyId]);
  } catch (error) {
    console.error('Failed to update execution history:', error);
  }
}

export default app;