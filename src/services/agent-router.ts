/**
 * Agent Message Router - Agent 间消息路由
 */

import type { Database } from './database.js';
import type {
  AgentMessage,
  CreateMessageInput,
  MessageType,
  MessageStatus,
} from './team/types.js';

export interface MessageRoutingResult {
  message: AgentMessage;
  targetAgentId: string | null;
  targetRoleId: string | null;
}

export interface BroadcastOptions {
  excludeRoles?: string[];
  excludeAgents?: string[];
}

export class AgentMessageRouter {
  constructor(private db: Database) {}

  // =====================================================
  // Message Creation
  // =====================================================

  /**
   * Create and store a message
   */
  async createMessage(input: CreateMessageInput): Promise<AgentMessage> {
    const result = await this.db.execute(
      `INSERT INTO agent_messages (session_id, from_role_id, to_role_id, from_agent_id, to_agent_id, message_type, content, task_id, parent_message_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        input.session_id,
        input.from_role_id || null,
        input.to_role_id || null,
        input.from_agent_id || null,
        input.to_agent_id || null,
        input.message_type,
        input.content,
        input.task_id || null,
        input.parent_message_id || null,
      ]
    );

    const messageId = result.insertId;
    const message = await this.getMessage(messageId);
    if (!message) {
      throw new Error('Failed to create message');
    }
    return message;
  }

  /**
   * Get a message by ID
   */
  async getMessage(id: number): Promise<AgentMessage | null> {
    const message = await this.db.queryOne<any>(
      `SELECT m.*, fr.name as from_role_name, tr.name as to_role_name
       FROM agent_messages m
       LEFT JOIN agent_roles fr ON m.from_role_id = fr.id
       LEFT JOIN agent_roles tr ON m.to_role_id = tr.id
       WHERE m.id = ?`,
      [id]
    );

    if (!message) {
      return null;
    }

    return this.formatMessage(message);
  }

  /**
   * List messages for a session
   */
  async listMessages(sessionId: string, options?: {
    message_type?: MessageType;
    from_role_id?: string;
    to_role_id?: string;
    limit?: number;
  }): Promise<AgentMessage[]> {
    let sql = `SELECT m.*, fr.name as from_role_name, tr.name as to_role_name
               FROM agent_messages m
               LEFT JOIN agent_roles fr ON m.from_role_id = fr.id
               LEFT JOIN agent_roles tr ON m.to_role_id = tr.id
               WHERE m.session_id = ?`;
    const params: any[] = [sessionId];

    if (options?.message_type) {
      sql += ' AND m.message_type = ?';
      params.push(options.message_type);
    }
    if (options?.from_role_id) {
      sql += ' AND m.from_role_id = ?';
      params.push(options.from_role_id);
    }
    if (options?.to_role_id) {
      sql += ' AND m.to_role_id = ?';
      params.push(options.to_role_id);
    }

    sql += ' ORDER BY m.created_at ASC';

    if (options?.limit) {
      sql += ' LIMIT ?';
      params.push(options.limit);
    }

    const messages = await this.db.query<any>(sql, params);
    return messages.map((m) => this.formatMessage(m));
  }

  // =====================================================
  // Message Routing
  // =====================================================

  /**
   * Route a task message to a specific role
   */
  async routeToRole(
    sessionId: string,
    fromRoleId: string | null,
    toRoleId: string,
    content: string,
    task: MessageType = 'task',
    taskId?: string
  ): Promise<MessageRoutingResult> {
    // Get the role to find associated agent
    const role = await this.db.queryOne<any>(
      'SELECT agent_id FROM agent_roles WHERE id = ?',
      [toRoleId]
    );

    const message = await this.createMessage({
      session_id: sessionId,
      from_role_id: fromRoleId,
      to_role_id: toRoleId,
      to_agent_id: role?.agent_id || null,
      message_type: task,
      content,
      task_id: taskId,
    });

    return {
      message,
      targetAgentId: role?.agent_id || null,
      targetRoleId: toRoleId,
    };
  }

  /**
   * Broadcast a message to all roles in a team
   */
  async broadcastToTeam(
    sessionId: string,
    teamId: string,
    fromRoleId: string | null,
    content: string,
    options?: BroadcastOptions
  ): Promise<MessageRoutingResult[]> {
    // Get all roles in the team
    let sql = 'SELECT id, agent_id FROM agent_roles WHERE team_id = ?';
    const params: any[] = [teamId];

    if (options?.excludeRoles?.length) {
      sql += ` AND id NOT IN (${options.excludeRoles.map(() => '?').join(',')})`;
      params.push(...options.excludeRoles);
    }

    const roles = await this.db.query<any>(sql, params);

    // Create messages for each role
    const results: MessageRoutingResult[] = [];
    for (const role of roles) {
      if (options?.excludeAgents?.includes(role.agent_id)) {
        continue;
      }

      const message = await this.createMessage({
        session_id: sessionId,
        from_role_id: fromRoleId,
        to_role_id: role.id,
        to_agent_id: role.agent_id,
        message_type: 'notification',
        content,
      });

      results.push({
        message,
        targetAgentId: role.agent_id,
        targetRoleId: role.id,
      });
    }

    return results;
  }

  /**
   * Hand off a task from one role to another
   */
  async handoff(
    sessionId: string,
    fromRoleId: string,
    toRoleId: string,
    content: string,
    taskId?: string
  ): Promise<MessageRoutingResult> {
    // Get the role to find associated agent
    const toRole = await this.db.queryOne<any>(
      'SELECT agent_id FROM agent_roles WHERE id = ?',
      [toRoleId]
    );

    const fromRole = await this.db.queryOne<any>(
      'SELECT agent_id FROM agent_roles WHERE id = ?',
      [fromRoleId]
    );

    const message = await this.createMessage({
      session_id: sessionId,
      from_role_id: fromRoleId,
      to_role_id: toRoleId,
      from_agent_id: fromRole?.agent_id || null,
      to_agent_id: toRole?.agent_id || null,
      message_type: 'handoff',
      content,
      task_id: taskId,
    });

    return {
      message,
      targetAgentId: toRole?.agent_id || null,
      targetRoleId: toRoleId,
    };
  }

  // =====================================================
  // Message Status
  // =====================================================

  /**
   * Mark a message as delivered
   */
  async markDelivered(messageId: number): Promise<void> {
    await this.db.execute(
      'UPDATE agent_messages SET status = "delivered" WHERE id = ?',
      [messageId]
    );
  }

  /**
   * Mark a message as read
   */
  async markRead(messageId: number): Promise<void> {
    await this.db.execute(
      'UPDATE agent_messages SET status = "read" WHERE id = ?',
      [messageId]
    );
  }

  /**
   * Get pending messages for a role
   */
  async getPendingMessages(sessionId: string, roleId: string): Promise<AgentMessage[]> {
    return this.listMessages(sessionId, {
      to_role_id: roleId,
      message_type: 'task',
    }).then((messages) => messages.filter((m) => m.status === 'pending'));
  }

  /**
   * Get conversation thread
   */
  async getThread(messageId: number): Promise<AgentMessage[]> {
    const messages: AgentMessage[] = [];
    let currentId: number | null = messageId;

    // Get the message and all its parents
    while (currentId) {
      const message = await this.getMessage(currentId);
      if (!message) break;
      messages.unshift(message);
      currentId = message.parent_message_id;
    }

    return messages;
  }

  // =====================================================
  // Helper Methods
  // =====================================================

  private formatMessage(row: any): AgentMessage {
    return {
      id: row.id,
      session_id: row.session_id,
      from_role_id: row.from_role_id,
      to_role_id: row.to_role_id,
      from_agent_id: row.from_agent_id,
      to_agent_id: row.to_agent_id,
      message_type: row.message_type,
      content: row.content,
      task_id: row.task_id,
      parent_message_id: row.parent_message_id,
      status: row.status,
      created_at: row.created_at,
      from_role: row.from_role_name
        ? { id: row.from_role_id, name: row.from_role_name } as any
        : undefined,
      to_role: row.to_role_name
        ? { id: row.to_role_id, name: row.to_role_name } as any
        : undefined,
    };
  }
}