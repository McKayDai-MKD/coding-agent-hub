/**
 * Config Routes - 系统配置 API
 */

import { Hono } from 'hono';
import { db } from '../context.js';

const app = new Hono();

// 获取系统提示词配置
app.get('/system-prompt', async (c) => {
  try {
    const config = await db.queryOne<any>(
      "SELECT value_col FROM system_config WHERE key_col = 'scheduled_task_system_prompt'"
    );
    return c.json({ prompt: config?.value_col || '' });
  } catch (error) {
    console.error('Get system prompt error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 保存系统提示词配置
app.post('/system-prompt', async (c) => {
  try {
    const body = await c.req.json();
    const { prompt } = body;

    // Check if exists
    const existing = await db.queryOne<any>(
      "SELECT id FROM system_config WHERE key_col = 'scheduled_task_system_prompt'"
    );

    if (existing) {
      await db.execute(
        "UPDATE system_config SET value_col = ?, updated_at = NOW() WHERE key_col = 'scheduled_task_system_prompt'",
        [prompt || '']
      );
    } else {
      await db.execute(
        "INSERT INTO system_config (key_col, value_col) VALUES ('scheduled_task_system_prompt', ?)",
        [prompt || '']
      );
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Save system prompt error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 获取所有配置
app.get('/', async (c) => {
  try {
    const configs = await db.query<any>(
      'SELECT key_col, value_col FROM system_config'
    );
    const result: Record<string, string> = {};
    configs.forEach((cfg: any) => {
      result[cfg.key_col] = cfg.value_col;
    });
    return c.json(result);
  } catch (error) {
    console.error('Get configs error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// 保存配置
app.post('/', async (c) => {
  try {
    const body = await c.req.json();

    for (const [key, value] of Object.entries(body)) {
      const existing = await db.queryOne<any>(
        'SELECT id FROM system_config WHERE key_col = ?',
        [key]
      );

      if (existing) {
        await db.execute(
          'UPDATE system_config SET value_col = ?, updated_at = NOW() WHERE key_col = ?',
          [String(value), key]
        );
      } else {
        await db.execute(
          'INSERT INTO system_config (key_col, value_col) VALUES (?, ?)',
          [key, String(value)]
        );
      }
    }

    return c.json({ success: true });
  } catch (error) {
    console.error('Save configs error:', error);
    return c.json({ error: String(error) }, 500);
  }
});

export default app;