/**
 * Agent Routes - 智能体相关 API
 */

import { Hono } from 'hono';

export const agentRoutes = new Hono();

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