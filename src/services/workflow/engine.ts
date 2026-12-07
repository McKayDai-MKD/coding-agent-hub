/**
 * Workflow Engine - 工作流执行引擎
 */

import type { Database } from '../database.js';
import type {
  WorkflowTemplate,
  WorkflowExecution,
  WorkflowEvent,
  WorkflowStep,
  ExecutionContext,
} from './types.js';
import { WorkflowCRUD } from './crud.js';
import { WorkflowExecutionService } from './execution.js';
import { TeamService } from '../team/index.js';

export type WorkflowEventCallback = (event: WorkflowEvent) => void;

export interface ExecuteWorkflowOptions {
  sessionId: string;
  workflowId: string;
  initialPrompt: string;
  onEvent?: WorkflowEventCallback;
}

export interface StepExecutionContext {
  step: WorkflowStep;
  execution: WorkflowExecution;
  workflow: WorkflowTemplate;
  context: ExecutionContext;
  previousResults: Record<string, any>;
}

export class WorkflowEngine {
  private crud: WorkflowCRUD;
  private executionService: WorkflowExecutionService;
  private teamService: TeamService;
  private eventCallbacks: Map<string, WorkflowEventCallback[]> = new Map();

  constructor(private db: Database) {
    this.crud = new WorkflowCRUD(db);
    this.executionService = new WorkflowExecutionService(db);
    this.teamService = new TeamService(db);
  }

  // =====================================================
  // Workflow Execution
  // =====================================================

  /**
   * Start a workflow execution
   */
  async startWorkflow(options: ExecuteWorkflowOptions): Promise<WorkflowExecution> {
    const { sessionId, workflowId, initialPrompt, onEvent } = options;

    // Get workflow
    const workflow = await this.crud.getWorkflow(workflowId);
    if (!workflow) {
      throw new Error(`Workflow not found: ${workflowId}`);
    }

    if (!workflow.is_active) {
      throw new Error(`Workflow is not active: ${workflowId}`);
    }

    // Create execution
    const execution = await this.executionService.createExecution({
      workflow_id: workflowId,
      session_id: sessionId,
      context: {
        current_prompt: initialPrompt,
        step_results: {},
        variables: {},
      },
    });

    // Register event callback
    if (onEvent) {
      this.registerCallback(execution.id, onEvent);
    }

    // Start execution
    await this.executionService.startExecution(execution.id);

    // Emit start event
    this.emitEvent({
      type: 'workflow_start',
      executionId: execution.id,
      workflowId: workflow.id,
      sessionId,
      timestamp: Date.now(),
    });

    return execution;
  }

  /**
   * Execute a single step and advance
   */
  async executeStep(executionId: string, stepIndex: number, stepResult: any): Promise<WorkflowExecution | null> {
    const execution = await this.executionService.getExecution(executionId);
    if (!execution) {
      throw new Error(`Execution not found: ${executionId}`);
    }

    if (execution.status !== 'running') {
      throw new Error(`Execution is not running: ${executionId}`);
    }

    const workflow = await this.crud.getWorkflow(execution.workflow_id);
    if (!workflow) {
      throw new Error(`Workflow not found: ${execution.workflow_id}`);
    }

    // Advance to next step
    const updatedExecution = await this.executionService.advanceStep(executionId, stepResult);

    // Check if complete
    if (updatedExecution?.status === 'completed') {
      this.emitEvent({
        type: 'workflow_done',
        executionId,
        workflowId: workflow.id,
        sessionId: execution.session_id,
        result: updatedExecution.result,
        timestamp: Date.now(),
      });
    } else if (updatedExecution) {
      // Emit step event
      const nextStep = workflow.steps[updatedExecution.current_step];
      if (nextStep) {
        this.emitEvent({
          type: 'workflow_step',
          executionId,
          workflowId: workflow.id,
          sessionId: execution.session_id,
          step: nextStep.step,
          stepName: nextStep.name,
          roleId: nextStep.role_id,
          timestamp: Date.now(),
        });
      }
    }

    return updatedExecution;
  }

  /**
   * Pause a running execution
   */
  async pauseWorkflow(executionId: string): Promise<WorkflowExecution | null> {
    const execution = await this.executionService.pauseExecution(executionId);
    if (execution) {
      this.emitEvent({
        type: 'workflow_paused',
        executionId,
        workflowId: execution.workflow_id,
        sessionId: execution.session_id,
        timestamp: Date.now(),
      });
    }
    return execution;
  }

  /**
   * Resume a paused execution
   */
  async resumeWorkflow(executionId: string): Promise<WorkflowExecution | null> {
    return this.executionService.resumeExecution(executionId);
  }

  /**
   * Fail an execution
   */
  async failWorkflow(executionId: string, error: string): Promise<WorkflowExecution | null> {
    const execution = await this.executionService.failExecution(executionId, error);
    if (execution) {
      this.emitEvent({
        type: 'workflow_error',
        executionId,
        workflowId: execution.workflow_id,
        sessionId: execution.session_id,
        error,
        timestamp: Date.now(),
      });
    }
    return execution;
  }

  // =====================================================
  // Query Methods
  // =====================================================

  getExecution = (id: string) => this.executionService.getExecution(id);

  listExecutions = (workflowId?: string, sessionId?: string) =>
    this.executionService.listExecutions(workflowId, sessionId);

  getWorkflow = (id: string) => this.crud.getWorkflow(id);

  listWorkflows = (teamId?: string) => this.crud.listWorkflows(teamId);

  // =====================================================
  // Event Handling
  // =====================================================

  registerCallback(executionId: string, callback: WorkflowEventCallback): void {
    const callbacks = this.eventCallbacks.get(executionId) || [];
    callbacks.push(callback);
    this.eventCallbacks.set(executionId, callbacks);
  }

  unregisterCallback(executionId: string, callback: WorkflowEventCallback): void {
    const callbacks = this.eventCallbacks.get(executionId) || [];
    const index = callbacks.indexOf(callback);
    if (index > -1) {
      callbacks.splice(index, 1);
      if (callbacks.length === 0) {
        this.eventCallbacks.delete(executionId);
      } else {
        this.eventCallbacks.set(executionId, callbacks);
      }
    }
  }

  private emitEvent(event: WorkflowEvent): void {
    const callbacks = this.eventCallbacks.get(event.executionId) || [];
    callbacks.forEach((cb) => {
      try {
        cb(event);
      } catch (error) {
        console.error('Error in workflow event callback:', error);
      }
    });
  }

  // =====================================================
  // Step Context Builder
  // =====================================================

  /**
   * Build context for a specific step
   */
  async buildStepContext(executionId: string, stepIndex: number): Promise<StepExecutionContext | null> {
    const execution = await this.executionService.getExecution(executionId);
    if (!execution) {
      return null;
    }

    const workflow = await this.crud.getWorkflow(execution.workflow_id);
    if (!workflow) {
      return null;
    }

    const step = workflow.steps[stepIndex];
    if (!step) {
      return null;
    }

    const context = execution.context || {
      current_prompt: '',
      step_results: {},
      variables: {},
    };

    return {
      step,
      execution,
      workflow,
      context,
      previousResults: context.step_results || {},
    };
  }

  /**
   * Get the role for a step
   */
  async getStepRole(step: WorkflowStep): Promise<{ id: string; name: string; system_prompt: string | null } | null> {
    const role = await this.teamService.getRole(step.role_id);
    if (!role) {
      return null;
    }
    return {
      id: role.id,
      name: role.name,
      system_prompt: role.system_prompt,
    };
  }
}