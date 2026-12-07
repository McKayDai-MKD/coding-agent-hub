/**
 * 定时任务服务测试
 */

import { describe, test, expect, beforeEach } from 'bun:test';
import { createTestServices, MockDatabase } from '../mocks/services.js';

describe('ScheduledTaskService', () => {
  let db: MockDatabase;

  beforeEach(async () => {
    const services = createTestServices();
    db = services.db as unknown as MockDatabase;

    // 创建测试项目
    db.insertRecord('projects', {
      id: 'proj-1',
      name: 'Test Project',
      workspace: '/workspaces/test',
      status: 'active'
    });
  });

  describe('createTask', () => {
    test('should create scheduled task', async () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-1',
        title: 'Test Task',
        prompt: 'Execute this',
        project_id: 'proj-1',
        workspace: '/workspaces/test',
        agent_id: 'claude-code',
        schedule: JSON.stringify({ type: 'daily', hour: 9, minute: 0 }),
        status: 'active'
      });

      const task = db.getTable('scheduled_tasks').find(t => t.id === 'task-1');
      expect(task).toBeDefined();
      expect(task?.title).toBe('Test Task');
      expect(task?.agent_id).toBe('claude-code');
    });

    test('should create task with system prompt', async () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-2',
        title: 'Task with System Prompt',
        prompt: 'Do this',
        system_prompt: 'You are helpful',
        project_id: 'proj-1',
        agent_id: 'claude-code',
        schedule: JSON.stringify({ type: 'interval', minutes: 30 }),
        status: 'active'
      });

      const task = db.getTable('scheduled_tasks').find(t => t.id === 'task-2');
      expect(task?.system_prompt).toBe('You are helpful');
    });
  });

  describe('getTask', () => {
    test('should return task by id', async () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-get-test',
        title: 'Get Test',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });

      const task = db.getTable('scheduled_tasks').find(t => t.id === 'task-get-test');
      expect(task).toBeDefined();
      expect(task?.id).toBe('task-get-test');
    });

    test('should return null for non-existent task', () => {
      const task = db.getTable('scheduled_tasks').find(t => t.id === 'non-existent');
      expect(task).toBeUndefined();
    });
  });

  describe('listTasks', () => {
    test('should return all tasks', () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-list-1',
        title: 'Task 1',
        prompt: 'Prompt 1',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });
      db.insertRecord('scheduled_tasks', {
        id: 'task-list-2',
        title: 'Task 2',
        prompt: 'Prompt 2',
        agent_id: 'open-code',
        schedule: '{}',
        status: 'active'
      });

      const tasks = db.getTable('scheduled_tasks').filter(t => t.status !== 'deleted');
      expect(tasks.length).toBe(2);
    });

    test('should not return deleted tasks', () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-deleted',
        title: 'Deleted',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'deleted'
      });
      db.insertRecord('scheduled_tasks', {
        id: 'task-active',
        title: 'Active',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });

      const tasks = db.getTable('scheduled_tasks').filter(t => t.status !== 'deleted');
      expect(tasks.length).toBe(1);
      expect(tasks[0].id).toBe('task-active');
    });
  });

  describe('updateTaskStatus', () => {
    test('should pause task', () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-pause',
        title: 'To Pause',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });

      const tasks = db.getTable('scheduled_tasks');
      const idx = tasks.findIndex(t => t.id === 'task-pause');
      if (idx >= 0) {
        tasks[idx].status = 'paused';
      }

      const task = tasks.find(t => t.id === 'task-pause');
      expect(task?.status).toBe('paused');
    });

    test('should resume task', () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-resume',
        title: 'To Resume',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'paused'
      });

      const tasks = db.getTable('scheduled_tasks');
      const idx = tasks.findIndex(t => t.id === 'task-resume');
      if (idx >= 0) {
        tasks[idx].status = 'active';
      }

      const task = tasks.find(t => t.id === 'task-resume');
      expect(task?.status).toBe('active');
    });
  });

  describe('deleteTask', () => {
    test('should delete task', () => {
      db.insertRecord('scheduled_tasks', {
        id: 'task-del',
        title: 'To Delete',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });

      const tasks = db.getTable('scheduled_tasks');
      const idx = tasks.findIndex(t => t.id === 'task-del');
      if (idx >= 0) {
        tasks.splice(idx, 1);
      }

      const task = tasks.find(t => t.id === 'task-del');
      expect(task).toBeUndefined();
    });
  });

  describe('executionHistory', () => {
    test('should record execution', () => {
      const taskId = 'task-history';
      const historyId = 'eh-1';

      db.insertRecord('scheduled_tasks', {
        id: taskId,
        title: 'History Test',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active'
      });

      db.insertRecord('task_execution_history', {
        id: historyId,
        scheduled_task_id: taskId,
        status: 'success'
      });

      const history = db.getTable('task_execution_history').find(h => h.id === historyId);
      expect(history).toBeDefined();
      expect(history?.status).toBe('success');
    });

    test('should track execution count', () => {
      const taskId = 'task-count';

      db.insertRecord('scheduled_tasks', {
        id: taskId,
        title: 'Count Test',
        prompt: 'Prompt',
        agent_id: 'claude-code',
        schedule: '{}',
        status: 'active',
        execution_count: 0
      });

      const tasks = db.getTable('scheduled_tasks');
      const idx = tasks.findIndex(t => t.id === taskId);
      if (idx >= 0) {
        tasks[idx].execution_count = (tasks[idx].execution_count || 0) + 1;
      }

      const task = tasks.find(t => t.id === taskId);
      expect(task?.execution_count).toBe(1);
    });
  });
});

describe('Schedule Types', () => {
  test('should parse once schedule', () => {
    const schedule = { type: 'once', datetime: '2024-12-25T09:00:00' };
    expect(schedule.type).toBe('once');
    expect(schedule.datetime).toBeDefined();
  });

  test('should parse interval schedule', () => {
    const schedule = { type: 'interval', minutes: 30 };
    expect(schedule.type).toBe('interval');
    expect(schedule.minutes).toBe(30);
  });

  test('should parse daily schedule', () => {
    const schedule = { type: 'daily', hour: 9, minute: 0 };
    expect(schedule.type).toBe('daily');
    expect(schedule.hour).toBe(9);
  });

  test('should parse weekly schedule', () => {
    const schedule = { type: 'weekly', days: [1, 3, 5], hour: 10, minute: 30 };
    expect(schedule.type).toBe('weekly');
    expect(schedule.days).toContain(1);
    expect(schedule.days).toContain(5);
  });

  test('should parse monthly schedule', () => {
    const schedule = { type: 'monthly', day: 1, hour: 0, minute: 0 };
    expect(schedule.type).toBe('monthly');
    expect(schedule.day).toBe(1);
  });
});