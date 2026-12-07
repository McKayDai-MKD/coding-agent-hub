/**
 * API 集成测试
 * 测试 HTTP 端点的完整请求/响应流程
 */

import { describe, test, expect, beforeEach, beforeAll } from 'bun:test';
import { Hono } from 'hono';
import { projectRoutes } from '../../src/routes/projects.js';
import { sessionRoutes } from '../../src/routes/sessions.js';
import { agentRoutes } from '../../src/routes/agents.js';
import { createTestServices, MockDatabase, MockAgentManager } from '../mocks/services.js';
import type { AppContext } from '../../src/context.js';

// 创建测试应用
function createTestApp() {
  const app = new Hono<AppContext>();
  const services = createTestServices();
  const db = services.db as unknown as MockDatabase;
  const agentManager = services.agentManager;

  // 注入 mock 服务
  app.use('*', async (c, next) => {
    c.set('db', services.db as any);
    c.set('redis', services.redis as any);
    c.set('agentManager', agentManager as any);
    c.set('sessionService', {
      getSession: async (id: string) => {
        const sessions = db.getTable('sessions');
        return sessions.find((s: any) => s.id === id && s.status !== 'deleted') || null;
      },
      createSession: async (agentId: string, projectId?: string, workspace?: string, title?: string, mbtiType?: string) => {
        const id = `sess-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        db.insertRecord('sessions', {
          id,
          agent_id: agentId,
          project_id: projectId || null,
          workspace: workspace || null,
          title: title || null,
          mbti_type: mbtiType || 'INTP',
          status: 'active',
          git_branch: null,
          git_status: null,
          metadata: null
        });
        return db.getTable('sessions').find((s: any) => s.id === id);
      },
      listSessions: async (status?: string, limit = 50) => {
        let sessions = db.getTable('sessions');
        if (status && status !== 'deleted') {
          sessions = sessions.filter((s: any) => s.status === status);
        } else {
          sessions = sessions.filter((s: any) => s.status !== 'deleted');
        }
        return sessions.slice(0, limit);
      },
      updateSession: async (id: string, updates: any) => {
        const sessions = db.getTable('sessions');
        const idx = sessions.findIndex((s: any) => s.id === id);
        if (idx >= 0) {
          Object.assign(sessions[idx], updates, { updated_at: new Date() });
        }
      },
      deleteSession: async (id: string) => {
        const sessions = db.getTable('sessions');
        const idx = sessions.findIndex((s: any) => s.id === id);
        if (idx >= 0) {
          sessions[idx].status = 'deleted';
          sessions[idx].deleted_at = new Date();
        }
      },
      getMessages: async (sessionId: string, limit = 100) => {
        return db.getTable('messages').filter((m: any) => m.session_id === sessionId).slice(0, limit);
      },
      getFileChanges: async (sessionId: string) => {
        return db.getTable('file_changes').filter((f: any) => f.session_id === sessionId);
      },
      addMessage: async (sessionId: string, role: string, content: string) => {
        db.insertRecord('messages', { session_id: sessionId, role, content });
      },
    } as any);
    c.set('projectService', {
      createProject: async (name: string, workspace: string, description?: string, defaultAgent?: string) => {
        const id = `proj-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const ws = workspace.startsWith('/') ? workspace : `/workspaces/${workspace}`;
        db.insertRecord('projects', {
          id,
          name,
          workspace: ws,
          description: description || null,
          default_agent: defaultAgent || null,
          status: 'active',
          metadata: null
        });
        return db.getTable('projects').find((p: any) => p.id === id);
      },
      getProject: async (id: string) => {
        const projects = db.getTable('projects');
        return projects.find((p: any) => p.id === id && p.status !== 'deleted') || null;
      },
      listProjects: async (status?: string) => {
        let projects = db.getTable('projects');
        if (status) {
          projects = projects.filter((p: any) => p.status === status);
        } else {
          projects = projects.filter((p: any) => p.status !== 'deleted');
        }
        // 添加 session_count
        const sessions = db.getTable('sessions');
        return projects.map(p => ({
          ...p,
          session_count: sessions.filter((s: any) => s.project_id === p.id && s.status !== 'deleted').length
        }));
      },
      updateProject: async (id: string, updates: any) => {
        const projects = db.getTable('projects');
        const idx = projects.findIndex((p: any) => p.id === id);
        if (idx >= 0) {
          Object.assign(projects[idx], updates, { updated_at: new Date() });
        }
      },
      deleteProject: async (id: string) => {
        const projects = db.getTable('projects');
        const sessions = db.getTable('sessions');

        // 软删除 sessions
        sessions.forEach((s: any) => {
          if (s.project_id === id && s.status !== 'deleted') {
            s.status = 'deleted';
            s.deleted_at = new Date();
          }
        });

        // 软删除项目
        const idx = projects.findIndex((p: any) => p.id === id);
        if (idx >= 0) {
          projects[idx].status = 'deleted';
        }

        return { deletedSessions: sessions.filter((s: any) => s.project_id === id).length };
      },
      getProjectStats: async (id: string) => {
        const sessions = db.getTable('sessions').filter((s: any) => s.project_id === id && s.status !== 'deleted');
        const sessionIds = sessions.map((s: any) => s.id);
        const messages = db.getTable('messages').filter((m: any) => sessionIds.includes(m.session_id));
        return { session_count: sessions.length, message_count: messages.length };
      },
    } as any);
    c.set('gitService', {} as any);
    await next();
  });

  app.route('/api/projects', projectRoutes);
  app.route('/api/sessions', sessionRoutes);
  app.route('/api/agents', agentRoutes);

  return { app, db };
}

describe('Project API', () => {
  let app: Hono<AppContext>;
  let db: MockDatabase;

  beforeAll(() => {
    const result = createTestApp();
    app = result.app;
    db = result.db;
  });

  describe('POST /api/projects', () => {
    test('should create project', async () => {
      const res = await app.request('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Test Project', workspace: '/workspaces/test' }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.name).toBe('Test Project');
      expect(data.id).toBeDefined();
    });

    test('should reject invalid input', async () => {
      const res = await app.request('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '' }), // 缺少 workspace
      });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/projects', () => {
    test('should return project list', async () => {
      const res = await app.request('/api/projects');
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('GET /api/projects/:id', () => {
    test('should return single project', async () => {
      const createRes = await app.request('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Get Test', workspace: '/workspaces/get' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/projects/${created.id}`);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.name).toBe('Get Test');
    });

    test('should return 404 for non-existent project', async () => {
      const res = await app.request('/api/projects/non-existent');
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/projects/:id', () => {
    test('should update project', async () => {
      const createRes = await app.request('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Before Update', workspace: '/workspaces/upd' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/projects/${created.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'After Update' }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.name).toBe('After Update');
    });
  });

  describe('DELETE /api/projects/:id', () => {
    test('should soft delete project', async () => {
      const createRes = await app.request('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'To Delete', workspace: '/workspaces/del' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/projects/${created.id}`, { method: 'DELETE' });
      expect(res.status).toBe(200);

      // 确认已删除
      const getRes = await app.request(`/api/projects/${created.id}`);
      expect(getRes.status).toBe(404);
    });
  });
});

describe('Session API', () => {
  let app: Hono<AppContext>;

  beforeAll(() => {
    const result = createTestApp();
    app = result.app;
  });

  describe('POST /api/sessions', () => {
    test('should create session', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: 'claude-code', title: 'Test Session' }),
      });

      expect(res.status).toBe(201);
      const data = await res.json();
      expect(data.agent_id).toBe('claude-code');
      expect(data.title).toBe('Test Session');
    });

    test('should reject missing agentId', async () => {
      const res = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'No Agent' }),
      });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/sessions', () => {
    test('should return session list', async () => {
      await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: 'claude-code' }),
      });

      const res = await app.request('/api/sessions');
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
    });
  });

  describe('GET /api/sessions/:id', () => {
    test('should return single session', async () => {
      const createRes = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: 'open-code', title: 'Find Me' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/sessions/${created.id}`);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.title).toBe('Find Me');
    });

    test('should return 404 for non-existent session', async () => {
      const res = await app.request('/api/sessions/non-existent');
      expect(res.status).toBe(404);
    });
  });

  describe('PUT /api/sessions/:id', () => {
    test('should update session title', async () => {
      const createRes = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: 'claude-code', title: 'Original' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/sessions/${created.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Updated' }),
      });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.title).toBe('Updated');
    });
  });

  describe('DELETE /api/sessions/:id', () => {
    test('should soft delete session', async () => {
      const createRes = await app.request('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: 'qoderwork' }),
      });
      const created = await createRes.json();

      const res = await app.request(`/api/sessions/${created.id}`, { method: 'DELETE' });
      expect(res.status).toBe(200);

      const getRes = await app.request(`/api/sessions/${created.id}`);
      expect(getRes.status).toBe(404);
    });
  });
});

describe('Agent API', () => {
  let app: Hono<AppContext>;

  beforeAll(() => {
    const result = createTestApp();
    app = result.app;
  });

  describe('GET /api/agents', () => {
    test('should return agent list', async () => {
      const res = await app.request('/api/agents');
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(3); // 3 个预置 agents
    });
  });

  describe('GET /api/agents/:id', () => {
    test('should return agent details', async () => {
      const res = await app.request('/api/agents/claude-code');
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.id).toBe('claude-code');
      expect(data.name).toBe('Claude Code');
    });

    test('should return 404 for non-existent agent', async () => {
      const res = await app.request('/api/agents/non-existent');
      expect(res.status).toBe(404);
    });
  });
});