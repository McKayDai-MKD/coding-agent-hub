/**
 * 数据库 Mock 服务测试
 * 测试 Mock 服务本身的行为
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { MockDatabase } from '../mocks/services.js';

describe('MockDatabase', () => {
  let db: MockDatabase;

  beforeEach(() => {
    db = new MockDatabase();
  });

  describe('insertRecord', () => {
    test('should insert record into table', () => {
      db.insertRecord('projects', { id: 'p1', name: 'Test', status: 'active' });
      const projects = db.getTable('projects');
      expect(projects.length).toBe(1);
      expect(projects[0].name).toBe('Test');
    });

    test('should add timestamps automatically', () => {
      db.insertRecord('projects', { id: 'p1', name: 'Test' });
      const projects = db.getTable('projects');
      expect(projects[0].created_at).toBeDefined();
      expect(projects[0].updated_at).toBeDefined();
    });
  });

  describe('getTable', () => {
    test('should return empty array for non-existent table', () => {
      const result = db.getTable('nonexistent');
      expect(result).toEqual([]);
    });

    test('should return table data', () => {
      db.insertRecord('projects', { id: 'p1', name: 'Test' });
      const projects = db.getTable('projects');
      expect(projects.length).toBe(1);
    });
  });

  describe('reset', () => {
    test('should clear all data', () => {
      db.insertRecord('projects', { id: 'p1', name: 'Test' });
      db.reset();
      expect(db.getTable('projects').length).toBe(0);
    });

    test('should restore default agents', () => {
      db.reset();
      const agents = db.getTable('agents');
      expect(agents.length).toBe(3);
    });
  });

  describe('agents table', () => {
    test('should have default agents', () => {
      const agents = db.getTable('agents');
      expect(agents.length).toBe(3);
      expect(agents.find(a => a.id === 'claude-code')).toBeDefined();
      expect(agents.find(a => a.id === 'open-code')).toBeDefined();
      expect(agents.find(a => a.id === 'qoderwork')).toBeDefined();
    });
  });
});

describe('MockDatabase Query Operations', () => {
  let db: MockDatabase;

  beforeEach(() => {
    db = new MockDatabase();
  });

  describe('query - basic SELECT', () => {
    test('should select all from table', async () => {
      const agents = await db.query('SELECT * FROM agents');
      expect(agents.length).toBe(3);
    });

    test('should return empty array for empty table', async () => {
      const projects = await db.query('SELECT * FROM projects');
      expect(projects.length).toBe(0);
    });
  });

  describe('query - with LIMIT', () => {
    test('should limit results', async () => {
      const agents = await db.query('SELECT * FROM agents LIMIT 2');
      expect(agents.length).toBe(2);
    });
  });

  describe('queryOne', () => {
    test('should return first result', async () => {
      const agent = await db.queryOne('SELECT * FROM agents');
      expect(agent).toBeDefined();
    });

    test('should return null for empty result', async () => {
      const project = await db.queryOne('SELECT * FROM projects');
      expect(project).toBeNull();
    });
  });

  describe('execute - INSERT', () => {
    test('should insert data', async () => {
      await db.execute(
        'INSERT INTO projects (id, name, workspace, status) VALUES (?, ?, ?, ?)',
        ['p1', 'Test', '/workspaces/test', 'active']
      );
      const projects = db.getTable('projects');
      expect(projects.length).toBe(1);
    });
  });

  describe('execute - UPDATE', () => {
    test('should update data', async () => {
      db.insertRecord('projects', { id: 'p1', name: 'Original', status: 'active' });
      await db.execute('UPDATE projects SET name = ? WHERE id = ?', ['Updated', 'p1']);
      const project = db.getTable('projects')[0];
      expect(project.name).toBe('Updated');
    });
  });

  describe('execute - DELETE', () => {
    test('should delete data', async () => {
      db.insertRecord('projects', { id: 'p1', name: 'Test' });
      await db.execute('DELETE FROM projects WHERE id = ?', ['p1']);
      expect(db.getTable('projects').length).toBe(0);
    });
  });
});