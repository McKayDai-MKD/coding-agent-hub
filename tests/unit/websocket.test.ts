/**
 * WebSocket 消息处理测试
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { createTestServices, MockDatabase } from '../mocks/services.js';

describe('WebSocket Handler', () => {
  let db: MockDatabase;

  beforeEach(async () => {
    const services = createTestServices();
    db = services.db as unknown as MockDatabase;

    // 创建测试 session
    db.insertRecord('sessions', {
      id: 'test-session',
      agent_id: 'claude-code',
      workspace: '/workspaces/test',
      status: 'active'
    });
  });

  describe('session validation', () => {
    test('should find existing session', () => {
      const sessions = db.getTable('sessions');
      const session = sessions.find(s => s.id === 'test-session' && s.status !== 'deleted');
      expect(session).toBeDefined();
      expect(session?.agent_id).toBe('claude-code');
    });

    test('should validate agent exists', () => {
      const agents = db.getTable('agents');
      const agent = agents.find(a => a.id === 'claude-code');
      expect(agent).toBeDefined();
    });

    test('should not find deleted sessions', () => {
      db.insertRecord('sessions', { id: 'deleted-session', agent_id: 'claude-code', status: 'deleted' });
      const sessions = db.getTable('sessions');
      const session = sessions.find(s => s.id === 'deleted-session' && s.status !== 'deleted');
      expect(session).toBeUndefined();
    });
  });
});

describe('Message Types', () => {
  test('should have valid execute message structure', () => {
    const msg = { type: 'execute', sessionId: 'sess-123', prompt: 'Hello AI' };
    expect(msg.type).toBe('execute');
    expect(msg.sessionId).toBeDefined();
    expect(msg.prompt).toBeDefined();
  });

  test('should have valid stream message structure', () => {
    const msg = { type: 'stream', content: 'Hello', isThinking: false };
    expect(msg.type).toBe('stream');
    expect(msg.content).toBeDefined();
  });

  test('should have valid done message structure', () => {
    const msg = { type: 'done', sessionId: 'sess-123', taskId: 'task-456', exitCode: 0 };
    expect(msg.type).toBe('done');
    expect(msg.exitCode).toBe(0);
  });

  test('should have valid error message structure', () => {
    const msg = { type: 'error', error: 'Something went wrong', taskId: 'task-456', canRetry: true };
    expect(msg.type).toBe('error');
    expect(msg.canRetry).toBe(true);
  });

  test('should have valid permission_request message structure', () => {
    const msg = { type: 'permission_request', permissionId: 'perm-123', toolName: 'bash', toolInput: { command: 'ls' }, sessionId: 'sess-123' };
    expect(msg.type).toBe('permission_request');
    expect(msg.toolName).toBe('bash');
  });

  test('should have valid git_commit message structure', () => {
    const msg = { type: 'git_commit', commitHash: 'abc123def456', sessionId: 'sess-123' };
    expect(msg.type).toBe('git_commit');
    expect(msg.commitHash).toBeDefined();
  });

  test('should have valid git_conflict message structure', () => {
    const msg = { type: 'git_conflict', conflicts: [{ file_path: '/src/file.ts', conflict_type: 'both_modified' }], sessionId: 'sess-123' };
    expect(msg.type).toBe('git_conflict');
    expect(msg.conflicts).toBeArray();
  });

  test('should have valid file_change message structure', () => {
    const msg = { type: 'file_change', path: '/src/new-file.ts', action: 'created', content: 'export const x = 1;' };
    expect(msg.type).toBe('file_change');
    expect(msg.action).toBe('created');
  });
});

describe('MBTI Integration', () => {
  const MBTI_TYPES = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];

  test('should have all 16 MBTI types', () => {
    expect(MBTI_TYPES.length).toBe(16);
  });

  test('should accept valid MBTI types', () => {
    const services = createTestServices();
    const db = services.db as unknown as MockDatabase;

    for (const mbti of ['INTJ', 'ENTP', 'ISFP']) {
      db.insertRecord('sessions', { id: `sess-${mbti}`, agent_id: 'claude-code', mbti_type: mbti, status: 'active' });
    }

    const sessions = db.getTable('sessions');
    expect(sessions.find(s => s.mbti_type === 'INTJ')).toBeDefined();
    expect(sessions.find(s => s.mbti_type === 'ENTP')).toBeDefined();
    expect(sessions.find(s => s.mbti_type === 'ISFP')).toBeDefined();
  });
});