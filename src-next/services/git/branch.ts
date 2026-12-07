/**
 * Git 分支操作
 */

import { $ } from 'bun';

export class GitBranchOperations {
  /**
   * 检查路径是否为 Git 仓库
   */
  async isRepository(workspacePath: string): Promise<boolean> {
    try {
      const result = await $`git -C ${workspacePath} rev-parse --git-dir`.quiet();
      return result.exitCode === 0;
    } catch {
      return false;
    }
  }

  /**
   * 初始化项目工作空间为 Git 仓库
   */
  async initRepository(workspacePath: string): Promise<void> {
    const isRepo = await this.isRepository(workspacePath);
    if (!isRepo) {
      await $`mkdir -p ${workspacePath}`.quiet();
      await $`git -C ${workspacePath} init`.quiet();
      await $`git -C ${workspacePath} config user.email "agent@platform.local"`.quiet();
      await $`git -C ${workspacePath} config user.name "Agent Platform"`.quiet();
      await $`git -C ${workspacePath} commit --allow-empty -m "Initial commit"`.quiet();
      console.log(`Git repository initialized: ${workspacePath}`);
    }
  }

  /**
   * 获取 Session 分支名称
   */
  getSessionBranchName(sessionId: string): string {
    return `session/${sessionId}`;
  }

  /**
   * 为 Session 创建独立分支
   */
  async createSessionBranch(workspacePath: string, sessionId: string): Promise<string> {
    const branchName = this.getSessionBranchName(sessionId);
    await this.initRepository(workspacePath);

    const branches = await this.listBranches(workspacePath);
    if (branches.includes(branchName)) {
      await this.checkoutSessionBranch(workspacePath, sessionId);
      return branchName;
    }

    await $`git -C ${workspacePath} checkout -b ${branchName}`.quiet();
    console.log(`Created session branch: ${branchName}`);
    return branchName;
  }

  /**
   * 切换到 Session 分支
   */
  async checkoutSessionBranch(workspacePath: string, sessionId: string): Promise<void> {
    const branchName = this.getSessionBranchName(sessionId);
    await $`git -C ${workspacePath} checkout ${branchName}`.quiet();
  }

  /**
   * 删除 Session 分支
   */
  async deleteSessionBranch(workspacePath: string, sessionId: string): Promise<void> {
    const branchName = this.getSessionBranchName(sessionId);

    try {
      await $`git -C ${workspacePath} checkout main`.quiet();
    } catch {
      try {
        await $`git -C ${workspacePath} checkout master`.quiet();
      } catch {}
    }

    try {
      await $`git -C ${workspacePath} branch -D ${branchName}`.quiet();
      console.log(`Deleted session branch: ${branchName}`);
    } catch {}
  }

  /**
   * 列出所有分支
   */
  async listBranches(workspacePath: string): Promise<string[]> {
    try {
      const result = await $`git -C ${workspacePath} branch --list`.quiet();
      return result.text()
        .split('\n')
        .map(b => b.replace(/^\*?\s*/, '').trim())
        .filter(b => b.length > 0);
    } catch {
      return [];
    }
  }

  /**
   * 获取当前分支名称
   */
  async getCurrentBranch(workspacePath: string): Promise<string> {
    try {
      const result = await $`git -C ${workspacePath} branch --show-current`.quiet();
      return result.text().trim();
    } catch {
      return '';
    }
  }

  /**
   * 切换到主分支
   */
  async checkoutMain(workspacePath: string): Promise<boolean> {
    try {
      await $`git -C ${workspacePath} checkout main`.quiet();
      return true;
    } catch {
      try {
        await $`git -C ${workspacePath} checkout master`.quiet();
        return true;
      } catch {
        return false;
      }
    }
  }
}