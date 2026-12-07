/**
 * Team Service - 团队和角色管理
 */

import type { Database } from '../database.js';
import { TeamCRUD } from './crud.js';
import type {
  Team,
  CreateTeamInput,
  UpdateTeamInput,
  AgentRole,
  CreateRoleInput,
  UpdateRoleInput,
  TeamListResponse,
} from './types.js';

export type {
  Team,
  CreateTeamInput,
  UpdateTeamInput,
  AgentRole,
  CreateRoleInput,
  UpdateRoleInput,
  TeamListResponse,
  TeamConfig,
  TeamStatus,
  CollaborationMode,
  ToolsConfig,
} from './types.js';

export class TeamService {
  private crud: TeamCRUD;

  constructor(db: Database) {
    this.crud = new TeamCRUD(db);
  }

  // Team CRUD
  createTeam = (input: CreateTeamInput) => this.crud.createTeam(input);
  getTeam = (id: string) => this.crud.getTeam(id);
  listTeams = (status?: string) => this.crud.listTeams(status);
  updateTeam = (id: string, input: UpdateTeamInput) => this.crud.updateTeam(id, input);
  deleteTeam = (id: string) => this.crud.deleteTeam(id);

  // Role CRUD
  createRole = (input: CreateRoleInput) => this.crud.createRole(input);
  getRole = (id: string) => this.crud.getRole(id);
  listRoles = (teamId: string) => this.crud.listRoles(teamId);
  updateRole = (id: string, input: UpdateRoleInput) => this.crud.updateRole(id, input);
  deleteRole = (id: string) => this.crud.deleteRole(id);
}