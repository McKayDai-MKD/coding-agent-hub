# 从零恢复运行环境

照这份文档可以在任何一台装好 Docker 的 Linux 上重建这台服务。核心只有两步：
配 `.env`、`docker compose up`。坑主要在密钥和容器首次启动顺序。

## 前置

- Docker 20+ 与 Docker Compose v2
- Bun 1.x（**只有不走 Docker、本地跑 hub 时才需要**）
- 约 2 GB 磁盘

## 启动

### 1. 拉代码

```bash
git clone https://github.com/McKayDai-MKD/coding-agent-hub.git
cd coding-agent-hub
```

### 2. 配置环境变量

```bash
cp .env.example .env
```

**至少要填一个 LLM 的 key**，否则 agent 容器起来了也干不了活：

| 变量 | 说明 |
|---|---|
| `ANTHROPIC_API_KEY` 或 `ANTHROPIC_AUTH_TOKEN` | Claude Code 走这个 |
| `OPENAI_API_KEY` | OpenCode 走这个 |
| `DEEPSEEK_API_KEY` | 可选 |
| `AUTH_PASSWORD` | 接口口令，**留空等于不设防**，公网部署必须填 |
| `MYSQL_ROOT_PASSWORD` / `DB_PASSWORD` | 自己定 |

### 3. 起核心服务

```bash
docker compose up -d
```

会拉起：`mysql`（8.0）、`redis`（7）、`workspace`（共享工作区卷）、`hub`（Bun + Hono，:3000）。
首次启动 MySQL 自动执行 `mysql/init/*.sql` 建表。

### 4. 按需拉起 agent 容器

agent 是 profile 方式，不指定就不会起：

```bash
docker compose --profile claude-code up -d
docker compose --profile open-code   up -d
docker compose --profile qoderwork   up -d
```

## 验证

```bash
curl -s localhost:3000/api/health      # 期望 200
curl -s localhost:3000/api/agents      # 期望列出已注册的 agent
```

agent 容器起来后，`/api/agents` 里的对应条目应该从 offline 变 online。

## 不走 Docker（开发用）

```bash
bun install
bun run dev
```

需要本机已有 MySQL 8 与 Redis 7（`DB_HOST` / `REDIS_HOST` 指向它们）。

## 必须自备、仓库里没有的东西

| 东西 | 说明 |
|---|---|
| LLM API key | 至少一个，`.env.example` 里全是空值 |
| MySQL / Redis 密码 | 自己定 |
| `workspaces/` 里的项目 | 运行期数据，仓库里只有空目录占位 |

## 常见失败

**`/api/agents` 里 agent 一直是 offline**
对应容器没起，或在 `config/agents.yaml` 里登记的地址和容器名不一致。
`docker compose ps` 看容器，`docker compose logs <agent>` 看它自己报什么。

**hub 启动就退出**
最常见是连不上 MySQL。`docker compose logs hub --tail 50` 会看到连接被拒；
等 `docker compose ps` 里 mysql 变 healthy 再 `docker compose restart hub`。

**Bun 版本不对**
`Dockerfile` 基于 `oven/bun:1-alpine`；本地跑需要 bun 1.x，`bun --version` 确认。

**工作区里看不到文件**
`workspace` 容器挂的是共享卷，`hub` 和 agent 容器都挂同一个。如果自己改过 compose 的
volume 路径，三处必须一致。

## 数据

- MySQL 数据在 compose 卷里，`docker compose down` 保留，`down -v` 删除
- `workspaces/` 是宿主机目录（`./workspaces`），删了就是删了，注意备份

## 已知限制（恢复时要心里有数）

- 没有用户系统，`AUTH_PASSWORD` 是单口令，多人用时要在前面加一层反代鉴权
- `agents/` 里的镜像基于各家 CLI，**升级 CLI 版本可能要同步改启动脚本**
- 只在 Linux + Docker 上验证过；macOS 的容器卷权限需要自己调
