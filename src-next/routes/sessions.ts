/**
 * Session Routes - 会话相关 API
 */

import { Hono } from 'hono';
import { z } from 'zod';

export const sessionRoutes = new Hono();

// 创建会话
const createSessionSchema = z.object({
  agentId: z.string(),
  projectId: z.string().optional(),
  workspace: z.string().optional(),
  title: z.string().optional(),
  mbtiType: z.string().optional(),
});

sessionRoutes.post('/', async (c) => {
  const sessionService = c.get('sessionService');
  const body = await c.req.json();

  const parsed = createSessionSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  const { agentId, projectId, workspace, title, mbtiType } = parsed.data;

  try {
    const session = await sessionService.createSession(agentId, projectId, workspace, title, mbtiType);
    return c.json(session, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 获取会话列表
sessionRoutes.get('/', async (c) => {
  const sessionService = c.get('sessionService');
  const status = c.req.query('status');
  const projectId = c.req.query('projectId');
  const limit = parseInt(c.req.query('limit') || '50');

  let sessions;
  if (projectId) {
    sessions = await sessionService.listSessionsByProject(projectId, limit);
  } else {
    sessions = await sessionService.listSessions(status, limit);
  }
  return c.json(sessions);
});

// 获取单个会话
sessionRoutes.get('/:id', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');
  const session = await sessionService.getSession(id);

  if (!session) {
    return c.json({ error: 'Session not found' }, 404);
  }

  return c.json(session);
});

// 更新会话
sessionRoutes.put('/:id', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');
  const body = await c.req.json();

  try {
    await sessionService.updateSession(id, body);
    const session = await sessionService.getSession(id);
    return c.json(session);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 完成会话
sessionRoutes.post('/:id/complete', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');

  try {
    await sessionService.completeSession(id);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 获取会话消息
sessionRoutes.get('/:id/messages', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');
  const limit = parseInt(c.req.query('limit') || '100');

  const messages = await sessionService.getMessages(id, limit);
  return c.json(messages);
});

// 获取文件变更
sessionRoutes.get('/:id/files', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');

  const files = await sessionService.getFileChanges(id);
  return c.json(files);
});

// 删除会话
sessionRoutes.delete('/:id', async (c) => {
  const sessionService = c.get('sessionService');
  const id = c.req.param('id');

  try {
    await sessionService.deleteSession(id);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});