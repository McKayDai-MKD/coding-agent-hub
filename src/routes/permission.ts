/**
 * Permission API Routes
 * 处理权限请求和响应
 */

import { Hono } from 'hono';
import type { AppContext } from '../context.js';

export const permissionRoutes = new Hono<AppContext>();

// 存储连接的 WebSocket 客户端（用于发送权限请求到前端）
const connectedClients = new Map<string, any>();

/**
 * 注册 WebSocket 客户端
 */
export function registerPermissionClient(sessionId: string, ws: any) {
  connectedClients.set(sessionId, ws);
}

/**
 * 注销 WebSocket 客户端
 */
export function unregisterPermissionClient(sessionId: string) {
  connectedClients.delete(sessionId);
}

/**
 * POST /api/permission/request
 * Agent 发送权限请求，转发给前端
 */
permissionRoutes.post('/request', async (c) => {
  const body = await c.req.json();
  const { permissionId, sessionId, toolName, toolInput } = body;

  console.log(`Permission request: ${permissionId} for ${toolName} in session ${sessionId}`);

  // 查找对应的 WebSocket 客户端
  const ws = connectedClients.get(sessionId);

  if (ws) {
    // 发送权限请求到前端
    ws.send(JSON.stringify({
      type: 'permission_request',
      permissionId,
      toolName,
      toolInput,
      sessionId,
      timestamp: Date.now()
    }));

    return c.json({ success: true, message: 'Permission request sent to client' });
  } else {
    // 没有连接的客户端，默认批准
    console.log(`No connected client for session ${sessionId}, auto-approving`);
    return c.json({ success: true, autoApproved: true });
  }
});

/**
 * POST /api/permission/response
 * 前端发送权限响应，转发给 Agent
 */
permissionRoutes.post('/response', async (c) => {
  const body = await c.req.json();
  const { permissionId, sessionId, approved, reason } = body;

  console.log(`Permission response: ${permissionId} -> ${approved ? 'approved' : 'denied'}`);

  // 转发给 Agent 容器
  try {
    const response = await fetch(`http://claude-code:3001/permission/response`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        permissionId,
        sessionId,
        approved,
        reason
      })
    });

    return c.json({ success: response.ok });
  } catch (error) {
    console.error('Failed to forward permission response:', error);
    return c.json({ success: false, error: String(error) }, 500);
  }
});

/**
 * GET /api/permission/clients
 * 查看当前连接的客户端（调试用）
 */
permissionRoutes.get('/clients', (c) => {
  const clients = Array.from(connectedClients.keys());
  return c.json({ clients, count: clients.length });
});