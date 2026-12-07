/**
 * 测试 Mock 对象 - 完善版
 * 用于单元测试和集成测试
 */

import type { Database } from '../src/services/database.js';
import type { RedisService } from '../src/services/redis.js';
import type { GitService } from '../src/services/git/index.js';

// 内存数据库 Mock
export class MockDatabase implements Database {
  private data: Map<string, any[]> = new Map();
  private paramIndex: number = 0;

  constructor() {
    this.initTables();
  }

  private initTables() {
    this.data.set('agents', [
      { id: 'claude-code', name: 'Claude Code', type: 'anthropic', status: 'offline', endpoint: 'http://claude-code:3001', description: 'Claude Code Agent', config: null, last_heartbeat: null, created_at: new Date(), updated_at: new Date() },
      { id: 'open-code', name: 'Open Code', type: 'openai', status: 'offline', endpoint: 'http://open-code:3002', description: 'Open Code Agent', config: null, last_heartbeat: null, created_at: new Date(), updated_at: new Date() },
      { id: 'qoderwork', name: 'QoderWork', type: 'custom', status: 'offline', endpoint: 'http://qoderwork:3003', description: 'QoderWork Agent', config: null, last_heartbeat: null, created_at: new Date(), updated_at: new Date() },
    ]);
    this.data.set('projects', []);
    this.data.set('sessions', []);
    this.data.set('messages', []);
    this.data.set('scheduled_tasks', []);
    this.data.set('task_execution_history', []);
    this.data.set('system_config', []);
    this.data.set('file_changes', []);
    this.data.set('git_commits', []);
    this.data.set('git_conflicts', []);
  }

  async connect(): Promise<void> {}

  async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    const sqlUpper = sql.toUpperCase();
    const tableName = this.extractTableName(sql);
    let table = this.data.get(tableName) || [];

    if (!sqlUpper.startsWith('SELECT')) {
      return table as T[];
    }

    // 复制数据
    let results = table.map(row => ({ ...row }));

    // 处理 WHERE 条件
    if (sql.includes('WHERE')) {
      results = this.applyWhereClause(sql, results, params || []);
    }

    // 处理 COUNT
    if (sqlUpper.includes('COUNT(')) {
      const countField = sqlUpper.match(/COUNT\s*\(\s*(\w+)\s*\)/i)?.[1] || 'count';
      return [{ [countField]: results.length }] as T[];
    }

    // 处理 LEFT JOIN
    if (sqlUpper.includes('LEFT JOIN')) {
      results = this.applyJoins(sql, results, params || []);
    }

    // 处理 GROUP BY
    if (sqlUpper.includes('GROUP BY')) {
      results = this.applyGroupBy(sql, results);
    }

    // 处理 ORDER BY
    if (sqlUpper.includes('ORDER BY')) {
      results = this.applyOrderBy(sql, results);
    }

    // 处理 LIMIT
    const limitMatch = sql.match(/LIMIT\s+(\d+)/i);
    if (limitMatch) {
      results = results.slice(0, parseInt(limitMatch[1]));
    }

    return results as T[];
  }

  async queryOne<T = any>(sql: string, params?: any[]): Promise<T | null> {
    const results = await this.query<T>(sql, params);
    return results[0] || null;
  }

  async execute(sql: string, params?: any[]): Promise<any> {
    const sqlUpper = sql.toUpperCase();

    if (sqlUpper.startsWith('INSERT')) {
      return this.handleInsert(sql, params || []);
    }

    if (sqlUpper.startsWith('UPDATE')) {
      return this.handleUpdate(sql, params || []);
    }

    if (sqlUpper.startsWith('DELETE')) {
      return this.handleDelete(sql, params || []);
    }

    return { affectedRows: 0 };
  }

  async close(): Promise<void> {}

  // ==================== 私有方法 ====================

  private extractTableName(sql: string): string {
    const patterns = [
      /FROM\s+(\w+)/i,
      /INTO\s+(\w+)/i,
      /UPDATE\s+(\w+)/i,
      /DELETE\s+FROM\s+(\w+)/i,
    ];
    for (const pattern of patterns) {
      const match = sql.match(pattern);
      if (match) return match[1];
    }
    return 'unknown';
  }

  private applyWhereClause(sql: string, data: any[], params: any[]): any[] {
    // 提取 WHERE 子句
    const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+LIMIT|\s+GROUP|$)/is);
    if (!whereMatch) return data;

    const whereClause = whereMatch[1];
    let results = [...data];
    this.paramIndex = 0;

    // 解析条件
    // 处理 AND 连接的多个条件
    const conditions = whereClause.split(/\s+AND\s+/i);

    for (const condition of conditions) {
      results = this.applyCondition(results, condition.trim(), params);
    }

    return results;
  }

  private applyCondition(data: any[], condition: string, params: any[]): any[] {
    // id = ? (简单条件)
    const simpleIdMatch = condition.match(/^id\s*=\s*\?$/);
    if (simpleIdMatch) {
      return data.filter(item => item.id === params[this.paramIndex++]);
    }

    // status != 'deleted' 或 status != ?
    if (condition.match(/status\s*!=\s*\?/i)) {
      const value = params[this.paramIndex++];
      return data.filter(item => item.status !== value);
    }

    // status = ?
    if (condition.match(/^status\s*=\s*\?$/i)) {
      const value = params[this.paramIndex++];
      return data.filter(item => item.status === value);
    }

    // project_id = ?
    if (condition.match(/^project_id\s*=\s*\?$/i)) {
      return data.filter(item => item.project_id === params[this.paramIndex++]);
    }

    // session_id = ?
    if (condition.match(/^session_id\s*=\s*\?$/i)) {
      return data.filter(item => item.session_id === params[this.paramIndex++]);
    }

    // scheduled_task_id = ?
    if (condition.match(/^scheduled_task_id\s*=\s*\?$/i)) {
      return data.filter(item => item.scheduled_task_id === params[this.paramIndex++]);
    }

    // agent_id = ?
    if (condition.match(/^agent_id\s*=\s*\?$/i)) {
      return data.filter(item => item.agent_id === params[this.paramIndex++]);
    }

    // s.id = ? (带别名前缀)
    const aliasIdMatch = condition.match(/^[s]\.id\s*=\s*\?$/);
    if (aliasIdMatch) {
      return data.filter(item => item.id === params[this.paramIndex++]);
    }

    // table.id = ? (带表名前缀)
    const tableFieldMatch = condition.match(/^(\w+)\.(\w+)\s*=\s*\?$/);
    if (tableFieldMatch) {
      const field = tableFieldMatch[2];
      return data.filter(item => item[field] === params[this.paramIndex++]);
    }

    return data;
  }

  private applyJoins(sql: string, data: any[], params: any[]): any[] {
    // 处理项目列表的 session_count
    if (sql.toUpperCase().includes('SESSION_COUNT')) {
      const sessions = this.data.get('sessions') || [];
      return data.map(p => ({
        ...p,
        session_count: sessions.filter(s => s.project_id === p.id && s.status !== 'deleted').length
      }));
    }

    // 处理消息统计
    if (sql.toUpperCase().includes('MESSAGE_COUNT')) {
      const sessions = this.data.get('sessions') || [];
      const messages = this.data.get('messages') || [];
      return data.map(p => {
        const projectSessions = sessions.filter(s => s.project_id === p.id && s.status !== 'deleted');
        const sessionIds = projectSessions.map(s => s.id);
        const messageCount = messages.filter(m => sessionIds.includes(m.session_id)).length;
        return {
          ...p,
          session_count: projectSessions.length,
          message_count: messageCount
        };
      });
    }

    return data;
  }

  private applyGroupBy(sql: string, data: any[]): any[] {
    const groupMatch = sql.match(/GROUP BY\s+(\w+)/i);
    if (!groupMatch) return data;

    const field = groupMatch[1];
    const groups = new Map<any, any>();

    for (const row of data) {
      const key = row[field];
      if (!groups.has(key)) {
        groups.set(key, { ...row });
      }
    }

    return Array.from(groups.values());
  }

  private applyOrderBy(sql: string, data: any[]): any[] {
    const orderMatch = sql.match(/ORDER BY\s+(\w+)(?:\.(\w+))?\s*(ASC|DESC)?/i);
    if (!orderMatch) return data;

    const field = orderMatch[2] || orderMatch[1];
    const direction = (orderMatch[3] || 'ASC').toUpperCase();

    return [...data].sort((a, b) => {
      const aVal = a[field];
      const bVal = b[field];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return direction === 'ASC' ? -1 : 1;
      if (bVal == null) return direction === 'ASC' ? 1 : -1;
      if (aVal < bVal) return direction === 'ASC' ? -1 : 1;
      if (aVal > bVal) return direction === 'ASC' ? 1 : -1;
      return 0;
    });
  }

  private handleInsert(sql: string, params: any[]): any {
    const tableName = this.extractTableName(sql);
    const table = this.data.get(tableName) || [];

    // 提取字段名
    const fieldsMatch = sql.match(/\(([^)]+)\)\s*VALUES/i);
    if (!fieldsMatch) return { affectedRows: 0 };

    const fields = fieldsMatch[1].split(',').map(f => f.trim().replace(/^\w+\./, ''));
    const record: any = { created_at: new Date(), updated_at: new Date() };

    fields.forEach((field, index) => {
      record[field] = params[index];
    });

    table.push(record);
    this.data.set(tableName, table);

    return { affectedRows: 1, insertId: record.id };
  }

  private handleUpdate(sql: string, params: any[]): any {
    const tableName = this.extractTableName(sql);
    const table = this.data.get(tableName) || [];

    // 提取 SET 子句
    const setMatch = sql.match(/SET\s+(.+?)\s+WHERE/is);
    if (!setMatch) return { affectedRows: 0 };

    const setClause = setMatch[1];
    // 解析所有 SET 字段
    const setPairs = setClause.split(',').map(p => p.trim());
    const fields: string[] = [];
    let paramIdx = 0;

    for (const pair of setPairs) {
      const fieldMatch = pair.match(/^(\w+)\s*=\s*\?$/);
      if (fieldMatch) {
        fields.push(fieldMatch[1]);
      }
    }

    // 找到 WHERE 条件的值
    const whereMatch = sql.match(/WHERE\s+(\w+)\s*=\s*\?$/i);
    if (!whereMatch) return { affectedRows: 0 };

    const whereField = whereMatch[1];
    const whereValue = params[params.length - 1];

    // 更新记录
    let affected = 0;
    for (let i = 0; i < table.length; i++) {
      if (table[i][whereField] === whereValue) {
        fields.forEach((field, idx) => {
          table[i][field] = params[idx];
        });
        table[i].updated_at = new Date();
        affected++;
      }
    }

    this.data.set(tableName, table);
    return { affectedRows: affected };
  }

  private handleDelete(sql: string, params: any[]): any {
    const tableName = this.extractTableName(sql);
    const table = this.data.get(tableName) || [];

    if (sql.includes('WHERE') && params.length > 0) {
      // 处理多个条件
      const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+LIMIT|$)/is);
      if (whereMatch) {
        const whereClause = whereMatch[1];
        // 检查是否有 AND
        if (whereClause.includes('AND')) {
          // 处理多条件删除
          const conditions = whereClause.split(/\s+AND\s+/i);
          let filtered = [...table];
          let paramIdx = 0;
          for (const cond of conditions) {
            const fieldMatch = cond.match(/(\w+)\s*=\s*\?/);
            if (fieldMatch) {
              const field = fieldMatch[1];
              filtered = filtered.filter(item => item[field] !== params[paramIdx++]);
            }
          }
          this.data.set(tableName, filtered);
          return { affectedRows: table.length - filtered.length };
        } else {
          // 单条件删除
          const fieldMatch = whereClause.match(/(\w+)\s*=\s*\?/);
          if (fieldMatch) {
            const field = fieldMatch[1];
            const before = table.length;
            const filtered = table.filter(item => item[field] !== params[0]);
            this.data.set(tableName, filtered);
            return { affectedRows: before - filtered.length };
          }
        }
      }
    }

    return { affectedRows: 0 };
  }

  // ==================== 测试辅助方法 ====================

  reset() {
    this.data.clear();
    this.initTables();
  }

  getTable(name: string): any[] {
    return this.data.get(name) || [];
  }

  setTable(name: string, data: any[]) {
    this.data.set(name, data);
  }

  // 直接插入记录（用于测试设置）
  insertRecord(tableName: string, record: any) {
    const table = this.data.get(tableName) || [];
    table.push({ ...record, created_at: record.created_at || new Date(), updated_at: record.updated_at || new Date() });
    this.data.set(tableName, table);
  }

  // 获取表数据（用于验证）
  getTableData(tableName: string): any[] {
    return this.data.get(tableName) || [];
  }
}

// Redis Mock
export class MockRedisService implements RedisService {
  private cache: Map<string, any> = new Map();

  async connect(): Promise<void> {}

  async getSession(id: string): Promise<any> {
    return this.cache.get(`session:${id}`);
  }

  async cacheSession(id: string, session: any): Promise<void> {
    this.cache.set(`session:${id}`, session);
  }

  async del(key: string): Promise<void> {
    // 删除匹配的键
    for (const k of this.cache.keys()) {
      if (k.startsWith(key)) {
        this.cache.delete(k);
      }
    }
    this.cache.delete(key);
  }

  async get(key: string): Promise<string | null> {
    const value = this.cache.get(key);
    return value !== undefined ? value : null;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    this.cache.set(key, value);
  }

  async close(): Promise<void> {}

  reset() {
    this.cache.clear();
  }
}

// Git Service Mock
export class MockGitService implements GitService {
  async createSessionBranch(workspace: string, sessionId: string): Promise<string> {
    return `session/${sessionId}`;
  }

  async checkoutSessionBranch(workspace: string, sessionId: string): Promise<void> {}

  async autoCommit(workspace: string, sessionId: string, message: string): Promise<string | null> {
    return `commit-${Date.now()}`;
  }

  async detectConflicts(workspace: string): Promise<any[]> {
    return [];
  }

  async recordConflicts(sessionId: string, conflicts: any[]): Promise<void> {}

  async getSessionBranchStatus(workspace: string, sessionId: string): Promise<any> {
    return { branch: `session/${sessionId}`, ahead: 0, behind: 0, status: 'clean' };
  }

  async mergeSessionToMain(workspace: string, sessionId: string): Promise<any> {
    return { success: true, commitHash: `merge-${Date.now()}` };
  }

  async deleteSessionBranch(workspace: string, sessionId: string): Promise<void> {}
}

// Agent Manager Mock
export class MockAgentManager {
  private agents: Map<string, any> = new Map([
    ['claude-code', { id: 'claude-code', name: 'Claude Code', type: 'anthropic', status: 'offline', endpoint: 'http://claude-code:3001', description: 'Claude Code Agent' }],
    ['open-code', { id: 'open-code', name: 'Open Code', type: 'openai', status: 'offline', endpoint: 'http://open-code:3002', description: 'Open Code Agent' }],
    ['qoderwork', { id: 'qoderwork', name: 'QoderWork', type: 'custom', status: 'offline', endpoint: 'http://qoderwork:3003', description: 'QoderWork Agent' }],
  ]);

  async listAgents(): Promise<any[]> {
    return Array.from(this.agents.values());
  }

  async getAgentInfo(id: string): Promise<any | null> {
    return this.agents.get(id) || null;
  }

  getAgent(id: string): any {
    return this.agents.get(id) ? { execute: async function*() {} } : undefined;
  }

  async updateAgentStatus(id: string, status: string): Promise<void> {
    const agent = this.agents.get(id);
    if (agent) {
      agent.status = status;
    }
  }
}

// 创建测试用的服务实例
export function createTestServices() {
  const db = new MockDatabase() as unknown as Database;
  const redis = new MockRedisService() as unknown as RedisService;
  const gitService = new MockGitService() as unknown as GitService;
  const agentManager = new MockAgentManager();

  return { db, redis, gitService, agentManager };
}