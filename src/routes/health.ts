/**
 * 健康检查路由
 */

import { Hono } from 'hono';
import { db, redis } from '../context.js';

export const healthRoutes = new Hono();

healthRoutes.get('/', (c) => {
  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: {
      mysql: db ? 'connected' : 'disconnected',
      redis: redis ? 'connected' : 'disconnected',
    },
  });
});