/**
 * 项目服务测试
 * 专注于服务行为验证
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { createTestServices, MockDatabase, MockRedisService } from '../mocks/services.js';
import { ProjectService } from '../../src/services/project.js';

describe('ProjectService', () => {
  let projectService: ProjectService;
  let db: MockDatabase;
  let redis: MockRedisService;

  beforeEach(async () => {
    const services = createTestServices();
    db = services.db as unknown as MockDatabase;
    redis = services.redis as unknown as MockRedisService;
    projectService = new ProjectService(db as any, redis as any);
  });

  describe('createProject', () => {
    test('should create project with required fields', async () => {
      const project = await projectService.createProject('Test Project', '/workspaces/test');

      expect(project).toBeDefined();
      expect(project.id).toBeDefined();
      expect(project.name).toBe('Test Project');
      expect(project.workspace).toBe('/workspaces/test');
      expect(project.status).toBe('active');
    });

    test('should create project with all fields', async () => {
      const project = await projectService.createProject(
        'Full Project',
        '/workspaces/full',
        'Test description',
        'claude-code'
      );

      expect(project.name).toBe('Full Project');
      expect(project.description).toBe('Test description');
      expect(project.default_agent).toBe('claude-code');
    });

    test('should normalize workspace path', async () => {
      const project1 = await projectService.createProject('Test 1', 'my-project');
      expect(project1.workspace).toBe('/workspaces/my-project');

      const project2 = await projectService.createProject('Test 2', '/workspaces/another');
      expect(project2.workspace).toBe('/workspaces/another');
    });

    test('should generate unique IDs', async () => {
      const project1 = await projectService.createProject('Project 1', '/workspaces/p1');
      const project2 = await projectService.createProject('Project 2', '/workspaces/p2');
      expect(project1.id).not.toBe(project2.id);
    });
  });

  describe('getProject', () => {
    test('should return project by id', async () => {
      const created = await projectService.createProject('Find Me', '/workspaces/find');
      const found = await projectService.getProject(created.id);
      expect(found).not.toBeNull();
      expect(found?.name).toBe('Find Me');
    });

    test('should return null for non-existent project', async () => {
      const project = await projectService.getProject('non-existent-id');
      expect(project).toBeNull();
    });
  });

  describe('listProjects', () => {
    test('should return all non-deleted projects', async () => {
      await projectService.createProject('Project A', '/workspaces/a');
      await projectService.createProject('Project B', '/workspaces/b');
      const projects = await projectService.listProjects();
      expect(projects.length).toBe(2);
    });
  });

  describe('updateProject', () => {
    test('should update project name', async () => {
      const created = await projectService.createProject('Original', '/workspaces/orig');
      await projectService.updateProject(created.id, { name: 'Updated' });
      const updated = await projectService.getProject(created.id);
      expect(updated?.name).toBe('Updated');
    });

    test('should update multiple fields', async () => {
      const created = await projectService.createProject('Original', '/workspaces/orig');
      await projectService.updateProject(created.id, {
        name: 'New Name',
        description: 'New Description',
        default_agent: 'qoderwork'
      });
      const updated = await projectService.getProject(created.id);
      expect(updated?.name).toBe('New Name');
      expect(updated?.description).toBe('New Description');
      expect(updated?.default_agent).toBe('qoderwork');
    });
  });

  describe('deleteProject', () => {
    test('should soft delete project', async () => {
      const created = await projectService.createProject('To Delete', '/workspaces/del');
      const result = await projectService.deleteProject(created.id);
      expect(result.deletedSessions).toBe(0);
      const deleted = await projectService.getProject(created.id);
      expect(deleted).toBeNull();
    });
  });

  describe('getProjectSessions', () => {
    test('should return sessions for project', async () => {
      const project = await projectService.createProject('With Sessions', '/workspaces/ws');
      db.insertRecord('sessions', { id: 's1', project_id: project.id, agent_id: 'claude-code', status: 'active' });
      db.insertRecord('sessions', { id: 's2', project_id: project.id, agent_id: 'open-code', status: 'active' });
      const sessions = await projectService.getProjectSessions(project.id);
      expect(sessions.length).toBe(2);
    });
  });

  describe('getProjectStats', () => {
    test('should return session and message counts', async () => {
      const project = await projectService.createProject('Stats Test', '/workspaces/stats');
      db.insertRecord('sessions', { id: 's1', project_id: project.id, agent_id: 'claude-code', status: 'active' });
      db.insertRecord('messages', { id: 1, session_id: 's1', role: 'user', content: 'Hello' });
      db.insertRecord('messages', { id: 2, session_id: 's1', role: 'agent', content: 'Hi' });
      const stats = await projectService.getProjectStats(project.id);
      expect(stats.session_count).toBe(1);
      expect(stats.message_count).toBe(2);
    });

    test('should return zeros for empty project', async () => {
      const project = await projectService.createProject('Empty', '/workspaces/empty');
      const stats = await projectService.getProjectStats(project.id);
      expect(stats.session_count).toBe(0);
      expect(stats.message_count).toBe(0);
    });
  });
});