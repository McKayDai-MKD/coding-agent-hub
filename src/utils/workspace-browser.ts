/**
 * 工作空间文件浏览工具
 */

import { promises as fs } from 'fs';
import path from 'path';
import { Context } from 'hono';

const LANGUAGE_MAP: Record<string, string> = {
  '.js': 'javascript', '.ts': 'typescript', '.jsx': 'javascript', '.tsx': 'typescript',
  '.py': 'python', '.json': 'json', '.md': 'markdown', '.html': 'html', '.css': 'css',
  '.yaml': 'yaml', '.yml': 'yaml', '.sh': 'bash', '.sql': 'sql', '.go': 'go',
  '.rs': 'rust', '.java': 'java', '.c': 'c', '.cpp': 'cpp', '.h': 'c',
  '.txt': 'plaintext', '.log': 'plaintext', '.xml': 'xml', '.env': 'dotenv',
};

function isPathSafe(basePath: string, targetPath: string): boolean {
  return path.resolve(basePath, targetPath).startsWith(path.resolve(basePath));
}

export async function browseWorkspace(c: Context, workspace: string, dirPath: string) {
  const fullPath = path.join(workspace, dirPath);
  if (!isPathSafe(workspace, fullPath)) return c.json({ error: 'Access denied' }, 403);

  try {
    const entries = await fs.readdir(fullPath, { withFileTypes: true });
    const items = (await Promise.all(
      entries.filter(e => !e.name.startsWith('.')).map(async (entry) => {
        const itemPath = path.join(fullPath, entry.name);
        let size = 0;
        try { size = (await fs.stat(itemPath)).size; } catch {}
        return {
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
          path: path.relative(workspace, itemPath).replace(/\\/g, '/'),
          size: entry.isFile() ? size : undefined,
        };
      })
    )).sort((a, b) => a.type !== b.type ? (a.type === 'directory' ? -1 : 1) : a.name.localeCompare(b.name));

    return c.json({ currentPath: dirPath, workspace, items });
  } catch (error: any) {
    if (error.code === 'ENOENT') return c.json({ error: 'Directory not found' }, 404);
    if (error.code === 'ENOTDIR') return c.json({ error: 'Not a directory' }, 400);
    return c.json({ error: String(error) }, 500);
  }
}

export async function browseWorkspaceContent(c: Context, workspace: string, filePath: string | undefined) {
  if (!filePath) return c.json({ error: 'Path is required' }, 400);
  const fullPath = path.join(workspace, filePath);
  if (!isPathSafe(workspace, fullPath)) return c.json({ error: 'Access denied' }, 403);

  try {
    const stat = await fs.stat(fullPath);
    if (stat.isDirectory()) return c.json({ error: 'Is a directory' }, 400);
    if (stat.size > 5 * 1024 * 1024) return c.json({ error: 'File too large (max 5MB)' }, 400);

    const content = await fs.readFile(fullPath, 'utf-8');
    return c.json({
      path: filePath, content, size: stat.size,
      language: LANGUAGE_MAP[path.extname(fullPath).toLowerCase()] || 'plaintext',
    });
  } catch (error: any) {
    if (error.code === 'ENOENT') return c.json({ error: 'File not found' }, 404);
    return c.json({ error: String(error) }, 500);
  }
}