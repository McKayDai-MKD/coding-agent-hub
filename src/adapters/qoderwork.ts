/**
 * QoderWork Adapter
 *
 * 与 QoderWork 容器通信
 */

import { BaseAdapter, AgentContext, AgentEvent } from './base.js';

export class QoderWorkAdapter extends BaseAdapter {
  id = 'qoderwork';
  name = 'QoderWork';
  type = 'custom';

  constructor(endpoint: string) {
    super(endpoint);
  }

  async *execute(prompt: string, context?: AgentContext): AsyncGenerator<AgentEvent> {
    yield { type: 'start' };

    try {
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
        throw new Error(`QoderWork returned ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const content = decoder.decode(value);
        yield { type: 'stream', content };
      }

      yield { type: 'done', exitCode: 0 };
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