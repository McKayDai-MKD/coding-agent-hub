/**
 * WebSocket 消息处理器
 * 支持任务状态追踪、超时处理、错误恢复
 */

import { sessionService, agentManager, gitService } from '../context.js';
import { registerPermissionClient, unregisterPermissionClient } from '../routes/permission.js';
import { MBTI_PROFILES } from '../templates/mbti-profiles.js';
import { taskManager } from '../services/task-manager.js';

export async function handleWebSocketMessage(ws: any, msg: any) {
  switch (msg.type) {
    case 'execute':
      await handleExecute(ws, msg);
      break;
    case 'retry':
      await handleRetry(ws, msg);
      break;
    case 'ping':
      ws.send(JSON.stringify({ type: 'pong' }));
      break;
    default:
      ws.send(JSON.stringify({ type: 'error', error: 'Unknown message type' }));
  }
}

async function handleExecute(ws: any, msg: any) {
  const { sessionId, prompt } = msg;

  const session = await sessionService.getSession(sessionId);
  if (!session) {
    ws.send(JSON.stringify({ type: 'error', error: 'Session not found' }));
    return;
  }

  const agent = agentManager.getAgent(session.agent_id);
  if (!agent) {
    ws.send(JSON.stringify({ type: 'error', error: 'Agent not found' }));
    return;
  }

  // 检查是否有正在执行的任务
  const activeTask = taskManager.getActiveTaskBySession(sessionId);
  if (activeTask) {
    ws.send(JSON.stringify({
      type: 'error',
      error: 'A task is already running for this session. Please wait or cancel it.'
    }));
    return;
  }

  // 创建新任务
  const task = taskManager.createTask(
    sessionId,
    prompt,
    session.workspace || '/workspaces/default'
  );

  // 注册 WebSocket 客户端到 permission 系统
  registerPermissionClient(sessionId, ws);

  // 切换到 Session 分支
  if (session.workspace && session.git_branch) {
    try {
      await gitService.checkoutSessionBranch(session.workspace, sessionId);
    } catch (error) {
      console.error('Failed to checkout session branch:', error);
    }
  }

  await sessionService.addMessage(sessionId, 'user', prompt);

  ws.send(JSON.stringify({ type: 'start', sessionId, taskId: task.id }));

  // 获取 MBTI 系统提示词
  let systemPrompt: string | undefined;
  const mbtiType = (session as any).mbti_type || 'INTP';
  if (MBTI_PROFILES[mbtiType]) {
    systemPrompt = MBTI_PROFILES[mbtiType].systemPrompt;
  }

  try {
    let fullResponse = '';
    let thinkingContent = '';
    let hasFileChanges = false;
    let exitCode = 0;
    let hasError = false;

    for await (const event of agent.execute(prompt, {
      sessionId,
      workspace: session.workspace,
      mbtiType,
      systemPrompt,
    })) {
      // 更新任务心跳
      taskManager.heartbeat(task.id);

      ws.send(JSON.stringify(event));

      if (event.type === 'stream' && event.content) {
        if ((event as any).isThinking) {
          thinkingContent += event.content;

          // 记录检查点
          taskManager.addCheckpoint(task.id, {
            id: `cp_${Date.now()}`,
            timestamp: Date.now(),
            type: 'thinking',
            data: event.content
          });
        } else {
          fullResponse += event.content;

          // 记录检查点
          taskManager.addCheckpoint(task.id, {
            id: `cp_${Date.now()}`,
            timestamp: Date.now(),
            type: 'content',
            data: event.content
          });
        }
      }

      // 检测错误事件
      if (event.type === 'error') {
        hasError = true;
        taskManager.addCheckpoint(task.id, {
          id: `cp_${Date.now()}`,
          timestamp: Date.now(),
          type: 'content',
          data: `[ERROR] ${event.error}`
        });
      }

      // 检测退出码
      if (event.type === 'done' && event.exitCode !== undefined) {
        exitCode = event.exitCode;
      }

      // 检测文件变更事件
      if (event.type === 'file_change') {
        hasFileChanges = true;
        await sessionService.recordFileChange(
          sessionId,
          (event as any).path,
          (event as any).action,
          (event as any).content,
          (event as any).diff
        );
      }
    }

    // 更新任务状态
    if (hasError || exitCode !== 0) {
      taskManager.updateTask(task.id, {
        status: 'failed',
        exitCode,
        error: hasError ? 'Execution had errors' : `Exit code: ${exitCode}`
      });

      // 发送可以重试的提示
      ws.send(JSON.stringify({
        type: 'task_incomplete',
        taskId: task.id,
        canRetry: taskManager.canRetry(task.id),
        message: 'Task may not be complete. You can retry to continue.'
      }));
    } else {
      taskManager.completeTask(task.id, exitCode);
    }

    // 执行结束后自动提交
    if (session.workspace && session.git_branch) {
      try {
        const commitHash = await gitService.autoCommit(
          session.workspace,
          sessionId,
          `Auto commit after task execution`
        );
        if (commitHash) {
          ws.send(JSON.stringify({ type: 'git_commit', commitHash, sessionId }));
        }
      } catch (error) {
        console.error('Failed to auto commit:', error);
        const conflicts = await gitService.detectConflicts(session.workspace);
        if (conflicts.length > 0) {
          await gitService.recordConflicts(sessionId, conflicts);
          ws.send(JSON.stringify({ type: 'git_conflict', conflicts, sessionId }));
        }
      }
    }

    // 存储消息，thinking 内容使用特殊标签包裹
    let messageContent = '';
    if (thinkingContent) {
      messageContent = `<thinking>${thinkingContent}</thinking>${fullResponse}`;
    } else {
      messageContent = fullResponse;
    }

    if (messageContent.trim()) {
      await sessionService.addMessage(sessionId, 'agent', messageContent);
    }

    ws.send(JSON.stringify({ type: 'done', sessionId, taskId: task.id, exitCode }));

  } catch (error) {
    taskManager.failTask(task.id, String(error));
    ws.send(JSON.stringify({
      type: 'error',
      error: String(error),
      taskId: task.id,
      canRetry: taskManager.canRetry(task.id)
    }));
  } finally {
    unregisterPermissionClient(sessionId);
  }
}

/**
 * 处理重试请求
 */
async function handleRetry(ws: any, msg: any) {
  const { sessionId, taskId } = msg;

  const task = taskManager.getTask(taskId);
  if (!task) {
    ws.send(JSON.stringify({ type: 'error', error: 'Task not found' }));
    return;
  }

  if (!taskManager.canRetry(taskId)) {
    ws.send(JSON.stringify({ type: 'error', error: 'Max retries exceeded' }));
    return;
  }

  // 增加重试计数
  const retryCount = taskManager.incrementRetry(taskId);

  // 获取恢复提示词
  const recoveryPrompt = taskManager.getRecoveryPrompt(taskId);
  const prompt = recoveryPrompt || task.prompt;

  ws.send(JSON.stringify({
    type: 'retry_start',
    taskId,
    retryCount,
    message: `Retrying task (attempt ${retryCount}/${task.maxRetries})...`
  }));

  // 重新执行
  await handleExecute(ws, {
    sessionId,
    prompt: `继续执行之前的任务。以下是原始请求：\n\n${prompt}`
  });
}