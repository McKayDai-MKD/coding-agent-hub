/**
 * 服务器初始化和启动
 */

import { v4 as uuidv4 } from 'uuid';
import { app } from './app.js';
import { setInstances } from './context.js';
import { handleWebSocketMessage } from './websocket/handler.js';

// 服务
import { Database } from './services/database.js';
import { RedisService } from './services/redis.js';
import { AgentManager } from './services/agent-manager.js';
import { SessionService } from './services/session.js';
import { ProjectService } from './services/project.js';
import { GitService } from './services/git.js';
import { TeamService } from './services/team/index.js';
import { WorkflowService } from './services/workflow/index.js';
import { AgentMessageRouter } from './services/agent-router.js';

export async function startServer() {
  console.log('Initializing Agent Hub...');

  // 初始化服务
  const db = new Database();
  await db.connect();
  console.log('MySQL connected');

  const redis = new RedisService();
  await redis.connect();
  console.log('Redis connected');

  const projectService = new ProjectService(db, redis);
  console.log('Project Service initialized');

  const gitService = new GitService(db, redis);
  console.log('Git Service initialized');

  const agentManager = new AgentManager(db);
  await agentManager.init();
  console.log('Agent Manager initialized');

  const sessionService = new SessionService(db, redis, gitService);
  console.log('Session Service initialized');

  const teamService = new TeamService(db);
  console.log('Team Service initialized');

  const workflowService = new WorkflowService(db);
  console.log('Workflow Service initialized');

  const messageRouter = new AgentMessageRouter(db);
  console.log('Message Router initialized');

  // 设置全局实例
  setInstances({ db, redis, agentManager, sessionService, projectService, gitService, teamService, workflowService, messageRouter });

  const port = parseInt(process.env.PORT || '3000');

  // 启动服务器
  Bun.serve({
    port,
    fetch(req, server) {
      const url = new URL(req.url);
      if (url.pathname === '/ws') {
        const upgraded = server.upgrade(req);
        if (!upgraded) return new Response('WebSocket upgrade failed', { status: 400 });
        return undefined;
      }
      return app.fetch(req);
    },
    websocket: {
      open(ws) {
        const clientId = uuidv4();
        (ws as any).clientId = clientId;
        console.log('Client connected:', clientId);
      },
      async message(ws, data) {
        try {
          const msg = JSON.parse(data.toString());
          await handleWebSocketMessage(ws, msg);
        } catch (error) {
          ws.send(JSON.stringify({ type: 'error', error: String(error) }));
        }
      },
      close(ws) {
        console.log('Client disconnected:', (ws as any).clientId);
      },
    },
  });

  console.log('Agent Hub running on http://localhost:' + port);
}