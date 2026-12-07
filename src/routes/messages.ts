/**
 * Message Routes - 消息相关 API
 */

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppContext } from '../context.js';

export const messageRoutes = new Hono<AppContext>();

// 添加消息
const addMessageSchema = z.object({
  role: z.enum(['user', 'agent', 'system', 'tool']),
  content: z.string(),
  toolName: z.string().optional(),
  toolArgs: z.any().optional(),
  toolResult: z.string().optional(),
});

messageRoutes.post('/:sessionId', async (c) => {
  const sessionService = c.get('sessionService');
  const sessionId = c.req.param('sessionId');
  const body = await c.req.json();

  const parsed = addMessageSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  const { role, content, toolName, toolArgs, toolResult } = parsed.data;

  try {
    const messageId = await sessionService.addMessage(
      sessionId,
      role,
      content,
      toolName,
      toolArgs,
      toolResult
    );
    return c.json({ id: messageId }, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});