/**
 * Project Routes - 项目相关 API
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';

export const projectRoutes = new Hono();

// 安全检查：确保路径在 workspace 内
function isPathSafe(basePath: string, targetPath: string): boolean {
  const resolvedBase = path.resolve(basePath);
  const resolvedTarget = path.resolve(basePath, targetPath);
  return resolvedTarget.startsWith(resolvedBase);
}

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
    const result = await projectService.deleteProject(id);
    return c.json({
      success: true,
      message: 'Project deleted successfully',
      deleted_sessions: result.deletedSessions
    });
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

// ============================================
// Project File Browser
// ============================================

// 列出项目 workspace 目录内容
projectRoutes.get('/:id/browse', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');
  const dirPath = c.req.query('path') || '/';

  const project = await projectService.getProject(id);
  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }

  const workspace = project.workspace || '/workspaces/' + project.name;
  const fullPath = path.join(workspace, dirPath);

  // 安全检查
  if (!isPathSafe(workspace, fullPath)) {
    return c.json({ error: 'Access denied' }, 403);
  }

  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = await Promise.all(
      entries
        .filter(entry => !entry.name.startsWith('.'))
        .map(async (entry) => {
          const itemPath = path.join(fullPath, entry.name);
          const relativePath = path.relative(workspace, itemPath);

          let size = 0;
          try {
            const stat = await fs.stat(itemPath);
            size = stat.size;
          } catch {
            // ignore
          }

          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            path: relativePath.replace(/\\/g, '/'),
            size: entry.isFile() ? size : undefined,
          };
        })
    );

    items.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });

    return c.json({
      currentPath: dirPath,
      workspace,
      items,
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return c.json({ error: 'Directory not found' }, 404);
    }
    if (error.code === 'ENOTDIR') {
      return c.json({ error: 'Not a directory' }, 400);
    }
    return c.json({ error: String(error) }, 500);
  }
});

// 读取项目 workspace 文件内容
projectRoutes.get('/:id/browse/content', async (c) => {
  const projectService = c.get('projectService');
  const id = c.req.param('id');
  const filePath = c.req.query('path');

  if (!filePath) {
    return c.json({ error: 'Path is required' }, 400);
  }

  const project = await projectService.getProject(id);
  if (!project) {
    return c.json({ error: 'Project not found' }, 404);
  }

  const workspace = project.workspace || '/workspaces/' + project.name;
  const fullPath = path.join(workspace, filePath);

  // 安全检查
  if (!isPathSafe(workspace, fullPath)) {
    return c.json({ error: 'Access denied' }, 403);
  }

  try {
    const stat = await fs.stat(fullPath);

    if (stat.isDirectory()) {
      return c.json({ error: 'Is a directory' }, 400);
    }

    // 限制文件大小 (5MB)
    if (stat.size > 5 * 1024 * 1024) {
      return c.json({ error: 'File too large (max 5MB)' }, 400);
    }

    const content = await fs.readFile(fullPath, 'utf-8');

    const ext = path.extname(fullPath).toLowerCase();
    const languageMap: Record<string, string> = {
      '.js': 'javascript',
      '.ts': 'typescript',
      '.jsx': 'javascript',
      '.tsx': 'typescript',
      '.py': 'python',
      '.json': 'json',
      '.md': 'markdown',
      '.html': 'html',
      '.css': 'css',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.sh': 'bash',
      '.sql': 'sql',
      '.go': 'go',
      '.rs': 'rust',
      '.java': 'java',
      '.c': 'c',
      '.cpp': 'cpp',
      '.h': 'c',
    };

    return c.json({
      path: filePath,
      content,
      size: stat.size,
      language: languageMap[ext] || 'plaintext',
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return c.json({ error: 'File not found' }, 404);
    }
    return c.json({ error: String(error) }, 500);
  }
});