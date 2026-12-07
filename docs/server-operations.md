# 运维速查

面向已经跑起这套 compose 的人。命令都在项目根目录执行，凭据全部从 `.env` 读，不写死。

## 服务清单

| 服务 | 端口 | 说明 |
|---|---|---|
| `hub` | 3000 | API 服务，对外唯一入口 |
| `mysql` | 3306 | 元数据库，首次启动执行 `mysql/init/*.sql` |
| `redis` | 6379 | 会话状态与任务队列 |
| `claude-code` / `open-code` / `qoderwork` | 3001 / 3002 / 3003 | 按 profile 拉起，不启动则对应能力不可用 |

## 日常操作

```bash
# 看状态
docker compose ps

# 起核心服务
docker compose up -d

# 带某个 agent 一起起
docker compose --profile claude-code up -d

# 改完代码重建（只重建 hub）
docker compose up -d --build hub

# 只重启，不重建
docker compose restart hub

# 停止并删除容器（数据卷保留）
docker compose down
```

## 日志

```bash
docker compose logs -f hub              # 实时跟随
docker compose logs --tail 200 hub      # 最近 200 行
docker compose logs --since 1h hub      # 最近一小时
docker compose logs -f claude-code      # 单个 agent
```

## 数据库

密码在 `.env` 的 `MYSQL_ROOT_PASSWORD` / `DB_PASSWORD`，下面用变量代替，别在命令里写明文。

```bash
# 进入 mysql 命令行
docker compose exec mysql mysql -uroot -p"$MYSQL_ROOT_PASSWORD" agent_hub

# 备份
docker compose exec -T mysql \
  mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" agent_hub > backup-$(date +%F).sql

# 恢复
docker compose exec -T mysql \
  mysql -uroot -p"$MYSQL_ROOT_PASSWORD" agent_hub < backup-2026-01-01.sql
```

常用查询：

```sql
SHOW TABLES;
SELECT id, status, created_at FROM sessions ORDER BY created_at DESC LIMIT 20;
SELECT id, cron_expression, status FROM scheduled_tasks;
```

## 工作区

每个会话在 `workspaces/<project>/<session>/` 下有一个目录，直接挂进 agent 容器。
容器删了目录还在；想清理就按时间删：

```bash
# 看占用
du -sh workspaces/*
# 删除 30 天没动过的工作区（先 dry-run 看清楚）
find workspaces -maxdepth 2 -type d -mtime +30 -print
```

## 故障排查

**Hub 起不来，日志报连不上数据库**
compose 里 hub 依赖 mysql 的 healthcheck，如果 mysql 初始化慢，等 `docker compose ps` 里 mysql 变 healthy 再重启 hub。

**会话能建但收不到输出**
先确认对应 agent 容器在跑（`docker compose ps`），再 `docker compose logs -f <agent>` 看 agent 侧是否报 key 无效。

**定时任务不触发**
调度器依赖 Redis 的持久化，`docker compose restart redis` 后要重启 hub 让它重新注册任务。

**磁盘吃满**
`docker system df` 看镜像和卷占用，`docker image prune -a` 清旧镜像；工作区按上面的方法清。

## 升级

```bash
git pull
docker compose up -d --build
```

`mysql/init/*.sql` 只在数据库为空时执行一次。如果表结构变了，需要自己写迁移脚本，这套代码目前没有 migration 机制。
