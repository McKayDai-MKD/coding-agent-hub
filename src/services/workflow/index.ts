/**
 * Workflow Service - 工作流管理
 */

import type { Database } from '../database.js';
import { WorkflowCRUD } from './crud.js';
import { WorkflowExecutionService } from './execution.js';
import { WorkflowEngine } from './engine.js';
import type {
  WorkflowTemplate,
  CreateWorkflowInput,
  UpdateWorkflowInput,
  WorkflowExecution,
  CreateExecutionInput,
  WorkflowListResponse,
  ExecutionListResponse,
} from './types.js';

export type {
  WorkflowTemplate,
  CreateWorkflowInput,
  UpdateWorkflowInput,
  WorkflowExecution,
  CreateExecutionInput,
  WorkflowListResponse,
  ExecutionListResponse,
  WorkflowStep,
  TriggerType,
  ExecutionStatus,
  ExecutionContext,
  WorkflowEvent,
  WorkflowEventType,
} from './types.js';

export { WorkflowEngine } from './engine.js';
export type { WorkflowEventCallback, ExecuteWorkflowOptions, StepExecutionContext } from './engine.js';

export class WorkflowService {
  private crud: WorkflowCRUD;
  private executionService: WorkflowExecutionService;
  private _engine: WorkflowEngine;

  constructor(db: Database) {
    this.crud = new WorkflowCRUD(db);
    this.executionService = new WorkflowExecutionService(db);
    this._engine = new WorkflowEngine(db);
  }

  // Engine accessor
  get engine(): WorkflowEngine {
    return this._engine;
  }

  // Workflow Template CRUD
  createWorkflow(input: CreateWorkflowInput) {
    return this.crud.createWorkflow(input);
  }

  getWorkflow(id: string) {
    return this.crud.getWorkflow(id);
  }

  listWorkflows(teamId?: string, activeOnly?: boolean) {
    return this.crud.listWorkflows(teamId, activeOnly);
  }

  updateWorkflow(id: string, input: UpdateWorkflowInput) {
    return this.crud.updateWorkflow(id, input);
  }

  deleteWorkflow(id: string) {
    return this.crud.deleteWorkflow(id);
  }

  // Execution CRUD
  createExecution(input: CreateExecutionInput) {
    return this.executionService.createExecution(input);
  }

  getExecution(id: string) {
    return this.executionService.getExecution(id);
  }

  listExecutions(workflowId?: string, sessionId?: string, status?: string) {
    return this.executionService.listExecutions(workflowId, sessionId, status as any);
  }

  // Execution Control (delegated to engine)
  startWorkflow(options: any) {
    return this._engine.startWorkflow(options);
  }

  pauseWorkflow(executionId: string) {
    return this._engine.pauseWorkflow(executionId);
  }

  resumeWorkflow(executionId: string) {
    return this._engine.resumeWorkflow(executionId);
  }

  failWorkflow(executionId: string, error: string) {
    return this._engine.failWorkflow(executionId, error);
  }

  executeStep(executionId: string, stepIndex: number, stepResult: any) {
    return this._engine.executeStep(executionId, stepIndex, stepResult);
  }
}