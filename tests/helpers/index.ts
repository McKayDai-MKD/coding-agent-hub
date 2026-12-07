/**
 * 测试辅助函数
 */

/**
 * 等待指定毫秒
 */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 生成随机字符串
 */
export function randomString(length = 8): string {
  return Math.random().toString(36).substring(2, length + 2);
}

/**
 * 生成测试用的 UUID
 */
export function generateTestId(prefix = 'test'): string {
  return `${prefix}-${Date.now()}-${randomString(4)}`;
}

/**
 * 创建测试用的项目数据
 */
export function createTestProject(overrides = {}) {
  return {
    id: generateTestId('proj'),
    name: `Test Project ${randomString(4)}`,
    workspace: `/workspaces/test-${randomString(4)}`,
    status: 'active',
    ...overrides,
  };
}

/**
 * 创建测试用的 Session 数据
 */
export function createTestSession(overrides = {}) {
  return {
    id: generateTestId('sess'),
    agent_id: 'claude-code',
    title: `Test Session ${randomString(4)}`,
    status: 'active',
    mbti_type: 'INTP',
    ...overrides,
  };
}

/**
 * 创建测试用的定时任务数据
 */
export function createTestScheduledTask(overrides = {}) {
  return {
    id: generateTestId('task'),
    title: `Test Task ${randomString(4)}`,
    prompt: 'Test prompt',
    agent_id: 'claude-code',
    schedule: { type: 'daily', hour: 9, minute: 0 },
    status: 'active',
    ...overrides,
  };
}

/**
 * 断言对象包含指定属性
 */
export function assertHasProperties(obj: any, props: string[]) {
  for (const prop of props) {
    if (!(prop in obj)) {
      throw new Error(`Expected object to have property "${prop}"`);
    }
  }
}

/**
 * 断言数组不为空
 */
export function assertNotEmpty(arr: any[]) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error('Expected non-empty array');
  }
}