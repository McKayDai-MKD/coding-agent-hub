/**
 * 文件系统路由
 */

import { Hono } from 'hono';
import { promises as fs } from 'fs';
import path from 'path';

export const fileRoutes = new Hono();

// 安全检查：确保路径在 workspace 内
function isPathSafe(basePath: string, targetPath: string): boolean {
  const resolvedBase = path.resolve(basePath);
  const resolvedTarget = path.resolve(basePath, targetPath);
  return resolvedTarget.startsWith(resolvedBase);
}

// 按工作空间路径浏览文件 (独立路由，避免与/:sessionId冲突)
fileRoutes.get('/workspace/browse', async (c) => {
  const workspace = c.req.query('workspace');
  const dirPath = c.req.query('path') || '/';

  if (!workspace) {
    return c.json({ error: 'Workspace is required' }, 400);
  }

  const fullPath = path.join(workspace, dirPath);

  // 安全检查
  if (!isPathSafe(workspace, fullPath)) {
    return c.json({ error: 'Access denied' }, 403);
  }

  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = await Promise.all(
      entries
        .filter(entry => !entry.name.startsWith('.'))
        .map(async (entry) => {
          const itemPath = path.join(fullPath, entry.name);
          const relativePath = path.relative(workspace, itemPath);

          let size = 0;
          try {
            const stat = await fs.stat(itemPath);
            size = stat.size;
          } catch {
            // ignore
          }

          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            path: relativePath.replace(/\\/g, '/'),
            size: entry.isFile() ? size : undefined,
          };
        })
    );

    items.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });

    return c.json({
      currentPath: dirPath,
      workspace,
      items,
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return c.json({ error: 'Directory not found' }, 404);
    }
    if (error.code === 'ENOTDIR') {
      return c.json({ error: 'Not a directory' }, 400);
    }
    return c.json({ error: String(error) }, 500);
  }
});

// 列出目录内容
fileRoutes.get('/:sessionId/browse', async (c) => {
  const sessionId = c.req.param('sessionId');
  const dirPath = c.req.query('path') || '/';

  // 从 session 获取 workspace
  const { sessionService } = await import('../context.js');
  const session = await sessionService.getSession(sessionId);

  if (!session) {
    return c.json({ error: 'Session not found' }, 404);
  }

  const workspace = session.workspace || '/workspaces/default';

  // 构建完整路径
  const fullPath = path.join(workspace, dirPath);

  // 安全检查
  if (!isPathSafe(workspace, fullPath)) {
    return c.json({ error: 'Access denied' }, 403);
  }

  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = await Promise.all(
      entries
        .filter(entry => !entry.name.startsWith('.')) // 隐藏文件
        .map(async (entry) => {
          const itemPath = path.join(fullPath, entry.name);
          const relativePath = path.relative(workspace, itemPath);

          let size = 0;
          try {
            const stat = await fs.stat(itemPath);
            size = stat.size;
          } catch {
            // ignore
          }

          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            path: relativePath.replace(/\\/g, '/'),
            size: entry.isFile() ? size : undefined,
          };
        })
    );

    // 排序：目录优先，然后按名称
    items.sort((a, b) => {
      if (a.type !== b.type) {
        return a.type === 'directory' ? -1 : 1;
      }
      return a.name.localeCompare(b.name);
    });

    return c.json({
      currentPath: dirPath,
      workspace,
      items,
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return c.json({ error: 'Directory not found' }, 404);
    }
    if (error.code === 'ENOTDIR') {
      return c.json({ error: 'Not a directory' }, 400);
    }
    return c.json({ error: String(error) }, 500);
  }
});

// 读取文件内容
fileRoutes.get('/:sessionId/browse/content', async (c) => {
  const sessionId = c.req.param('sessionId');
  const filePath = c.req.query('path');

  if (!filePath) {
    return c.json({ error: 'Path is required' }, 400);
  }

  // 从 session 获取 workspace
  const { sessionService } = await import('../context.js');
  const session = await sessionService.getSession(sessionId);

  if (!session) {
    return c.json({ error: 'Session not found' }, 404);
  }

  const workspace = session.workspace || '/workspaces/default';
  const fullPath = path.join(workspace, filePath);

  // 安全检查
  if (!isPathSafe(workspace, fullPath)) {
    return c.json({ error: 'Access denied' }, 403);
  }

  try {
    const stat = await fs.stat(fullPath);

    if (stat.isDirectory()) {
      return c.json({ error: 'Is a directory' }, 400);
    }

    // 限制文件大小 (5MB)
    if (stat.size > 5 * 1024 * 1024) {
      return c.json({ error: 'File too large (max 5MB)' }, 400);
    }

    const content = await fs.readFile(fullPath, 'utf-8');

    // 尝试检测语言
    const ext = path.extname(fullPath).toLowerCase();
    const languageMap: Record<string, string> = {
      '.js': 'javascript',
      '.ts': 'typescript',
      '.jsx': 'javascript',
      '.tsx': 'typescript',
      '.py': 'python',
      '.json': 'json',
      '.md': 'markdown',
      '.html': 'html',
      '.css': 'css',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.sh': 'bash',
      '.sql': 'sql',
      '.go': 'go',
      '.rs': 'rust',
      '.java': 'java',
      '.c': 'c',
      '.cpp': 'cpp',
      '.h': 'c',
    };

    return c.json({
      path: filePath,
      content,
      size: stat.size,
      language: languageMap[ext] || 'plaintext',
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return c.json({ error: 'File not found' }, 404);
    }
    return c.json({ error: String(error) }, 500);
  }
});