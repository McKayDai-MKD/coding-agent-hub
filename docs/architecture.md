# Agent Platform 架构文档

## 系统架构概览

```
┌─────────────────────────────────────────────────────────────────────┐
│                        用户界面层 (Web UI)                            │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │  Hub Server (Bun + Hono + TypeScript)                       │    │
│  │  - 静态 HTML 模板渲染                                         │    │
│  │  - REST API 端点                                              │    │
│  │  - WebSocket 实时通信                                         │    │
│  │  - 任务调度器 (Task Scheduler)                                │    │
│  └─────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌──────────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│   Claude Code Agent   │ │  Open Code Agent │ │  QoderWork Agent │
│   (Port 3001)         │ │  (Port 3002)     │ │  (Port 3003)     │
│   - 流式执行           │ │  - 流式执行       │ │  - 流式执行       │
│   - Thinking 过程     │ │  - 多模型支持     │ │  - 自定义逻辑     │
│   - 权限请求           │ │                  │ │                  │
└──────────────────────┘ └──────────────────┘ └──────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        数据持久层                                     │
│  ┌──────────────────────┐    ┌──────────────────────┐               │
│  │  MySQL 8.0           │    │  Redis 7             │               │
│  │  - 项目数据           │    │  - 会话缓存          │               │
│  │  - Session 数据       │    │  - 实时状态          │               │
│  │  - 定时任务           │    │  - 消息队列          │               │
│  │  - 执行历史           │    │                      │               │
│  └──────────────────────┘    └──────────────────────┘               │
└─────────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        文件系统层                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │  Workspace Container (Alpine)                                 │   │
│  │  - 项目代码存储 (./workspaces)                                 │   │
│  │  - Git 仓库管理                                               │   │
│  │  - 文件读写操作                                                │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

## 微服务设计原则

### 1. 独立变化能力 ✅

**Agent 容器独立部署**
- 每个 Agent 容器使用 Docker Compose `profiles` 实现按需启动
- 可以独立更新某个 Agent 而不影响其他服务
- 支持水平扩展：可以运行多个相同 Agent 实例

```yaml
# 启动特定 Agent
docker compose --profile claude-code up -d
docker compose --profile open-code up -d
```

**Hub 核心独立**
- Hub 服务不依赖特定 Agent 实现
- 通过 HTTP API 与 Agent 通信，接口标准化
- 新增 Agent 只需实现标准接口并注册到 Hub

### 2. 扩展性设计 ✅

**水平扩展能力**
```
┌─────────────────────────────────────────┐
│              Load Balancer              │
└─────────────────────────────────────────┘
         │              │
         ▼              ▼
┌─────────────┐  ┌─────────────┐
│  Hub #1     │  │  Hub #2     │
└─────────────┘  └─────────────┘
         │              │
         └──────┬───────┘
                ▼
         ┌─────────────┐
         │  MySQL/Redis │
         └─────────────┘
```

**扩展点**
| 扩展点 | 方式 | 影响 |
|--------|------|------|
| 新增 Agent 类型 | 实现 Agent 接口，添加容器配置 | 无需修改 Hub 核心 |
| 新增调度类型 | 扩展 ScheduleConfig 接口 | 仅修改调度服务 |
| 新增消息类型 | 扩展 WebSocket 消息结构 | 向后兼容 |
| 新增存储后端 | 实现 Database 接口 | 仅修改数据层 |

### 3. 服务通信模式

```
┌─────────────┐     HTTP/SSE      ┌─────────────┐
│    Hub      │ ────────────────► │ Agent 容器   │
│             │ ◄──────────────── │             │
└─────────────┘    Stream JSON    └─────────────┘

┌─────────────┐     WebSocket     ┌─────────────┐
│  Browser    │ ◄───────────────► │    Hub      │
└─────────────┘                   └─────────────┘
```

**通信协议**
- Hub ↔ Agent: HTTP POST `/execute` + SSE 流式响应
- Browser ↔ Hub: WebSocket 实时双向通信
- Hub ↔ MySQL: mysql2 连接池
- Hub ↔ Redis: ioredis 订阅/发布

## 数据流设计

### Session 执行流程

```
用户输入 → WebSocket → Hub
                          │
                          ▼
                    ┌─────────────┐
                    │ AgentManager │
                    │ 选择 Agent    │
                    └─────────────┘
                          │
                          ▼
                    ┌─────────────┐
                    │ 注入 MBTI    │
                    │ 系统提示词    │
                    └─────────────┘
                          │
                          ▼
                    HTTP POST /execute
                          │
                          ▼
                    ┌─────────────┐
                    │ Agent 容器   │
                    │ 执行 Claude   │
                    └─────────────┘
                          │
                          ▼
                    Stream JSON 响应
                          │
                          ▼
                    WebSocket → Browser
```

### 定时任务执行流程

```
TaskScheduler (每分钟检查)
        │
        ▼
getPendingTasks() → MySQL
        │
        ▼
执行到期任务 → AgentManager.execute()
        │
        ▼
recordExecution() → MySQL
```

## 目录结构

```
agent-platform/
├── docker-compose.yml      # 服务编排
├── hub/                    # Hub 核心服务
│   ├── src/
│   │   ├── index.ts        # 入口 + 调度器启动
│   │   ├── server.ts       # 服务器初始化
│   │   ├── context.ts      # 全局上下文
│   │   ├── app.ts          # Hono 应用配置
│   │   ├── routes/         # API 路由
│   │   │   ├── projects.ts
│   │   │   ├── sessions.ts
│   │   │   ├── scheduled-tasks.ts
│   │   │   └── ...
│   │   ├── services/       # 业务服务
│   │   │   ├── agent-manager.ts
│   │   │   ├── session.ts
│   │   │   ├── project.ts
│   │   │   ├── scheduler.ts
│   │   │   ├── scheduled-task-service.ts
│   │   │   └── task-scheduler.ts
│   │   └── templates/      # 前端模板
│   │       ├── markup/     # HTML 结构
│   │       ├── styles/     # CSS 样式
│   │       └── script/     # JavaScript
│   └── Dockerfile
├── agents/                 # Agent 容器
│   ├── claude-code/
│   │   ├── server.js       # Agent HTTP 服务
│   │   └── Dockerfile
│   ├── open-code/
│   └── qoderwork/
├── mysql/
│   └── init/               # 初始化脚本
├── workspaces/             # 项目工作空间
└── docs/
```

## 容器依赖关系

```
mysql (healthcheck) ─┐
                     │
redis ───────────────┼──► hub ──► agents
                     │
workspace ───────────┘
```

## 扩展指南

### 添加新 Agent 类型

1. 创建 Agent 容器目录 `agents/new-agent/`
2. 实现 HTTP API 接口：
   - `GET /health` - 健康检查
   - `POST /execute` - 执行命令
   - `POST /heartbeat` - 心跳检测
3. 添加到 `docker-compose.yml`
4. 在 `agent-manager.ts` 注册新 Agent

### 添加新调度类型

1. 扩展 `ScheduleConfig` 接口
2. 在 `scheduler.ts` 实现 `calculateNextExecution`
3. 在前端添加配置 UI
4. 在 `scheduled-task-service.ts` 处理新类型

## 性能考虑

- **数据库连接池**: mysql2 自动管理
- **Redis 缓存**: Session 状态、Agent 状态缓存
- **流式响应**: Agent 执行使用 SSE 流式传输
- **定时任务**: 每分钟检查一次，避免频繁查询