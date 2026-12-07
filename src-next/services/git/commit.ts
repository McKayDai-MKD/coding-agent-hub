/**
 * Git 提交操作
 */

import { $ } from 'bun';
import type { Database } from '../database.js';
import type { GitCommit } from './types.js';

export class GitCommitOperations {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /**
   * 自动提交所有变更
   */
  async autoCommit(
    workspacePath: string,
    sessionId: string,
    getStatus: () => Promise<any>,
    recordCommit: (sessionId: string, hash: string, message: string, files: number) => Promise<void>
  ): Promise<string | null> {
    const status = await getStatus();

    if (status.status === 'clean') return null;
    if (status.status === 'conflict') {
      throw new Error('Cannot commit: there are unresolved conflicts');
    }

    await $`git -C ${workspacePath} add -A`.quiet();
    const commitMessage = `Auto commit for session ${sessionId}`;
    await $`git -C ${workspacePath} commit -m ${commitMessage}`.quiet();

    const commitHash = await this.getHeadHash(workspacePath);
    const filesChanged = await this.getFilesChanged(workspacePath);

    await recordCommit(sessionId, commitHash, commitMessage, filesChanged);
    return commitHash;
  }

  /**
   * 提交单个文件变更
   */
  async commitFileChange(
    workspacePath: string,
    sessionId: string,
    filePath: string,
    action: 'created' | 'modified' | 'deleted',
    recordCommit: (sessionId: string, hash: string, message: string, files: number) => Promise<void>
  ): Promise<string | null> {
    await $`git -C ${workspacePath} add ${filePath}`.quiet();
    const commitMessage = `${action}: ${filePath}`;
    await $`git -C ${workspacePath} commit -m ${commitMessage}`.quiet();

    const commitHash = await this.getHeadHash(workspacePath);
    await recordCommit(sessionId, commitHash, commitMessage, 1);
    return commitHash;
  }

  /**
   * 记录提交到数据库
   */
  async recordCommit(
    sessionId: string,
    commitHash: string,
    message: string,
    filesChanged: number
  ): Promise<void> {
    await this.db.execute(
      `INSERT INTO git_commits (session_id, commit_hash, commit_message, author_name, author_email, files_changed)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sessionId, commitHash, message, 'Agent Platform', 'agent@platform.local', filesChanged]
    );

    await this.db.execute(
      `UPDATE sessions SET git_status = 'clean', last_commit_hash = ?, last_commit_at = NOW() WHERE id = ?`,
      [commitHash, sessionId]
    );
  }

  /**
   * 获取 HEAD hash
   */
  private async getHeadHash(workspacePath: string): Promise<string> {
    const result = await $`git -C ${workspacePath} rev-parse HEAD`.quiet();
    return result.text().trim();
  }

  /**
   * 获取变更文件数
   */
  private async getFilesChanged(workspacePath: string): Promise<number> {
    const result = await $`git -C ${workspacePath} diff-tree --no-commit-id --name-only -r HEAD`.quiet();
    return result.text().split('\n').filter(f => f.trim()).length;
  }

  /**
   * 获取 Session 的提交历史
   */
  async getSessionCommits(sessionId: string, limit = 50): Promise<any[]> {
    return this.db.query(
      'SELECT * FROM git_commits WHERE session_id = ? ORDER BY created_at DESC LIMIT ?',
      [sessionId, limit]
    );
  }

  /**
   * 获取 Git 日志
   */
  async getLog(workspacePath: string, limit = 20): Promise<GitCommit[]> {
    try {
      const result = await $`git -C ${workspacePath} log --oneline -n ${limit}`.quiet();
      const lines = result.text().split('\n').filter(l => l.trim());

      return lines.map(line => {
        const [hash, ...messageParts] = line.split(' ');
        return {
          hash,
          message: messageParts.join(' '),
          author: '',
          email: '',
          date: new Date(),
          filesChanged: 0,
        };
      });
    } catch {
      return [];
    }
  }

  /**
   * 放弃当前变更
   */
  async discardChanges(workspacePath: string): Promise<void> {
    await $`git -C ${workspacePath} checkout -- .`.quiet();
    await $`git -C ${workspacePath} clean -fd`.quiet();
  }
}