/**
 * Agent Routes - 智能体相关 API
 */

import { Hono } from 'hono';
import { db } from '../context.js';
import type { AppContext } from '../context.js';

export const agentRoutes = new Hono<AppContext>();

// 获取所有智能体
agentRoutes.get('/', async (c) => {
  const agentManager = c.get('agentManager');
  const agents = await agentManager.listAgents();
  return c.json(agents);
});

// 获取单个智能体
agentRoutes.get('/:id', async (c) => {
  const agentManager = c.get('agentManager');
  const id = c.req.param('id');
  const agent = await agentManager.getAgentInfo(id);

  if (!agent) {
    return c.json({ error: 'Agent not found' }, 404);
  }

  return c.json(agent);
});

// 获取智能体状态
agentRoutes.get('/:id/status', async (c) => {
  const agentManager = c.get('agentManager');
  const id = c.req.param('id');
  const agent = await agentManager.getAgentInfo(id);

  if (!agent) {
    return c.json({ error: 'Agent not found' }, 404);
  }

  return c.json({
    id: agent.id,
    status: agent.status,
    lastHeartbeat: agent.last_heartbeat,
  });
});

// 创建智能体配置
agentRoutes.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { id, name, config } = body;

    if (!id) {
      return c.json({ error: 'Agent ID is required' }, 400);
    }

    // Check if already exists
    const existing = await db.queryOne<any>(
      'SELECT id FROM agents WHERE id = ?',
      [id]
    );

    if (existing) {
      return c.json({ error: 'Agent already exists' }, 400);
    }

    await db.execute(
      'INSERT INTO agents (id, name, config, status) VALUES (?, ?, ?, "idle")',
      [id, name || id, JSON.stringify(config || {})]
    );

    return c.json({ success: true, id });
  } catch (error) {
    console.error('Create agent error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 更新智能体配置
agentRoutes.put('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const { name, config } = body;

    const existing = await db.queryOne<any>(
      'SELECT id FROM agents WHERE id = ?',
      [id]
    );

    if (!existing) {
      return c.json({ error: 'Agent not found' }, 404);
    }

    await db.execute(
      'UPDATE agents SET name = ?, config = ?, updated_at = NOW() WHERE id = ?',
      [name || existing.name, JSON.stringify(config || {}), id]
    );

    return c.json({ success: true });
  } catch (error) {
    console.error('Update agent error:', error);
    return c.json({ error: String(error) }, 500);
  }
});