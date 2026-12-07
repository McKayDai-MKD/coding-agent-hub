/**
 * WebSocket 消息处理器 (压缩版)
 */

import { sessionService, agentManager, gitService } from '../context.js';
import { registerPermissionClient, unregisterPermissionClient } from '../routes/permission.js';
import { MBTI_PROFILES } from '../templates/mbti-profiles.js';
import { taskManager } from '../services/task-manager.js';

export async function handleWebSocketMessage(ws: any, msg: any) {
  switch (msg.type) {
    case 'execute': await handleExecute(ws, msg); break;
    case 'retry': await handleRetry(ws, msg); break;
    case 'ping': ws.send(JSON.stringify({ type: 'pong' })); break;
    default: ws.send(JSON.stringify({ type: 'error', error: 'Unknown message type' }));
  }
}

async function handleExecute(ws: any, msg: any) {
  const { sessionId, prompt } = msg;
  const session = await sessionService.getSession(sessionId);
  if (!session) return ws.send(JSON.stringify({ type: 'error', error: 'Session not found' }));
  const agent = agentManager.getAgent(session.agent_id);
  if (!agent) return ws.send(JSON.stringify({ type: 'error', error: 'Agent not found' }));
  const activeTask = taskManager.getActiveTaskBySession(sessionId);
  if (activeTask) return ws.send(JSON.stringify({ type: 'error', error: 'A task is already running for this session. Please wait or cancel it.' }));

  const task = taskManager.createTask(sessionId, prompt, session.workspace || '/workspaces/default');
  registerPermissionClient(sessionId, ws);

  if (session.workspace && session.git_branch) try { await gitService.checkoutSessionBranch(session.workspace, sessionId); } catch {}

  await sessionService.addMessage(sessionId, 'user', prompt);
  ws.send(JSON.stringify({ type: 'start', sessionId, taskId: task.id }));

  const mbtiType = (session as any).mbti_type || 'INTP';
  const systemPrompt = MBTI_PROFILES[mbtiType]?.systemPrompt;

  // 获取历史消息用于多轮对话
  let history: any[] = [];
  try {
    const messages = await sessionService.getMessages(sessionId, 20); // 获取最近20条消息
    history = messages
      .filter((m: any) => m.role === 'user' || m.role === 'agent')
      .map((m: any) => ({
        role: m.role === 'agent' ? 'assistant' : 'user',
        content: m.content.replace(/<thinking>[\s\S]*?<\/thinking>/g, '').trim() // 移除 thinking 标签
      }))
      .filter((m: any) => m.content.length > 0);
  } catch (e) {
    console.error('Failed to get message history:', e);
  }

  try {
    let fullResponse = '', thinkingContent = '', hasFileChanges = false, exitCode = 0, hasError = false;

    for await (const event of agent.execute(prompt, { sessionId, workspace: session.workspace, mbtiType, systemPrompt, history })) {
      taskManager.heartbeat(task.id);
      ws.send(JSON.stringify(event));

      if (event.type === 'stream' && event.content) {
        if ((event as any).isThinking) thinkingContent += event.content;
        else fullResponse += event.content;
        taskManager.addCheckpoint(task.id, { id: `cp_${Date.now()}`, timestamp: Date.now(), type: (event as any).isThinking ? 'thinking' : 'content', data: event.content });
      }
      if (event.type === 'error') { hasError = true; taskManager.addCheckpoint(task.id, { id: `cp_${Date.now()}`, timestamp: Date.now(), type: 'content', data: `[ERROR] ${event.error}` }); }
      if (event.type === 'done' && event.exitCode !== undefined) exitCode = event.exitCode;
      if (event.type === 'file_change') { hasFileChanges = true; await sessionService.recordFileChange(sessionId, (event as any).path, (event as any).action, (event as any).content, (event as any).diff); }
    }

    if (hasError || exitCode !== 0) {
      taskManager.updateTask(task.id, { status: 'failed', exitCode, error: hasError ? 'Execution had errors' : `Exit code: ${exitCode}` });
      ws.send(JSON.stringify({ type: 'task_incomplete', taskId: task.id, canRetry: taskManager.canRetry(task.id), message: 'Task may not be complete. You can retry to continue.' }));
    } else taskManager.completeTask(task.id, exitCode);

    if (session.workspace && session.git_branch) {
      try {
        const commitHash = await gitService.autoCommit(session.workspace, sessionId, 'Auto commit after task execution');
        if (commitHash) ws.send(JSON.stringify({ type: 'git_commit', commitHash, sessionId }));
      } catch {
        const conflicts = await gitService.detectConflicts(session.workspace);
        if (conflicts.length > 0) { await gitService.recordConflicts(sessionId, conflicts); ws.send(JSON.stringify({ type: 'git_conflict', conflicts, sessionId })); }
      }
    }

    const messageContent = thinkingContent ? `<thinking>${thinkingContent}</thinking>${fullResponse}` : fullResponse;
    if (messageContent.trim()) await sessionService.addMessage(sessionId, 'agent', messageContent);
    ws.send(JSON.stringify({ type: 'done', sessionId, taskId: task.id, exitCode }));

  } catch (error) {
    taskManager.failTask(task.id, String(error));
    ws.send(JSON.stringify({ type: 'error', error: String(error), taskId: task.id, canRetry: taskManager.canRetry(task.id) }));
  } finally { unregisterPermissionClient(sessionId); }
}

async function handleRetry(ws: any, msg: any) {
  const { sessionId, taskId } = msg;
  const task = taskManager.getTask(taskId);
  if (!task) return ws.send(JSON.stringify({ type: 'error', error: 'Task not found' }));
  if (!taskManager.canRetry(taskId)) return ws.send(JSON.stringify({ type: 'error', error: 'Max retries exceeded' }));
  const retryCount = taskManager.incrementRetry(taskId);
  const recoveryPrompt = taskManager.getRecoveryPrompt(taskId);
  ws.send(JSON.stringify({ type: 'retry_start', taskId, retryCount, message: `Retrying task (attempt ${retryCount}/${task.maxRetries})...` }));
  await handleExecute(ws, { sessionId, prompt: `继续执行之前的任务。以下是原始请求：\n\n${recoveryPrompt || task.prompt}` });
}