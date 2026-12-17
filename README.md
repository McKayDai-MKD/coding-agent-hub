# Coding Agent Hub

> Run coding agents in containers, drive them from one API.
>
> A self-hosted hub that starts Claude Code / OpenCode / Qoder sessions inside isolated containers,
> and exposes a single HTTP + WebSocket surface for projects, sessions, files, git and scheduled
> tasks — so a console, a bot or a cron job can all drive the same workspace.

一个自托管的智能体外接平台：把 Claude Code / OpenCode / Qoder 这类命令行编码助手装进容器，
用统一的 HTTP + WebSocket 接口管理项目、会话、文件、Git 和定时任务。

![Architecture](assets/architecture.svg)

## 它解决什么问题

命令行编码助手很强，但有几个绕不开的麻烦：

- **状态在终端里** —— 会话、上下文、改到哪个文件，全在某个人的窗口里，别人接不上
- **并发不安全** —— 同一个仓库开两个助手，会互相覆盖
- **没法定时** —— 想让 agent 每天夜里跑一次巡检，没有现成的调度
- **隔离靠自觉** —— 助手会 `rm`、会 `git push`，直接跑在宿主机上风险自负

这个 Hub 的做法是：每个 agent 一个容器，每个会话一个工作区，所有动作都过一层 API。
容器负责隔离，Hub 负责路由和记账。

## 架构

```
┌─────────────────────────────────────────────────────────────────┐
│                      Docker Compose                             │
├─────────────────────────────────────────────────────────────────┤
│   ┌──────────┐  ┌──────────┐  ┌──────────────────────────────┐ │
│   │  MySQL   │  │  Redis   │  │        Agent Hub             │ │
│   │  :3306   │  │  :6379   │  │          :3000              │ │
│   └──────────┘  └──────────┘  └──────────────────────────────┘ │
│   ┌──────────────────────────────────────────────────────────┐ │
│   │                    Agent Containers                      │ │
│   │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │ │
│   │  │ Claude Code │  │  Open Code  │  │  QoderWork  │     │ │
│   │  │    :3001    │  │    :3002    │  │    :3003    │     │ │
│   │  └─────────────┘  └─────────────┘  └─────────────┘     │ │
│   └──────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

Hub 本身是 Bun + Hono 的一个进程，对外提供九组路由：

| 路由 | 作用 |
|---|---|
| `/api/agents` | agent 注册表与状态（读 `config/agents.yaml`） |
| `/api/projects` | 项目与工作区绑定 |
| `/api/sessions` | 会话创建 / 暂停 / 恢复 / 终止 |
| `/api/messages` | 与 agent 的消息流 |
| `/api/files` | 工作区文件读写与浏览 |
| `/api/git` | 分支、提交、diff |
| `/api/scheduled-tasks` | 定时任务（cron 表达式） |
| `/api/permission` | 危险操作的人工审批 |
| `/api/health` | 依赖健康检查 |

> 完整部署、验证与排错见 **[docs/SELF-HOST.md](docs/SELF-HOST.md)**。

## 快速开始

### 1. 配置环境变量

```bash
cp .env.example .env
# 至少填一个 LLM 的 key；AUTH_PASSWORD 留空则接口不设口令
```

### 2. 启动服务

```bash
# 核心服务（MySQL + Redis + Hub）
docker compose up -d

# 按需拉起 agent 容器
docker compose --profile claude-code up -d
docker compose --profile open-code   up -d
docker compose --profile qoderwork   up -d
```

Hub 监听 `:3000`，`GET /api/health` 返回依赖状态。

### 3. 不走 Docker 直接跑

```bash
bun install
bun run dev          # 需要本机已有 MySQL 8 与 Redis 7
```

## 仓库结构

```
coding-agent-hub/
├── src/                # Hub 服务端（Bun + Hono，当前运行版本）
│   ├── adapters/       # 三种 agent 的适配器
│   ├── routes/         # 九组 API 路由
│   ├── services/       # 会话、任务调度、Git、数据库
│   └── middleware/
├── src-next/           # 下一代实现（重构中，未接入 compose）
├── agents/             # 各 agent 的容器镜像（Dockerfile + 启动脚本）
├── config/agents.yaml  # agent 注册表
├── mysql/init/         # 建表 SQL（首次启动自动执行）
├── workspaces/         # 运行期工作区（不入库）
├── docs/               # 架构、部署运维、UI 布局说明
└── docker-compose.yml
```

> `src-next/` 是重构中的一代，接口尚未与 `src/` 对齐，**部署请以 `src/` 为准**。
> 保留它是为了让还在用的实验特性有据可查。

## 环境变量

| 变量 | 说明 |
|---|---|
| `MYSQL_ROOT_PASSWORD` | MySQL 密码（compose 内使用） |
| `DB_HOST` / `DB_PORT` / `DB_NAME` | Hub 连接的数据库 |
| `REDIS_HOST` / `REDIS_PORT` | 会话与任务队列 |
| `ANTHROPIC_AUTH_TOKEN` / `ANTHROPIC_BASE_URL` / `ANTHROPIC_MODEL` | Anthropic 兼容端点（官方或自建中转） |
| `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` / `DEEPSEEK_API_KEY` | 各 provider 的 key |
| `AUTH_PASSWORD` | 控制台口令，留空则不启用 |

## WebSocket 用法

```javascript
const ws = new WebSocket('ws://localhost:3000/ws');

ws.send(JSON.stringify({
  type: 'execute',
  sessionId: 'xxx',
  prompt: '帮我创建一个 React 项目'
}));

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  // msg.type: 'stream' | 'tool_use' | 'done' | 'error'
};
```

## 已知限制

- 只在 Linux + Docker 上验证过；macOS 的容器卷权限需要自行调整
- **不包含前端界面** —— 这个仓库只有 API 服务，控制台要自己写一层（`docs/ui-layout.md` 有我们用的布局说明）
- `agents/` 的镜像基于各家 CLI，升级 CLI 版本可能需要同步改启动脚本
- 没有内置用户系统，`AUTH_PASSWORD` 是单口令；多人协作需在前面加一层反代鉴权
- 定时任务最小粒度是分钟，依赖 Redis 持久化

## 相关仓库

[ai-coding-engine](https://github.com/McKayDai-MKD/ai-coding-engine) 是另一种做法：它在一个 Node 服务里自己实现编排、构建、验证等多个 Agent，并自带网页界面。本仓库不自己实现 Agent，而是把现成的命令行编码助手装进容器，只对外提供统一的 API，不含前端界面。

## License

MIT — see [LICENSE](LICENSE).
