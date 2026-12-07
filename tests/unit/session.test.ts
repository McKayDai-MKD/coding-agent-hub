/**
 * Session 服务测试
 * 专注于服务行为验证
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { createTestServices, MockDatabase, MockRedisService, MockGitService } from '../mocks/services.js';
import { SessionCRUD } from '../../src/services/session/crud.js';
import { SessionMessages } from '../../src/services/session/messages.js';

describe('SessionCRUD', () => {
  let sessionCRUD: SessionCRUD;
  let db: MockDatabase;
  let redis: MockRedisService;
  let gitService: MockGitService;

  beforeEach(async () => {
    const services = createTestServices();
    db = services.db as unknown as MockDatabase;
    redis = services.redis as unknown as MockRedisService;
    gitService = services.gitService as unknown as MockGitService;
    sessionCRUD = new SessionCRUD(db as any, redis as any, gitService as any);
  });

  describe('createSession', () => {
    test('should create session with required fields', async () => {
      const session = await sessionCRUD.createSession('claude-code');
      expect(session).toBeDefined();
      expect(session.id).toBeDefined();
      expect(session.agent_id).toBe('claude-code');
      expect(session.status).toBe('active');
    });

    test('should create session with all fields', async () => {
      db.insertRecord('projects', { id: 'proj-1', name: 'Test', workspace: '/test', status: 'active' });
      const session = await sessionCRUD.createSession('open-code', 'proj-1', '/workspaces/test', 'My Session', 'INTJ');
      expect(session.project_id).toBe('proj-1');
      expect(session.title).toBe('My Session');
      expect(session.mbti_type).toBe('INTJ');
    });

    test('should create git branch when workspace provided', async () => {
      const session = await sessionCRUD.createSession('claude-code', undefined, '/workspaces/test');
      expect(session.git_branch).toBeDefined();
      expect(session.git_branch).toContain('session/');
    });

    test('should use default MBTI type', async () => {
      const session = await sessionCRUD.createSession('claude-code');
      expect(session.mbti_type).toBe('INTP');
    });
  });

  describe('getSession', () => {
    test('should return session by id', async () => {
      const created = await sessionCRUD.createSession('claude-code', undefined, '/workspaces/test', 'Find Me');
      const found = await sessionCRUD.getSession(created.id);
      expect(found).not.toBeNull();
      expect(found?.title).toBe('Find Me');
    });

    test('should return null for non-existent session', async () => {
      const session = await sessionCRUD.getSession('non-existent');
      expect(session).toBeNull();
    });
  });

  describe('listSessions', () => {
    test('should return all non-deleted sessions', async () => {
      await sessionCRUD.createSession('claude-code', undefined, undefined, 'Session 1');
      await sessionCRUD.createSession('open-code', undefined, undefined, 'Session 2');
      const sessions = await sessionCRUD.listSessions();
      expect(sessions.length).toBe(2);
    });
  });

  describe('updateSession', () => {
    test('should update session title', async () => {
      const session = await sessionCRUD.createSession('claude-code', undefined, undefined, 'Original Title');
      await sessionCRUD.updateSession(session.id, { title: 'New Title' });
      const updated = await sessionCRUD.getSession(session.id);
      expect(updated?.title).toBe('New Title');
    });

    test('should update session status', async () => {
      const session = await sessionCRUD.createSession('claude-code');
      await sessionCRUD.updateSession(session.id, { status: 'completed' });
      const updated = await sessionCRUD.getSession(session.id);
      expect(updated?.status).toBe('completed');
    });

    test('should update metadata', async () => {
      const session = await sessionCRUD.createSession('claude-code');
      await sessionCRUD.updateSession(session.id, { metadata: { key: 'value' } });
      const updated = await sessionCRUD.getSession(session.id);
      expect(updated?.metadata).toEqual({ key: 'value' });
    });
  });
});

describe('SessionMessages', () => {
  let sessionMessages: SessionMessages;
  let db: MockDatabase;
  let sessionId: string;

  beforeEach(async () => {
    const services = createTestServices();
    db = services.db as unknown as MockDatabase;
    sessionMessages = new SessionMessages(db as any);
    sessionId = 'test-session';
    db.insertRecord('sessions', { id: sessionId, agent_id: 'claude-code', status: 'active' });
  });

  describe('addMessage', () => {
    test('should add user message', async () => {
      await sessionMessages.addMessage(sessionId, 'user', 'Hello, AI!');
      const messages = db.getTable('messages').filter(m => m.session_id === sessionId);
      expect(messages.length).toBe(1);
      expect(messages[0].role).toBe('user');
      expect(messages[0].content).toBe('Hello, AI!');
    });

    test('should add agent message', async () => {
      await sessionMessages.addMessage(sessionId, 'agent', 'Hello, human!');
      const messages = db.getTable('messages').filter(m => m.session_id === sessionId);
      expect(messages.length).toBe(1);
      expect(messages[0].role).toBe('agent');
    });
  });

  describe('getMessages', () => {
    test('should return messages', async () => {
      await sessionMessages.addMessage(sessionId, 'user', 'First');
      await sessionMessages.addMessage(sessionId, 'agent', 'Second');
      const messages = await sessionMessages.getMessages(sessionId);
      expect(messages.length).toBe(2);
    });

    test('should return empty array for session with no messages', async () => {
      const messages = await sessionMessages.getMessages('empty-session');
      expect(messages).toBeArray();
      expect(messages.length).toBe(0);
    });
  });

  describe('recordFileChange', () => {
    test('should record file creation', async () => {
      await sessionMessages.recordFileChange(sessionId, '/new-file.ts', 'created', 'new content');
      const changes = db.getTable('file_changes').filter(f => f.session_id === sessionId);
      expect(changes.length).toBe(1);
      expect(changes[0].path).toBe('/new-file.ts');
      expect(changes[0].action).toBe('created');
    });

    test('should record file modification with diff', async () => {
      await sessionMessages.recordFileChange(sessionId, '/modified.ts', 'modified', 'new content', '@@ diff @@');
      const changes = db.getTable('file_changes').filter(f => f.session_id === sessionId);
      expect(changes[0].action).toBe('modified');
      expect(changes[0].diff).toBe('@@ diff @@');
    });

    test('should record file deletion', async () => {
      await sessionMessages.recordFileChange(sessionId, '/deleted.ts', 'deleted');
      const changes = db.getTable('file_changes').filter(f => f.session_id === sessionId);
      expect(changes[0].action).toBe('deleted');
    });
  });
});