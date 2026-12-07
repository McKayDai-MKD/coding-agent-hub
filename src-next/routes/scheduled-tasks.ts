/**
 * 定时任务 API 路由
 */

import { Hono } from 'hono';
import { scheduledTaskService } from '../services/scheduled-task-service.js';
import { agentManager, db } from '../context.js';

const app = new Hono();

// 获取所有定时任务
app.get('/', async (c) => {
  try {
    const tasks = await scheduledTaskService.getAllTasks();
    return c.json(tasks);
  } catch (error) {
    console.error('Get scheduled tasks error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 获取单个定时任务
app.get('/:id', async (c) => {
  try {
    const task = await scheduledTaskService.getTask(c.req.param('id'));
    if (!task) {
      return c.json({ error: 'Task not found' }, 404);
    }
    return c.json(task);
  } catch (error) {
    console.error('Get scheduled task error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 创建定时任务
app.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { title, prompt, projectId, agentId, schedule } = body;

    if (!title || !prompt || !projectId || !agentId || !schedule) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // 获取项目的 workspace
    const project = await db.queryOne<any>(
      'SELECT workspace FROM projects WHERE id = ? AND status != "deleted"',
      [projectId]
    );

    if (!project) {
      return c.json({ error: 'Project not found' }, 404);
    }

    const task = await scheduledTaskService.createTask({
      title,
      prompt,
      projectId,
      workspace: project.workspace,
      agentId,
      schedule,
    });

    return c.json(task, 201);
  } catch (error) {
    console.error('Create scheduled task error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 更新任务状态
app.patch('/:id/status', async (c) => {
  try {
    const { status } = await c.req.json();
    const task = await scheduledTaskService.updateTaskStatus(
      c.req.param('id'),
      status
    );
    return c.json(task);
  } catch (error) {
    console.error('Update task status error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 更新任务
app.put('/:id', async (c) => {
  try {
    const taskId = c.req.param('id');
    const body = await c.req.json();
    const { title, prompt, projectId, agentId, schedule } = body;

    // 获取 workspace
    let workspace = undefined;
    if (projectId) {
      const project = await db.queryOne<any>(
        'SELECT workspace FROM projects WHERE id = ? AND status != "deleted"',
        [projectId]
      );
      if (!project) {
        return c.json({ error: 'Project not found' }, 404);
      }
      workspace = project.workspace;
    }

    const task = await scheduledTaskService.updateTask(taskId, {
      title,
      prompt,
      projectId,
      workspace,
      agentId,
      schedule,
    });

    if (!task) {
      return c.json({ error: 'Task not found' }, 404);
    }

    return c.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 立即执行任务
app.post('/:id/run', async (c) => {
  try {
    const taskId = c.req.param('id');
    const task = await scheduledTaskService.getTask(taskId);

    if (!task) {
      return c.json({ error: 'Task not found' }, 404);
    }

    // 触发任务执行（异步）
    executeTaskAsync(task);

    return c.json({ message: 'Task triggered' });
  } catch (error) {
    console.error('Run task error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 删除任务
app.delete('/:id', async (c) => {
  try {
    await scheduledTaskService.deleteTask(c.req.param('id'));
    return c.json({ success: true });
  } catch (error) {
    console.error('Delete task error:', error);
    const message = error instanceof Error ? error.message : String(error);
    return c.json({ error: message }, 500);
  }
});

// 异步执行任务
async function executeTaskAsync(task: any) {
  try {
    const agent = agentManager.getAgent(task.agentId);
    if (!agent) {
      await scheduledTaskService.recordExecution(task.id, 'failed', 'Agent not found');
      return;
    }

    let result = '';
    for await (const event of agent.execute(task.prompt, {
      sessionId: `scheduled-${task.id}`,
      workspace: task.workspace,
    })) {
      if (event.type === 'stream' && event.content) {
        result += event.content;
      }
      if (event.type === 'error') {
        await scheduledTaskService.recordExecution(task.id, 'failed', event.error);
        return;
      }
    }

    await scheduledTaskService.recordExecution(task.id, 'success', result);
  } catch (error) {
    await scheduledTaskService.recordExecution(task.id, 'failed', String(error));
  }
}

export default app;