/**
 * QoderWork Agent Server
 *
 * 提供 HTTP API 供 Hub 调用
 *
 * 注意：这是一个模拟实现，实际需要根据 QoderWork 的具体 API 调整
 */

import { spawn } from 'child_process';
import http from 'http';

const PORT = process.env.PORT || 3003;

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
    res.end(JSON.stringify({ status: 'ok', agent: 'qoderwork' }));
    return;
  }

  // 执行命令
  if (req.url === '/execute' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', async () => {
      try {
        const { prompt, workspace } = JSON.parse(body);
        console.log(`Received prompt: ${prompt}`);
        console.log(`Workspace: ${workspace || '/workspaces/default'}`);
        await executeQoderWork(prompt, workspace || '/workspaces/default', res);
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: String(error) }));
      }
    });
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

async function executeQoderWork(prompt, workspace, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  res.write(`data: ${JSON.stringify({ type: 'start' })}\n\n`);

  // 检查是否有 qoderwork CLI
  try {
    // 尝试调用实际的 QoderWork CLI
    const proc = spawn('qoderwork', ['--print', prompt], {
      cwd: workspace,  // 设置工作目录
      env: process.env,
      stdio: ['inherit', 'pipe', 'pipe'],
    });

    proc.stdout.on('data', (data) => {
      const text = data.toString();
      res.write(`data: ${JSON.stringify({ type: 'stream', content: text })}\n\n`);
    });

    proc.stderr.on('data', (data) => {
      console.log('stderr:', data.toString());
    });

    proc.on('close', (code) => {
      res.write(`data: ${JSON.stringify({ type: 'done', exitCode: code })}\n\n`);
      res.end();
    });

    proc.on('error', (error) => {
      // 如果 qoderwork 命令不存在，使用模拟响应
      if (error.code === 'ENOENT') {
        mockExecute(prompt, workspace, res);
      } else {
        res.write(`data: ${JSON.stringify({ type: 'error', error: String(error) })}\n\n`);
        res.end();
      }
    });
  } catch (error) {
    // 使用模拟响应
    mockExecute(prompt, workspace, res);
  }
}

// 模拟执行（当 CLI 不可用时）
async function mockExecute(prompt, workspace, res) {
  const mockResponse = `[QoderWork] 收到指令: ${prompt}\n工作目录: ${workspace}\n\n请配置 QoderWork CLI 以启用实际功能。`;

  for (const char of mockResponse) {
    res.write(`data: ${JSON.stringify({ type: 'stream', content: char })}\n\n`);
    await new Promise(r => setTimeout(r, 10));
  }

  res.write(`data: ${JSON.stringify({ type: 'done', exitCode: 0 })}\n\n`);
  res.end();
}

server.listen(PORT, () => {
  console.log(`QoderWork Agent running on port ${PORT}`);
});