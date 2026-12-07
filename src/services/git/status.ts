/**
 * Git 状态查询
 */

import { $ } from 'bun';
import type { GitStatus } from './types.js';

export class GitStatusOperations {
  /**
   * 获取 Git 状态
   */
  async getStatus(workspacePath: string, isRepository: (path: string) => Promise<boolean>): Promise<GitStatus> {
    const isRepo = await isRepository(workspacePath);
    if (!isRepo) {
      return this.getEmptyStatus();
    }

    try {
      const branch = await this.getCurrentBranch(workspacePath);
      const statusResult = await $`git -C ${workspacePath} status --porcelain`.quiet();
      const statusLines = statusResult.text().split('\n').filter(l => l.trim());

      const { staged, unstaged, untracked, conflicts } = this.parseStatusLines(statusLines);
      const { ahead, behind } = await this.getAheadBehind(workspacePath);
      const status = this.determineStatus(conflicts, staged, unstaged, untracked);

      return { branch, status, ahead, behind, staged, unstaged, untracked, conflicts };
    } catch (error) {
      console.error('Error getting git status:', error);
      return this.getEmptyStatus();
    }
  }

  /**
   * 获取当前分支名称
   */
  private async getCurrentBranch(workspacePath: string): Promise<string> {
    try {
      const result = await $`git -C ${workspacePath} branch --show-current`.quiet();
      return result.text().trim();
    } catch {
      return '';
    }
  }

  /**
   * 解析状态行
   */
  private parseStatusLines(lines: string[]): {
    staged: string[];
    unstaged: string[];
    untracked: string[];
    conflicts: string[];
  } {
    const staged: string[] = [];
    const unstaged: string[] = [];
    const untracked: string[] = [];
    const conflicts: string[] = [];

    for (const line of lines) {
      const index = line[0];
      const workTree = line[1];
      const filePath = line.substring(3);

      if (index === 'U' || workTree === 'U' || (index === 'A' && workTree === 'A') || (index === 'D' && workTree === 'D')) {
        conflicts.push(filePath);
      } else if (index === '?') {
        untracked.push(filePath);
      } else if (index !== ' ' && index !== '?') {
        staged.push(filePath);
      } else if (workTree !== ' ') {
        unstaged.push(filePath);
      }
    }

    return { staged, unstaged, untracked, conflicts };
  }

  /**
   * 获取 ahead/behind
   */
  private async getAheadBehind(workspacePath: string): Promise<{ ahead: number; behind: number }> {
    try {
      const countResult = await $`git -C ${workspacePath} rev-list --left-right --count @{upstream}...HEAD`.quiet();
      const [behindStr, aheadStr] = countResult.text().trim().split('\t');
      return { ahead: parseInt(aheadStr) || 0, behind: parseInt(behindStr) || 0 };
    } catch {
      return { ahead: 0, behind: 0 };
    }
  }

  /**
   * 确定状态
   */
  private determineStatus(
    conflicts: string[],
    staged: string[],
    unstaged: string[],
    untracked: string[]
  ): GitStatus['status'] {
    if (conflicts.length > 0) return 'conflict';
    if (staged.length > 0 || unstaged.length > 0 || untracked.length > 0) return 'dirty';
    return 'clean';
  }

  /**
   * 获取空状态
   */
  private getEmptyStatus(): GitStatus {
    return {
      branch: '',
      status: 'no_repo',
      ahead: 0,
      behind: 0,
      staged: [],
      unstaged: [],
      untracked: [],
      conflicts: [],
    };
  }
}