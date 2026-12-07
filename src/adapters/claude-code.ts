/**
 * Claude Code Adapter
 *
 * 与 Claude Code 容器通信
 * 支持心跳检测、超时处理、错误恢复
 */

import { BaseAdapter, AgentContext, AgentEvent } from './base.js';

export class ClaudeCodeAdapter extends BaseAdapter {
  id = 'claude-code';
  name = 'Claude Code';
  type = 'anthropic';

  // 配置
  private timeout: number = 600000; // 10分钟默认超时
  private heartbeatInterval: number = 15000; // 15秒心跳间隔

  constructor(endpoint: string) {
    super(endpoint);
  }

  async *execute(prompt: string, context?: AgentContext): AsyncGenerator<AgentEvent> {
    const startTime = Date.now();
    let lastActivity = startTime;
    let hasError = false;
    let exitCode: number | undefined;

    // 心跳检测
    const heartbeatCheck = setInterval(() => {
      const elapsed = Date.now() - lastActivity;
      if (elapsed > this.heartbeatInterval * 3) {
        // 超过3个心跳周期无活动，可能卡住了
        console.warn(`Agent heartbeat timeout for session ${context?.sessionId}`);
      }
    }, this.heartbeatInterval);

    try {
      // 构建请求体，包含系统提示词和历史消息
      const requestBody: any = {
        prompt,
        workspace: context?.workspace || '/workspaces/default',
        sessionId: context?.sessionId,
        timeout: this.timeout, // 传递超时设置
      };

      // 如果有系统提示词，添加到请求中
      if (context?.systemPrompt) {
        requestBody.systemPrompt = context.systemPrompt;
      }

      // 如果有历史消息，添加到请求中
      if (context?.history && context.history.length > 0) {
        requestBody.history = context.history;
      }

      // 创建 AbortController 用于超时控制
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        console.error(`Request timeout after ${this.timeout}ms`);
      }, this.timeout);

      // 调用 Claude Code 容器的 API
      const response = await fetch(`${this.endpoint}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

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
        // 检查超时
        if (Date.now() - startTime > this.timeout) {
          yield { type: 'error', error: `Execution timeout after ${this.timeout / 1000} seconds` };
          break;
        }

        const { done, value } = await reader.read();

        if (done) {
          // 流结束
          yield { type: 'done', exitCode: exitCode || 0 };
          break;
        }

        // 更新活动时间
        lastActivity = Date.now();

        buffer += decoder.decode(value, { stream: true });

        // 尝试解析 SSE 格式的消息
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));

              // 更新活动时间
              lastActivity = Date.now();

              // 处理各种事件类型
              if (data.type === 'stream') {
                yield data;
              } else if (data.type === 'error') {
                hasError = true;
                yield data;
              } else if (data.type === 'permission_request') {
                yield data;
              } else if (data.type === 'permission_denied') {
                yield data;
              } else if (data.type === 'done') {
                // 记录退出码
                exitCode = data.exitCode;

                // 如果退出码非0，可能是异常终止
                if (data.exitCode !== 0) {
                  console.warn(`Agent exited with code ${data.exitCode} for session ${context?.sessionId}`);
                  yield {
                    type: 'warning',
                    content: `Agent exited with code ${data.exitCode}. Task may not be complete.`
                  } as any;
                }
              }
            } catch {
              // 如果不是 JSON，直接作为文本输出
              yield { type: 'stream', content: line.slice(6) };
            }
          }
        }
      }
    } catch (error: any) {
      hasError = true;

      // 判断是否是超时错误
      if (error.name === 'AbortError') {
        yield { type: 'error', error: `Execution timed out after ${this.timeout / 1000} seconds. You can retry to continue.` };
      } else {
        yield { type: 'error', error: String(error) };
      }
    } finally {
      clearInterval(heartbeatCheck);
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