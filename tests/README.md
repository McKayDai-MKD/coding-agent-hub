# Agent Hub 测试套件

## 测试结构

```
tests/
├── mocks/
│   └── services.ts       # Mock 服务 (Database, Redis, Git)
├── helpers/
│   └── index.ts          # 测试辅助函数
├── unit/
│   ├── database.test.ts      # 数据库服务测试
│   ├── project.test.ts       # 项目服务测试
│   ├── session.test.ts       # Session 服务测试
│   ├── scheduled-task.test.ts # 定时任务测试
│   └── websocket.test.ts     # WebSocket 消息测试
└── integration/
    └── api.test.ts           # API 端点集成测试
```

## 运行测试

```bash
# 运行所有测试
bun test

# 监听模式
bun test:watch

# 生成覆盖率报告
bun test:coverage

# 运行特定测试文件
bun test tests/unit/project.test.ts

# 运行特定测试套件
bun test -t "ProjectService"
```

## 测试覆盖范围

### 单元测试

| 模块 | 测试数 | 覆盖功能 |
|------|--------|----------|
| Database | 10 | query, queryOne, execute, reset |
| ProjectService | 15 | CRUD, 列表, 统计, 级联删除 |
| SessionService | 14 | CRUD, Git 分支, 缓存 |
| ScheduledTask | 12 | 任务管理, 执行历史 |
| WebSocket | 12 | 消息类型验证 |

### 集成测试

| API | 测试数 | 覆盖端点 |
|-----|--------|----------|
| Project API | 8 | GET, POST, PUT, DELETE |
| Session API | 7 | GET, POST, PUT, DELETE |
| Agent API | 3 | GET, GET/:id |

## Mock 服务

### MockDatabase

内存数据库，模拟 MySQL 操作：

```typescript
const db = new MockDatabase();

// 支持 query, queryOne, execute
const results = await db.query('SELECT * FROM agents');
const agent = await db.queryOne('SELECT * FROM agents WHERE id = ?', ['claude-code']);
await db.execute('INSERT INTO projects ...');

// 重置数据
db.reset();
```

### MockRedisService

内存缓存，模拟 Redis 操作：

```typescript
const redis = new MockRedisService();

await redis.set('key', 'value');
const value = await redis.get('key');
await redis.del('key');

// Session 缓存
await redis.cacheSession('sess-1', sessionData);
const session = await redis.getSession('sess-1');
```

### MockGitService

模拟 Git 操作：

```typescript
const git = new MockGitService();

const branch = await git.createSessionBranch('/workspace', 'sess-1');
const commit = await git.autoCommit('/workspace', 'sess-1', 'message');
```

## 编写新测试

### 单元测试模板

```typescript
import { describe, test, expect, beforeEach } from 'bun:test';
import { createTestServices } from '../mocks/services.js';

describe('MyService', () => {
  let db: any;
  let service: MyService;

  beforeEach(() => {
    const services = createTestServices();
    db = services.db;
    service = new MyService(db);
  });

  test('should do something', async () => {
    const result = await service.doSomething();
    expect(result).toBeDefined();
  });
});
```

### 集成测试模板

```typescript
import { describe, test, expect, beforeAll } from 'bun:test';
import { Hono } from 'hono';

describe('My API', () => {
  let app: Hono;

  beforeAll(() => {
    app = createTestApp();
  });

  test('GET /api/my-endpoint', async () => {
    const res = await app.request('/api/my-endpoint');
    expect(res.status).toBe(200);
  });
});
```

## 最佳实践

1. **隔离测试**：每个测试应该独立运行，不依赖其他测试的状态
2. **使用 beforeEach**：在每个测试前重置数据
3. **描述性命名**：测试名称应该清楚描述测试内容
4. **测试边界情况**：不仅测试正常流程，还要测试错误处理
5. **Mock 外部依赖**：不要依赖真实的数据库或网络连接