/**
 * Agent Hub - 主入口
 * 项目导向的多智能体平台
 */

import { startServer } from './server.js';
import { db, redis, agentManager, sessionService, projectService } from './context.js';
import { taskScheduler } from './services/task-scheduler.js';

// 启动服务器，然后在服务器启动后启动定时任务调度器
startServer()
  .then(() => {
    taskScheduler.start();
  })
  .catch(console.error);

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('Received SIGTERM, shutting down...');
  taskScheduler.stop();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('Received SIGINT, shutting down...');
  taskScheduler.stop();
  process.exit(0);
});

// 导出全局实例供外部使用
export { db, redis, agentManager, sessionService, projectService };