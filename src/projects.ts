/**
 * Project Routes - 项目相关 API
 */

import { Hono } from 'hono';
import { z } from 'zod';

export const projectRoutes = new Hono();

// 创建项目
const createProjectSchema = z.object({
  name: z.string().min(1),
  workspace: z.string().min(1),
  description: z.string().optional(),
  defaultAgent: z.string().optional(),
});

projectRoutes.post('/', async (c) => {
  const projectService = c.get('projectService');
  const body = await c.req.json();

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  const { name, workspace, description, defaultAgent } = parsed.data;

  try {
    const project = await projectService.createProject(name, workspace, description, defaultAgent);
    return c.json(project, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 获取项目列表
projectRoutes.get('/', async (c) => {
  const projectService = c.get('projectService');
  const status = c.req.query('status');

  const projects = await projectService.listProjects(status);
  return c.json(projects);
});

// 获取单个项目
projectRoutes.get('/:id', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');
  const project = await projectService.getProject(id);

  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }

  // 获取统计信息
  const stats = await projectService.getProjectStats(id);

  return c.json({ ...project, stats });
});

// 更新项目
projectRoutes.put('/:id', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');
  const body = await c.req.json();

  try {
    await projectService.updateProject(id, body);
    const project = await projectService.getProject(id);
    return c.json(project);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 删除项目
projectRoutes.delete('/:id', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');

  try {
    await projectService.deleteProject(id);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// 获取项目的会话列表
projectRoutes.get('/:id/sessions', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');
  const limit = parseInt(c.req.query('limit') || '50');

  const sessions = await projectService.getProjectSessions(id, limit);
  return c.json(sessions);
});