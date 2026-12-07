/**
 * QoderWork Agent Server
 *
 * 提供 HTTP API 供 Hub 调用
 *
 * 注意：这是一个模拟实现，实际需要根据 QoderWork 的具体 API 调整
 */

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
        const { prompt } = JSON.parse(body);
        await executeQoderWork(prompt, res);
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

async function executeQoderWork(prompt, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
  });

  res.write(`data: ${JSON.stringify({ type: 'start' })}\n\n`);

  // 模拟响应
  const mockResponse = `[QoderWork] 收到指令: ${prompt}\n\n请配置 QoderWork 以启用实际功能。`;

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