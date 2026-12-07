/**
 * 上下文注入中间件
 */

import type { Context, Next } from 'hono';
import { db, redis, agentManager, sessionService, projectService, gitService, teamService, workflowService, messageRouter } from '../context.js';

export async function contextMiddleware(c: Context, next: Next) {
  c.set('db', db as any);
  c.set('redis', redis as any);
  c.set('agentManager', agentManager as any);
  c.set('sessionService', sessionService as any);
  c.set('projectService', projectService as any);
  c.set('gitService', gitService as any);
  c.set('teamService', teamService as any);
  c.set('workflowService', workflowService as any);
  c.set('messageRouter', messageRouter as any);
  await next();
}