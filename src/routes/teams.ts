/**
 * Team Routes - 团队管理 API
 */

import { Hono } from 'hono';
import { z } from 'zod';
import type { AppContext } from '../context.js';

export const teamRoutes = new Hono<AppContext>();

// Schemas
const createTeamSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  is_default: z.boolean().optional(),
  config: z.object({
    icon: z.string().optional(),
    color: z.string().optional(),
    maxMembers: z.number().optional(),
    features: z.array(z.string()).optional(),
  }).optional(),
});

const updateTeamSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().nullable().optional(),
  is_default: z.boolean().optional(),
  status: z.enum(['active', 'archived', 'deleted']).optional(),
  config: z.object({
    icon: z.string().optional(),
    color: z.string().optional(),
    maxMembers: z.number().optional(),
    features: z.array(z.string()).optional(),
  }).optional(),
});

const createRoleSchema = z.object({
  name: z.string().min(1).max(100),
  agent_id: z.string().optional(),
  system_prompt: z.string().optional(),
  tools_config: z.object({
    allowed: z.array(z.string()).optional(),
    restricted: z.array(z.string()).optional(),
    config: z.record(z.any()).optional(),
  }).optional(),
  collaboration_mode: z.enum(['sequential', 'parallel', 'supervised']).optional(),
  priority: z.number().optional(),
  max_concurrent_tasks: z.number().optional(),
});

const updateRoleSchema = createRoleSchema.partial();

// Team Routes
teamRoutes.get('/', async (c) => {
  const teamService = c.get('teamService');
  const status = c.req.query('status') as string | undefined;
  const result = await teamService.listTeams(status);
  return c.json(result);
});

teamRoutes.get('/default', async (c) => {
  const teamService = c.get('teamService');
  const result = await teamService.listTeams('active');
  const defaultTeam = result.teams.find((t) => t.is_default);
  return c.json(defaultTeam || null);
});

teamRoutes.get('/:id', async (c) => {
  const teamService = c.get('teamService');
  const id = c.req.param('id');
  const team = await teamService.getTeam(id);

  if (!team) {
    return c.json({ error: 'Team not found' }, 404);
  }

  // Get roles
  const roles = await teamService.listRoles(id);

  return c.json({ ...team, roles });
});

teamRoutes.post('/', async (c) => {
  const teamService = c.get('teamService');
  const body = await c.req.json();
  const parsed = createTeamSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const team = await teamService.createTeam(parsed.data);
    return c.json(team, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

teamRoutes.put('/:id', async (c) => {
  const teamService = c.get('teamService');
  const id = c.req.param('id');
  const body = await c.req.json();
  const parsed = updateTeamSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const team = await teamService.updateTeam(id, parsed.data);
    if (!team) {
      return c.json({ error: 'Team not found' }, 404);
    }
    return c.json(team);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

teamRoutes.delete('/:id', async (c) => {
  const teamService = c.get('teamService');
  const id = c.req.param('id');

  try {
    const success = await teamService.deleteTeam(id);
    if (!success) {
      return c.json({ error: 'Team not found' }, 404);
    }
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

// Role Routes (nested under teams)
teamRoutes.get('/:teamId/roles', async (c) => {
  const teamService = c.get('teamService');
  const teamId = c.req.param('teamId');

  try {
    const roles = await teamService.listRoles(teamId);
    return c.json({ roles });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

teamRoutes.post('/:teamId/roles', async (c) => {
  const teamService = c.get('teamService');
  const teamId = c.req.param('teamId');
  const body = await c.req.json();
  const parsed = createRoleSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const role = await teamService.createRole({
      ...parsed.data,
      team_id: teamId,
    });
    return c.json(role, 201);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

teamRoutes.put('/:teamId/roles/:roleId', async (c) => {
  const teamService = c.get('teamService');
  const roleId = c.req.param('roleId');
  const body = await c.req.json();
  const parsed = updateRoleSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: 'Invalid request', details: parsed.error.errors }, 400);
  }

  try {
    const role = await teamService.updateRole(roleId, parsed.data);
    if (!role) {
      return c.json({ error: 'Role not found' }, 404);
    }
    return c.json(role);
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});

teamRoutes.delete('/:teamId/roles/:roleId', async (c) => {
  const teamService = c.get('teamService');
  const roleId = c.req.param('roleId');

  try {
    const success = await teamService.deleteRole(roleId);
    if (!success) {
      return c.json({ error: 'Role not found' }, 404);
    }
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: String(error) }, 500);
  }
});