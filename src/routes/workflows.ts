/**
 * Workflow Routes - 工作流管理 API
 */

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppContext } from '../context.js';

export const workflowRoutes = new Hono<AppContext>();

// Schemas
const workflowStepSchema = z.object({
  step: z.number(),
  role_id: z.string(),
  action: z.string(),
  name: z.string(),
  description: z.string().optional(),
  timeout: z.number().optional(),
  retry_count: z.number().optional(),
});

const createWorkflowSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  team_id: z.string().optional(),
  steps: z.array(workflowStepSchema).min(1),
  trigger_type: z.enum(['manual', 'auto', 'scheduled']).optional(),
  is_active: z.boolean().optional(),
});

const updateWorkflowSchema = createWorkflowSchema.partial();

const executeWorkflowSchema = z.object({
  session_id: z.string(),
  initial_prompt: z.string(),
});

const stepResultSchema = z.object({
  success: z.boolean(),
  result: z.any().optional(),
  error: z.string().optional(),
});

// Workflow Template Routes
workflowRoutes.get('/', async (c) => {
  const workflowService = c.get('workflowService');
  const teamId = c.req.query('team_id');
  const activeOnly = c.req.query('active_only') === 'true';

  try {
    const result = await workflowService.listWorkflows(teamId, activeOnly);
    return c.json(result);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.get('/:id', async (c) => {
  const workflowService = c.get('workflowService');
  const id = c.req.param('id');

  try {
    const workflow = await workflowService.getWorkflow(id);
    if (!workflow) {
      return c.json({ error: 'Workflow not found' }, 404);
    }
    return c.json(workflow);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.post('/', async (c) => {
  const workflowService = c.get('workflowService');
  const body = await c.req.json();
  const parsed = createWorkflowSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const workflow = await workflowService.createWorkflow(parsed.data);
    return c.json(workflow, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.put('/:id', async (c) => {
  const workflowService = c.get('workflowService');
  const id = c.req.param('id');
  const body = await c.req.json();
  const parsed = updateWorkflowSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const workflow = await workflowService.updateWorkflow(id, parsed.data);
    if (!workflow) {
      return c.json({ error: 'Workflow not found' }, 404);
    }
    return c.json(workflow);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.delete('/:id', async (c) => {
  const workflowService = c.get('workflowService');
  const id = c.req.param('id');

  try {
    const success = await workflowService.deleteWorkflow(id);
    if (!success) {
      return c.json({ error: 'Workflow not found' }, 404);
    }
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// Workflow Execution Routes
workflowRoutes.post('/:id/execute', async (c) => {
  const workflowService = c.get('workflowService');
  const id = c.req.param('id');
  const body = await c.req.json();
  const parsed = executeWorkflowSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const execution = await workflowService.startWorkflow({
      workflowId: id,
      sessionId: parsed.data.session_id,
      initialPrompt: parsed.data.initial_prompt,
    });
    return c.json(execution, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// Execution Routes
workflowRoutes.get('/executions/:executionId', async (c) => {
  const workflowService = c.get('workflowService');
  const executionId = c.req.param('executionId');

  try {
    const execution = await workflowService.getExecution(executionId);
    if (!execution) {
      return c.json({ error: 'Execution not found' }, 404);
    }
    return c.json(execution);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.post('/executions/:executionId/pause', async (c) => {
  const workflowService = c.get('workflowService');
  const executionId = c.req.param('executionId');

  try {
    const execution = await workflowService.pauseWorkflow(executionId);
    if (!execution) {
      return c.json({ error: 'Execution not found' }, 404);
    }
    return c.json(execution);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.post('/executions/:executionId/resume', async (c) => {
  const workflowService = c.get('workflowService');
  const executionId = c.req.param('executionId');

  try {
    const execution = await workflowService.resumeWorkflow(executionId);
    if (!execution) {
      return c.json({ error: 'Execution not found' }, 404);
    }
    return c.json(execution);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

workflowRoutes.post('/executions/:executionId/step/:stepIndex', async (c) => {
  const workflowService = c.get('workflowService');
  const executionId = c.req.param('executionId');
  const stepIndex = parseInt(c.req.param('stepIndex'));
  const body = await c.req.json();
  const parsed = stepResultSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const execution = await workflowService.executeStep(
      executionId,
      stepIndex,
      parsed.data
    );
    if (!execution) {
      return c.json({ error: 'Execution not found' }, 404);
    }
    return c.json(execution);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// List executions for a workflow
workflowRoutes.get('/:id/executions', async (c) => {
  const workflowService = c.get('workflowService');
  const id = c.req.param('id');
  const status = c.req.query('status');

  try {
    const result = await workflowService.listExecutions(id, undefined, status);
    return c.json(result);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// List executions for a session
workflowRoutes.get('/sessions/:sessionId/executions', async (c) => {
  const workflowService = c.get('workflowService');
  const sessionId = c.req.param('sessionId');

  try {
    const result = await workflowService.listExecutions(undefined, sessionId);
    return c.json(result);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});