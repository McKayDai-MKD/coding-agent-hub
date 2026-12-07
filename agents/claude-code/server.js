/**
 * Claude Code Agent Server
 *
 * 提供 HTTP API 供 Hub 调用
 * 支持 stream-json 格式输出，包含 thinking 过程
 * 支持权限请求实时交互
 * 支持心跳检测、超时处理、任务状态追踪
 */

import { spawn, exec } from 'child_process';
import http from 'http';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const PORT = process.env.PORT || 3001;
const HUB_URL = process.env.HUB_URL || 'http://hub:3000';
const DEFAULT_TIMEOUT = 600000; // 10分钟默认超时

// 存储待处理的权限请求
const pendingPermissions = new Map();
let permissionCallbackUrl = null;

// 当前正在执行的进程（用于权限控制）
let currentProcess = null;
let currentProcessRes = null;
let currentSessionId = null;

// 活动会话映射（用于心跳检测）
const activeSessions = new Map();

// 创建 HTTP 服务器
const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // 健康检查
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      status: 'ok',
      agent: 'claude-code',
      activeSessions: activeSessions.size
    }));
    return;
  }

  // 心跳端点
  if (req.url === '/heartbeat' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { sessionId } = JSON.parse(body);
        if (sessionId && activeSessions.has(sessionId)) {
          activeSessions.get(sessionId).lastHeartbeat = Date.now();
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'ok' }));
        } else {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Session not found' }));
        }
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(error) }));
      }
    });
    return;
  }

  // 权限响应回调
  if (req.url === '/permission/response' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { permissionId, approved, sessionId } = JSON.parse(body);
        console.log(`Permission response received: ${permissionId} -> ${approved ? 'approved' : 'denied'}`);

        // 存储响应
        pendingPermissions.set(permissionId, { approved, responded: true });

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(error) }));
      }
    });
    return;
  }

  // 执行命令
  if (req.url === '/execute' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { prompt, workspace, sessionId, timeout, systemPrompt, mbtiType, history } = JSON.parse(body);
        console.log(`Received prompt: ${prompt}`);
        console.log(`Session ID: ${sessionId}`);
        console.log(`Timeout: ${timeout || DEFAULT_TIMEOUT}ms`);
        if (systemPrompt) {
          console.log(`System prompt (MBTI: ${mbtiType || 'N/A'}): ${systemPrompt.substring(0, 100)}...`);
        }
        if (history && history.length > 0) {
          console.log(`History messages: ${history.length}`);
        }

        // 记录活动会话
        activeSessions.set(sessionId, {
          startTime: Date.now(),
          lastHeartbeat: Date.now(),
          workspace,
          timeout: timeout || DEFAULT_TIMEOUT
        });

        await executeClaudeCode(prompt, workspace || '/workspaces/default', sessionId, res, timeout || DEFAULT_TIMEOUT, systemPrompt, history);
      } catch (error) {
        console.error('Error:', error);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(error) }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

/**
 * 生成权限请求 ID
 */
function generatePermissionId() {
  return `perm_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 发送权限请求到 Hub
 */
async function requestPermission(sessionId, toolName, toolInput, permissionId) {
  try {
    const response = await fetch(`${HUB_URL}/api/permission/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        permissionId,
        sessionId,
        toolName,
        toolInput,
        timestamp: Date.now()
      })
    });

    if (!response.ok) {
      console.error('Failed to send permission request to Hub');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error sending permission request:', error);
    return false;
  }
}

/**
 * 等待用户权限响应
 */
async function waitForPermissionResponse(permissionId, timeout = 60000) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const permission = pendingPermissions.get(permissionId);
    if (permission && permission.responded) {
      pendingPermissions.delete(permissionId);
      return permission.approved;
    }
    await new Promise(r => setTimeout(r, 500));
  }

  // 超时，默认拒绝
  pendingPermissions.delete(permissionId);
  return false;
}

/**
 * 执行 Claude Code 命令并流式返回结果
 */
async function executeClaudeCode(prompt, workspace, sessionId, res, timeout = DEFAULT_TIMEOUT, systemPrompt = null, history = null) {
  console.log(`Executing in workspace: ${workspace}`);

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  // 构建完整的 prompt，包含系统提示和历史消息
  let fullPrompt = prompt;

  // 如果有历史消息，构建对话上下文
  if (history && history.length > 0) {
    let historyContext = '以下是之前的对话历史：\n\n';
    for (const msg of history) {
      if (msg.role === 'user') {
        historyContext += `用户: ${msg.content}\n\n`;
      } else if (msg.role === 'assistant') {
        historyContext += `助手: ${msg.content}\n\n`;
      }
    }
    historyContext += '---\n\n当前用户请求：' + prompt;
    fullPrompt = historyContext;
    console.log(`Built prompt with ${history.length} history messages`);
  }

  // 添加系统提示
  if (systemPrompt) {
    fullPrompt = `${systemPrompt}\n\n---\n\n${fullPrompt}`;
    console.log('Applied MBTI system prompt');
  }

  // 使用 stream-json 格式获取完整的消息结构（包含 thinking）
  // 使用 --allowedTools 预授权所有常用工具
  // 注意：使用 stdin 传递 prompt 以避免中文编码问题
  // 扩展工具列表，覆盖大部分常用操作
  const allowedTools = [
    // 基础工具
    'Bash', 'Read', 'Write', 'Edit', 'Glob', 'Grep',
    // Agent 和任务管理
    'Agent', 'TaskOutput', 'TaskStop', 'TaskCreate', 'TaskGet', 'TaskUpdate', 'TaskList',
    // 交互工具
    'AskUserQuestion', 'EnterPlanMode', 'ExitPlanMode', 'Skill',
    // 定时任务
    'CronCreate', 'CronDelete', 'CronList',
    // Worktree
    'EnterWorktree', 'ExitWorktree',
    // Web 工具
    'WebFetch', 'WebSearch',
    // Notebook
    'NotebookEdit'
  ].join(',');

  const args = [
    '--print',
    '--output-format', 'stream-json',
    '--verbose',
    '--allowedTools', allowedTools
  ];

  console.log(`Running: claude ${args.join(' ')}`);
  console.log(`Prompt length: ${fullPrompt.length} chars`);

  // 使用 exec 代替 spawn，通过 shell 执行
  const cmd = `claude ${args.join(' ')}`;
  const proc = spawn('/bin/sh', ['-c', cmd], {
    cwd: workspace,
    env: {
      ...process.env,
      PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin',
    },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  // 记录当前进程
  currentProcess = proc;
  currentProcessRes = res;
  currentSessionId = sessionId;

  // 设置超时定时器
  const timeoutTimer = setTimeout(() => {
    console.log(`Process timeout after ${timeout}ms, terminating...`);
    proc.kill('SIGTERM');

    // 发送超时事件
    res.write(`data: ${JSON.stringify({
      type: 'timeout',
      message: `Execution timed out after ${timeout / 1000} seconds`,
      canRetry: true
    })}\n\n`);
  }, timeout);

  // 心跳定时器
  const heartbeatTimer = setInterval(() => {
    // 更新会话心跳
    if (activeSessions.has(sessionId)) {
      activeSessions.get(sessionId).lastHeartbeat = Date.now();
    }
  }, 15000); // 每15秒心跳

  // 通过 stdin 发送 prompt（包含系统提示）
  proc.stdin.write(fullPrompt);
  proc.stdin.end();

  let buffer = '';
  let lastActivity = Date.now();

  proc.stdout.on('data', (data) => {
    const text = data.toString();
    lastActivity = Date.now();
    console.log('stdout:', text);

    // 处理 stream-json 格式的输出
    processStreamJsonOutput(text, res, sessionId);
  });

  proc.stderr.on('data', (data) => {
    const text = data.toString();
    lastActivity = Date.now();
    console.log('stderr:', text);
    // 某些调试信息可能输出到 stderr
  });

  proc.on('close', (code) => {
    clearTimeout(timeoutTimer);
    clearInterval(heartbeatTimer);

    console.log(`Process exited with code: ${code}`);

    // 移除活动会话
    activeSessions.delete(sessionId);

    // 发送完成事件，包含退出码
    res.write(`data: ${JSON.stringify({
      type: 'done',
      exitCode: code,
      duration: Date.now() - (activeSessions.get(sessionId)?.startTime || Date.now())
    })}\n\n`);
    res.end();

    // 清理进程引用
    if (currentProcess === proc) {
      currentProcess = null;
      currentProcessRes = null;
      currentSessionId = null;
    }
  });

  proc.on('error', (error) => {
    clearTimeout(timeoutTimer);
    clearInterval(heartbeatTimer);

    console.error('Process error:', error);
    activeSessions.delete(sessionId);

    res.write(`data: ${JSON.stringify({
      type: 'error',
      error: String(error),
      canRetry: true
    })}\n\n`);
    res.end();
  });
}

/**
 * 处理 stream-json 格式的输出
 * 每行是一个 JSON 对象
 */
function processStreamJsonOutput(text, res, sessionId) {
  const lines = text.split('\n');

  // 辅助函数：分块发送内容，模拟打字机效果
  function sendChunked(content, isThinking, chunkSize = 3) {
    for (let i = 0; i < content.length; i += chunkSize) {
      const chunk = content.slice(i, i + chunkSize);
      res.write(`data: ${JSON.stringify({
        type: 'stream',
        content: chunk,
        isThinking
      })}\n\n`);
    }
  }

  for (const line of lines) {
    if (!line.trim()) continue;

    try {
      const json = JSON.parse(line);

      // 处理 assistant 消息
      if (json.type === 'assistant' && json.message) {
        const content = json.message.content;

        if (Array.isArray(content)) {
          for (const block of content) {
            if (block.type === 'thinking' && block.thinking) {
              // 分块发送 thinking 内容
              console.log('Sending thinking:', block.thinking.substring(0, 50) + '...');
              sendChunked(block.thinking + '\n\n', true);
            } else if (block.type === 'text' && block.text) {
              // 分块发送文本内容
              console.log('Sending text:', block.text.substring(0, 50) + '...');
              sendChunked(block.text, false);
            } else if (block.type === 'tool_use') {
              // 检测到工具使用请求
              const toolName = block.name || 'unknown';
              const toolInput = block.input || {};

              console.log(`Tool use request: ${toolName}`);

              // 发送工具使用通知（用于 UI 显示）
              res.write(`data: ${JSON.stringify({
                type: 'tool_use',
                toolName,
                toolInput,
                sessionId
              })}\n\n`);
            }
          }
        }
      }
      // 处理 result 消息（最终结果）
      else if (json.type === 'result') {
        // 检查是否有权限拒绝
        if (json.permission_denials && json.permission_denials.length > 0) {
          for (const denial of json.permission_denials) {
            res.write(`data: ${JSON.stringify({
              type: 'permission_denied',
              toolName: denial.tool_name,
              message: `Permission denied for ${denial.tool_name}`
            })}\n\n`);
          }
        }

        // 检查是否被截断
        if (json.is_apex_capped) {
          res.write(`data: ${JSON.stringify({
            type: 'warning',
            message: 'Response was truncated due to length limit. You can ask to continue.'
          })}\n\n`);
        }

        console.log('Result received');
      }
      // 处理系统消息
      else if (json.type === 'system') {
        console.log('System message:', json.subtype);
      }

    } catch (e) {
      // 不是 JSON，可能是普通文本
      console.log('Non-JSON line:', line);
    }
  }
}

server.listen(PORT, () => {
  console.log(`Claude Code Agent running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Execute: POST http://localhost:${PORT}/execute`);
  console.log(`Permission callback: POST http://localhost:${PORT}/permission/response`);
  console.log(`Heartbeat: POST http://localhost:${PORT}/heartbeat`);
});