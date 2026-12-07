/**
 * Claude Code Adapter
 *
 * 与 Claude Code 容器通信
 */

import { BaseAdapter, AgentContext, AgentEvent } from './base.js';

export class ClaudeCodeAdapter extends BaseAdapter {
  id = 'claude-code';
  name = 'Claude Code';
  type = 'anthropic';

  constructor(endpoint: string) {
    super(endpoint);
  }

  async *execute(prompt: string, context?: AgentContext): AsyncGenerator<AgentEvent> {
    try {
      // 调用 Claude Code 容器的 API
      const response = await fetch(`${this.endpoint}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          workspace: context?.workspace || '/workspaces/default',
          sessionId: context?.sessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(`Claude Code returned ${response.status}`);
      }

      // 流式读取响应
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          // 流结束时发送 done 事件
          yield { type: 'done', exitCode: 0 };
          break;
        }

        buffer += decoder.decode(value, { stream: true });

        // 尝试解析 SSE 格式的消息
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              // 只转发 stream 消息，start/done 由我们自己管理
              if (data.type === 'stream') {
                yield data;
              } else if (data.type === 'error') {
                yield data;
              }
            } catch {
              // 如果不是 JSON，直接作为文本输出
              yield { type: 'stream', content: line.slice(6) };
            }
          }
        }
      }
    } catch (error) {
      yield { type: 'error', error: String(error) };
    }
  }

  async isAlive(): Promise<boolean> {
    try {
      const response = await fetch(`${this.endpoint}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }
}