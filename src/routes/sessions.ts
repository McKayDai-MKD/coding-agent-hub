/**
 * Session Routes - 会话相关 API (压缩版)
 */

import { Hono } from 'hono';
import { z } from 'zod';
import { promises as fs } from 'fs';
import path from 'path';
import type { AppContext } from '../context.js';

export const sessionRoutes = new Hono<AppContext>();

const isPathSafe = (base: string, target: string) => path.resolve(base, target).startsWith(path.resolve(base));
const LANG_MAP: Record<string, string> = { '.js': 'javascript', '.ts': 'typescript', '.jsx': 'javascript', '.tsx': 'typescript', '.py': 'python', '.json': 'json', '.md': 'markdown', '.html': 'html', '.css': 'css', '.yaml': 'yaml', '.yml': 'yaml', '.sh': 'bash', '.sql': 'sql', '.go': 'go', '.rs': 'rust', '.java': 'java', '.c': 'c', '.cpp': 'cpp', '.h': 'c', '.txt': 'plaintext' };

const createSessionSchema = z.object({
  agentId: z.string(),
  projectId: z.string().optional(),
  workspace: z.string().optional(),
  title: z.string().optional(),
  mbtiType: z.string().optional(),
  teamId: z.string().optional(),
  workflowId: z.string().optional(),
  executionMode: z.enum(['single', 'team', 'workflow']).optional()
});

sessionRoutes.post('/', async (c) => {
  const sessionService = c.get('sessionService');
  const parsed = createSessionSchema.safeParse(await c.req.json());
  if (!parsed.success) return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  try {
    return c.json(await sessionService.createSession(
      parsed.data.agentId,
      parsed.data.projectId,
      parsed.data.workspace,
      parsed.data.title,
      parsed.data.mbtiType,
      parsed.data.teamId,
      parsed.data.workflowId,
      parsed.data.executionMode
    ), 201);
  } catch (e) { return c.json({ error: String(e) }, 500); }
});

sessionRoutes.get('/', async (c) => {
  const sessionService = c.get('sessionService');
  const projectId = c.req.query('projectId'), limit = parseInt(c.req.query('limit') || '50');
  return c.json(projectId ? await sessionService.listSessionsByProject(projectId, limit) : await sessionService.listSessions(c.req.query('status'), limit));
});

sessionRoutes.get('/:id', async (c) => {
  const session = await c.get('sessionService').getSession(c.req.param('id'));
  return session ? c.json(session) : c.json({ error: 'Session not found' }, 404);
});

sessionRoutes.put('/:id', async (c) => {
  const svc = c.get('sessionService'), id = c.req.param('id');
  try { await svc.updateSession(id, await c.req.json()); return c.json(await svc.getSession(id)); } catch (e) { return c.json({ error: String(e) }, 500); }
});

sessionRoutes.post('/:id/complete', async (c) => {
  try { await c.get('sessionService').completeSession(c.req.param('id')); return c.json({ success: true }); } catch (e) { return c.json({ error: String(e) }, 500); }
});

sessionRoutes.get('/:id/messages', async (c) => c.json(await c.get('sessionService').getMessages(c.req.param('id'), parseInt(c.req.query('limit') || '100'))));

sessionRoutes.get('/:id/files', async (c) => c.json(await c.get('sessionService').getFileChanges(c.req.param('id'))));

sessionRoutes.delete('/:id', async (c) => {
  try { await c.get('sessionService').deleteSession(c.req.param('id')); return c.json({ success: true }); } catch (e) { return c.json({ error: String(e) }, 500); }
});

// Team status endpoint
sessionRoutes.get('/:id/team', async (c) => {
  const sessionService = c.get('sessionService');
  const teamService = c.get('teamService');
  const messageRouter = c.get('messageRouter');
  const id = c.req.param('id');

  const session = await sessionService.getSession(id);
  if (!session) return c.json({ error: 'Session not found' }, 404);

  if (!session.team_id) {
    return c.json({ error: 'Session is not in team mode' }, 400);
  }

  const team = await teamService.getTeam(session.team_id);
  if (!team) return c.json({ error: 'Team not found' }, 404);

  const roles = await teamService.listRoles(session.team_id);
  const messages = await messageRouter.listMessages(id);

  return c.json({
    team,
    roles,
    messages,
    execution_mode: session.execution_mode,
  });
});

// Agent messages endpoint
sessionRoutes.get('/:id/agent-messages', async (c) => {
  const messageRouter = c.get('messageRouter');
  const id = c.req.param('id');

  const messages = await messageRouter.listMessages(id, {
    limit: parseInt(c.req.query('limit') || '100'),
  });

  return c.json({ messages });
});

// Session File Browser
sessionRoutes.get('/:id/browse', async (c) => {
  const session = await c.get('sessionService').getSession(c.req.param('id'));
  if (!session) return c.json({ error: 'Session not found' }, 404);
  const ws = session.workspace || '/workspaces/default', dirPath = c.req.query('path') || '/', fullPath = path.join(ws, dirPath);
  if (!isPathSafe(ws, fullPath)) return c.json({ error: 'Access denied' }, 403);
  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = (await Promise.all(entries.filter(e => !e.name.startsWith('.')).map(async (e) => {
      const p = path.join(fullPath, e.name); let size = 0; try { size = (await fs.stat(p)).size; } catch {}
      return { name: e.name, type: e.isDirectory() ? 'directory' : 'file', path: path.relative(ws, p).replace(/\\/g, '/'), size: e.isFile() ? size : undefined };
    }))).sort((a, b) => a.type !== b.type ? (a.type === 'directory' ? -1 : 1) : a.name.localeCompare(b.name));
    return c.json({ currentPath: dirPath, workspace: ws, items });
  } catch (e: any) { return e.code === 'ENOENT' ? c.json({ error: 'Directory not found' }, 404) : e.code === 'ENOTDIR' ? c.json({ error: 'Not a directory' }, 400) : c.json({ error: String(e) }, 500); }
});

sessionRoutes.get('/:id/browse/content', async (c) => {
  const filePath = c.req.query('path'); if (!filePath) return c.json({ error: 'Path is required' }, 400);
  const session = await c.get('sessionService').getSession(c.req.param('id'));
  if (!session) return c.json({ error: 'Session not found' }, 404);
  const ws = session.workspace || '/workspaces/default', fullPath = path.join(ws, filePath);
  if (!isPathSafe(ws, fullPath)) return c.json({ error: 'Access denied' }, 403);
  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) return c.json({ error: 'Is a directory' }, 400);
    if (stat.size > 5 * 1024 * 1024) return c.json({ error: 'File too large (max 5MB)' }, 400);
    const content = await fs.readFile(fullPath, 'utf-8');
    return c.json({ path: filePath, content, size: stat.size, language: LANG_MAP[path.extname(fullPath).toLowerCase()] || 'plaintext' });
  } catch (e: any) { return e.code === 'ENOENT' ? c.json({ error: 'File not found' }, 404) : c.json({ error: String(e) }, 500); }
});