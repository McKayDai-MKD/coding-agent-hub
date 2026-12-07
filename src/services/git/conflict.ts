/**
 * Git 冲突处理
 */

import { $ } from 'bun';
import type { Database } from '../database.js';
import type { GitConflict } from './types.js';

export class GitConflictOperations {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  /**
   * 检测冲突
   */
  async detectConflicts(workspacePath: string, getConflictedFiles: () => Promise<string[]>): Promise<GitConflict[]> {
    const conflictFiles = await getConflictedFiles();
    const conflicts: GitConflict[] = [];

    for (const file of conflictFiles) {
      const conflictType = await this.determineConflictType(workspacePath, file);
      conflicts.push({
        file_path: file,
        conflict_type: conflictType,
        status: 'pending',
      });
    }

    return conflicts;
  }

  /**
   * 确定冲突类型
   */
  private async determineConflictType(workspacePath: string, file: string): Promise<GitConflict['conflict_type']> {
    try {
      const lsResult = await $`git -C ${workspacePath} ls-files -u ${file}`.quiet();
      const lines = lsResult.text().split('\n').filter(l => l.trim());
      if (lines.length >= 3) {
        const hasDelete = lines.some(l => l.startsWith('2') || l.startsWith('3'));
        if (hasDelete) return 'delete_modify';
      }
    } catch {}
    return 'content';
  }

  /**
   * 解决冲突
   */
  async resolveConflict(
    workspacePath: string,
    sessionId: string,
    filePath: string,
    strategy: 'ours' | 'theirs' | 'manual',
    content?: string
  ): Promise<void> {
    if (strategy === 'manual' && content) {
      const fullPath = `${workspacePath}/${filePath}`;
      await Bun.write(fullPath, content);
    } else if (strategy === 'ours') {
      await $`git -C ${workspacePath} checkout --ours ${filePath}`.quiet();
    } else if (strategy === 'theirs') {
      await $`git -C ${workspacePath} checkout --theirs ${filePath}`.quiet();
    }

    await $`git -C ${workspacePath} add ${filePath}`.quiet();

    await this.db.execute(
      `UPDATE git_conflicts SET status = 'resolved', resolution_strategy = ?, resolved_at = NOW()
       WHERE session_id = ? AND file_path = ? AND status = 'pending'`,
      [strategy, sessionId, filePath]
    );
  }

  /**
   * 记录冲突到数据库
   */
  async recordConflicts(sessionId: string, conflicts: GitConflict[]): Promise<void> {
    for (const conflict of conflicts) {
      await this.db.execute(
        `INSERT INTO git_conflicts (session_id, file_path, conflict_type, status)
         VALUES (?, ?, ?, ?)`,
        [sessionId, conflict.file_path, conflict.conflict_type, conflict.status]
      );
    }

    if (conflicts.length > 0) {
      await this.db.execute(
        `UPDATE sessions SET git_status = 'conflict' WHERE id = ?`,
        [sessionId]
      );
    }
  }

  /**
   * 获取 Session 的冲突列表
   */
  async getSessionConflicts(sessionId: string, status?: string): Promise<any[]> {
    let sql = 'SELECT * FROM git_conflicts WHERE session_id = ?';
    const params: any[] = [sessionId];

    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }

    sql += ' ORDER BY created_at DESC';
    return this.db.query(sql, params);
  }
}