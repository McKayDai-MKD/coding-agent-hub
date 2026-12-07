/**
 * Hono 应用配置
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

// 路由
import { agentRoutes } from './routes/agents.js';
import { sessionRoutes } from './routes/sessions.js';
import { messageRoutes } from './routes/messages.js';
import { projectRoutes } from './routes/projects.js';
import { healthRoutes } from './routes/health.js';
import { gitRoutes } from './routes/git.js';
import { permissionRoutes } from './routes/permission.js';
import { fileRoutes } from './routes/files.js';
import scheduledTasksRoutes from './routes/scheduled-tasks.js';
import configRoutes from './routes/config.js';
import { teamRoutes } from './routes/teams.js';
import { workflowRoutes } from './routes/workflows.js';

// 中间件
import { contextMiddleware } from './middleware/context.js';

// 模板
import { getHtml } from './templates/html.js';

// 创建应用
const app = new Hono();

// 中间件
app.use('*', logger());
app.use('*', cors());
app.use('*', contextMiddleware);

// 路由
app.route('/health', healthRoutes);
app.route('/api/projects', projectRoutes);
app.route('/api/agents', agentRoutes);
app.route('/api/sessions', sessionRoutes);
app.route('/api/sessions', gitRoutes);
app.route('/api/messages', messageRoutes);
app.route('/api/permission', permissionRoutes);
app.route('/api/sessions', fileRoutes);
app.route('/api/scheduled-tasks', scheduledTasksRoutes);
app.route('/api/config', configRoutes);
app.route('/api/teams', teamRoutes);
app.route('/api/workflows', workflowRoutes);

// 静态文件服务 (Web Terminal)
app.get('/', (c) => {
  return c.html(getHtml());
});

export { app };