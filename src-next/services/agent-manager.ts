/**
 * Agent Manager - 管理所有智能体
 */

import { Database } from './database.js';
import { BaseAdapter, AgentInfo, AgentContext, AgentEvent } from '../adapters/base.js';
import { ClaudeCodeAdapter } from '../adapters/claude-code.js';
import { OpenCodeAdapter } from '../adapters/open-code.js';
import { QoderWorkAdapter } from '../adapters/qoderwork.js';

export class AgentManager {
  private db: Database;
  private agents: Map<string, BaseAdapter> = new Map();
  private healthCheckInterval: Timer | null = null;

  constructor(db: Database) {
    this.db = db;
  }

  async init() {
    // 注册内置适配器
    this.registerBuiltinAdapters();

    // 从数据库加载 Agent 配置
    await this.loadAgentsFromDB();

    // 启动健康检查
    this.startHealthCheck();
  }

  private registerBuiltinAdapters() {
    // Claude Code
    const claudeCodeUrl = process.env.CLAUDE_CODE_URL || 'http://claude-code:3001';
    this.agents.set('claude-code', new ClaudeCodeAdapter(claudeCodeUrl));

    // Open Code
    const openCodeUrl = process.env.OPEN_CODE_URL || 'http://open-code:3002';
    this.agents.set('open-code', new OpenCodeAdapter(openCodeUrl));

    // QoderWork
    const qoderworkUrl = process.env.QODERWORK_URL || 'http://qoderwork:3003';
    this.agents.set('qoderwork', new QoderWorkAdapter(qoderworkUrl));
  }

  private async loadAgentsFromDB() {
    const agents = await this.db.query<any>('SELECT * FROM agents');

    for (const agent of agents) {
      // 更新状态
      await this.db.execute(
        'UPDATE agents SET status = ?, last_heartbeat = NOW() WHERE id = ?',
        ['offline', agent.id]
      );
    }
  }

  private startHealthCheck() {
    this.healthCheckInterval = setInterval(async () => {
      for (const [id, adapter] of this.agents) {
        try {
          const isAlive = await adapter.isAlive();
          const status = isAlive ? 'online' : 'offline';

          await this.db.execute(
            'UPDATE agents SET status = ?, last_heartbeat = NOW() WHERE id = ?',
            [status, id]
          );
        } catch (error) {
          console.error(`Health check failed for ${id}:`, error);
        }
      }
    }, 30000); // 每 30 秒检查一次
  }

  getAgent(id: string): BaseAdapter | undefined {
    return this.agents.get(id);
  }

  async listAgents(): Promise<AgentInfo[]> {
    const agents = await this.db.query<any>('SELECT * FROM agents ORDER BY name');

    return agents.map(agent => ({
      id: agent.id,
      name: agent.name,
      type: agent.type,
      description: agent.description,
      status: agent.status,
      endpoint: agent.endpoint,
    }));
  }

  async getAgentInfo(id: string): Promise<AgentInfo | null> {
    const agent = await this.db.queryOne<any>(
      'SELECT * FROM agents WHERE id = ?',
      [id]
    );

    if (!agent) return null;

    return {
      id: agent.id,
      name: agent.name,
      type: agent.type,
      description: agent.description,
      status: agent.status,
      endpoint: agent.endpoint,
    };
  }

  async updateAgentStatus(id: string, status: 'online' | 'offline' | 'busy') {
    await this.db.execute(
      'UPDATE agents SET status = ?, last_heartbeat = NOW() WHERE id = ?',
      [status, id]
    );
  }

  async close() {
    if (this.healthCheckInterval) {
      clearInterval(this.healthCheckInterval);
    }

    for (const adapter of this.agents.values()) {
      await adapter.close();
    }
  }
}