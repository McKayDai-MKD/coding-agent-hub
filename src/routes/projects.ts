/**
 * Project Routes - 项目相关 API (压缩版)
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';
import type { AppContext } from '../context.js';

export const projectRoutes = new Hono<AppContext>();

const isPathSafe = (base: string, target: string) => path.resolve(base, target).startsWith(path.resolve(base));
const LANG_MAP: Record<string, string> = { '.js': 'javascript', '.ts': 'typescript', '.jsx': 'javascript', '.tsx': 'typescript', '.py': 'python', '.json': 'json', '.md': 'markdown', '.html': 'html', '.css': 'css', '.yaml': 'yaml', '.yml': 'yaml', '.sh': 'bash', '.sql': 'sql', '.go': 'go', '.rs': 'rust', '.java': 'java', '.c': 'c', '.cpp': 'cpp', '.h': 'c' };

const createProjectSchema = z.object({ name: z.string().min(1), workspace: z.string().min(1), description: z.string().optional(), defaultAgent: z.string().optional() });

projectRoutes.post('/', async (c) => {
  const parsed = createProjectSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  try { return c.json(await c.get('projectService').createProject(parsed.data.name, parsed.data.workspace, parsed.data.description, parsed.data.defaultAgent), 201); } catch (e) { return c.json({ error: String(e) }, 500); }
});

projectRoutes.get('/', async (c) => c.json(await c.get('projectService').listProjects(c.req.query('status'))));

projectRoutes.get('/:id', async (c) => {
  const p = await c.get('projectService').getProject(c.req.param('id'));
  return p ? c.json({ ...p, stats: await c.get('projectService').getProjectStats(c.req.param('id')) }) : c.json({ error: 'Project not found' }, 404);
});

projectRoutes.put('/:id', async (c) => {
  try { const svc = c.get('projectService'), id = c.req.param('id'); await svc.updateProject(id, await c.req.json()); return c.json(await svc.getProject(id)); } catch (e) { return c.json({ error: String(e) }, 500); }
});

projectRoutes.delete('/:id', async (c) => {
  try { const r = await c.get('projectService').deleteProject(c.req.param('id')); return c.json({ success: true, message: 'Project deleted successfully', deleted_sessions: r.deletedSessions }); } catch (e) { return c.json({ error: String(e) }, 500); }
});

projectRoutes.get('/:id/sessions', async (c) => c.json(await c.get('projectService').getProjectSessions(c.req.param('id'), parseInt(c.req.query('limit') || '50'))));

// Project File Browser
projectRoutes.get('/:id/browse', async (c) => {
  const p = await c.get('projectService').getProject(c.req.param('id'));
  if (!p) return c.json({ error: 'Project not found' }, 404);
  const ws = p.workspace || '/workspaces/' + p.name, dirPath = c.req.query('path') || '/', fullPath = path.join(ws, dirPath);
  if (!isPathSafe(ws, fullPath)) return c.json({ error: 'Access denied' }, 403);
  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = (await Promise.all(entries.filter(e => !e.name.startsWith('.')).map(async (e) => {
      const fp = path.join(fullPath, e.name); let size = 0; try { size = (await fs.stat(fp)).size; } catch {}
      return { name: e.name, type: e.isDirectory() ? 'directory' : 'file', path: path.relative(ws, fp).replace(/\\/g, '/'), size: e.isFile() ? size : undefined };
    }))).sort((a, b) => a.type !== b.type ? (a.type === 'directory' ? -1 : 1) : a.name.localeCompare(b.name));
    return c.json({ currentPath: dirPath, workspace: ws, items });
  } catch (e: any) { return e.code === 'ENOENT' ? c.json({ error: 'Directory not found' }, 404) : e.code === 'ENOTDIR' ? c.json({ error: 'Not a directory' }, 400) : c.json({ error: String(e) }, 500); }
});

projectRoutes.get('/:id/browse/content', async (c) => {
  const filePath = c.req.query('path'); if (!filePath) return c.json({ error: 'Path is required' }, 400);
  const p = await c.get('projectService').getProject(c.req.param('id'));
  if (!p) return c.json({ error: 'Project not found' }, 404);
  const ws = p.workspace || '/workspaces/' + p.name, fullPath = path.join(ws, filePath);
  if (!isPathSafe(ws, fullPath)) return c.json({ error: 'Access denied' }, 403);
  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) return c.json({ error: 'Is a directory' }, 400);
    if (stat.size > 5 * 1024 * 1024) return c.json({ error: 'File too large (max 5MB)' }, 400);
    const content = await fs.readFile(fullPath, 'utf-8');
    return c.json({ path: filePath, content, size: stat.size, language: LANG_MAP[path.extname(fullPath).toLowerCase()] || 'plaintext' });
  } catch (e: any) { return e.code === 'ENOENT' ? c.json({ error: 'File not found' }, 404) : c.json({ error: String(e) }, 500); }
});