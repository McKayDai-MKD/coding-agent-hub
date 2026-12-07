/**
 * Git Service - Git 操作管理
 * 组合所有子模块
 */

import { Database } from '../database.js';
import { RedisService } from '../redis.js';
import { GitBranchOperations } from './branch.js';
import { GitStatusOperations } from './status.js';
import { GitCommitOperations } from './commit.js';
import { GitConflictOperations } from './conflict.js';
import type { GitStatus, GitCommit, GitConflict } from './types.js';

export type { GitStatus, GitCommit, GitConflict };

export class GitService {
  private db: Database;
  private redis: RedisService;
  private branchOps: GitBranchOperations;
  private statusOps: GitStatusOperations;
  private commitOps: GitCommitOperations;
  private conflictOps: GitConflictOperations;

  constructor(db: Database, redis: RedisService) {
    this.db = db;
    this.redis = redis;
    this.branchOps = new GitBranchOperations();
    this.statusOps = new GitStatusOperations();
    this.commitOps = new GitCommitOperations(db);
    this.conflictOps = new GitConflictOperations(db);
  }

  // 分支操作
  isRepository = (path: string) => this.branchOps.isRepository(path);
  initRepository = (path: string) => this.branchOps.initRepository(path);
  getSessionBranchName = (id: string) => this.branchOps.getSessionBranchName(id);
  createSessionBranch = (path: string, id: string) => this.branchOps.createSessionBranch(path, id);
  checkoutSessionBranch = (path: string, id: string) => this.branchOps.checkoutSessionBranch(path, id);
  deleteSessionBranch = (path: string, id: string) => this.branchOps.deleteSessionBranch(path, id);
  listBranches = (path: string) => this.branchOps.listBranches(path);
  getCurrentBranch = (path: string) => this.branchOps.getCurrentBranch(path);

  // 状态操作
  async getStatus(workspacePath: string): Promise<GitStatus> {
    return this.statusOps.getStatus(workspacePath, (path) => this.branchOps.isRepository(path));
  }

  // 提交操作
  async autoCommit(workspacePath: string, sessionId: string, message?: string): Promise<string | null> {
    return this.commitOps.autoCommit(
      workspacePath,
      sessionId,
      () => this.getStatus(workspacePath),
      (sid, hash, msg, files) => this.commitOps.recordCommit(sid, hash, msg, files)
    );
  }

  async commitFileChange(
    workspacePath: string,
    sessionId: string,
    filePath: string,
    action: 'created' | 'modified' | 'deleted'
  ): Promise<string | null> {
    return this.commitOps.commitFileChange(
      workspacePath,
      sessionId,
      filePath,
      action,
      (sid, hash, msg, files) => this.commitOps.recordCommit(sid, hash, msg, files)
    );
  }

  getSessionCommits = (sessionId: string, limit?: number) => this.commitOps.getSessionCommits(sessionId, limit);
  getLog = (path: string, limit?: number) => this.commitOps.getLog(path, limit);
  discardChanges = (path: string) => this.commitOps.discardChanges(path);

  // 冲突操作
  async detectConflicts(workspacePath: string): Promise<GitConflict[]> {
    return this.conflictOps.detectConflicts(workspacePath, async () => {
      const status = await this.getStatus(workspacePath);
      return status.conflicts;
    });
  }

  resolveConflict = (path: string, sid: string, file: string, strategy: 'ours' | 'theirs' | 'manual', content?: string) =>
    this.conflictOps.resolveConflict(path, sid, file, strategy, content);

  recordConflicts = (sessionId: string, conflicts: GitConflict[]) =>
    this.conflictOps.recordConflicts(sessionId, conflicts);

  getSessionConflicts = (sessionId: string, status?: string) =>
    this.conflictOps.getSessionConflicts(sessionId, status);

  // 合并操作
  async mergeToMain(workspacePath: string, sessionId: string): Promise<{
    success: boolean;
    conflicts?: GitConflict[];
    message?: string;
  }> {
    const branchName = this.branchOps.getSessionBranchName(sessionId);
    const checkoutOk = await this.branchOps.checkoutMain(workspacePath);
    if (!checkoutOk) {
      return { success: false, message: 'No main/master branch found' };
    }

    try {
      const { $ } = await import('bun');
      await $`git -C ${workspacePath} merge ${branchName} --no-ff -m "Merge session ${sessionId}"`.quiet();
      return { success: true, message: `Successfully merged ${branchName}` };
    } catch (error) {
      const conflicts = await this.detectConflicts(workspacePath);
      if (conflicts.length > 0) {
        await this.conflictOps.recordConflicts(sessionId, conflicts);
        return { success: false, conflicts, message: 'Merge conflicts detected' };
      }
      return { success: false, message: String(error) };
    }
  }

  // Session 状态更新
  async updateSessionGitStatus(sessionId: string, workspacePath: string): Promise<void> {
    const status = await this.getStatus(workspacePath);
    await this.db.execute(
      `UPDATE sessions SET git_status = ? WHERE id = ?`,
      [status.status, sessionId]
    );
  }
}