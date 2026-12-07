/**
 * Agent Adapter 基类
 */

export interface AgentInfo {
  id: string;
  name: string;
  type: string;
  description?: string;
  status: 'online' | 'offline' | 'busy';
  endpoint?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AgentContext {
  sessionId?: string;
  workspace?: string;
  files?: { path: string; content: string }[];
  mbtiType?: string;
  systemPrompt?: string;
  history?: ChatMessage[]; // 对话历史
}

export interface AgentEvent {
  type: 'start' | 'stream' | 'tool_use' | 'tool_result' | 'done' | 'error';
  content?: string;
  tool?: string;
  args?: any;
  result?: string;
  exitCode?: number;
  error?: string;
}

export abstract class BaseAdapter {
  abstract id: string;
  abstract name: string;
  abstract type: string;
  protected endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  abstract execute(prompt: string, context?: AgentContext): AsyncGenerator<AgentEvent>;
  abstract isAlive(): Promise<boolean>;

  async close() {
    // 默认空实现，子类可覆盖
  }
}