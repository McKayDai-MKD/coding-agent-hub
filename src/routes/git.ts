/**
 * Git API Routes
 */

import { Hono } from 'hono';
import type { AppContext } from '../context.js';

export const gitRoutes = new Hono<AppContext>();

/**
 * GET /api/sessions/:id/git/status
 * 获取 Session 的 Git 状态
 */
gitRoutes.get('/:id/git/status', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');

  try {
    const status = await sessionService.getSessionGitStatus(sessionId);
    return c.json(status);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

/**
 * GET /api/sessions/:id/git/commits
 * 获取 Session 的提交历史
 */
gitRoutes.get('/:id/git/commits', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');
  const limit = parseInt(c.req.query('limit') || '50');

  try {
    const commits = await sessionService.getSessionCommits(sessionId, limit);
    return c.json({ commits });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

/**
 * GET /api/sessions/:id/git/conflicts
 * 获取 Session 的冲突列表
 */
gitRoutes.get('/:id/git/conflicts', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');
  const status = c.req.query('status');

  try {
    const conflicts = await sessionService.getSessionConflicts(sessionId, status);
    return c.json({ conflicts });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

/**
 * POST /api/sessions/:id/git/conflicts/resolve
 * 解决冲突
 */
gitRoutes.post('/:id/git/conflicts/resolve', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');

  try {
    const body = await c.req.json();
    const { file_path, strategy, content } = body;

    if (!file_path || !strategy) {
      return c.json({ error: 'file_path and strategy are required' }, 400);
    }

    if (!['ours', 'theirs', 'manual'].includes(strategy)) {
      return c.json({ error: 'Invalid strategy. Must be: ours, theirs, or manual' }, 400);
    }

    await sessionService.resolveConflict(sessionId, file_path, strategy, content);
    return c.json({ success: true, message: 'Conflict resolved' });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

/**
 * POST /api/sessions/:id/git/merge
 * 合并 Session 分支到 main
 */
gitRoutes.post('/:id/git/merge', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');

  try {
    const result = await sessionService.mergeSessionToMain(sessionId);
    return c.json(result);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

/**
 * POST /api/sessions/:id/git/commit
 * 手动提交
 */
gitRoutes.post('/:id/git/commit', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('id');

  try {
    const body = await c.req.json();
    const { message } = body;

    const commitHash = await sessionService.commitSession(sessionId, message);

    if (commitHash) {
      return c.json({ success: true, commitHash });
    } else {
      return c.json({ success: true, message: 'No changes to commit' });
    }
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});