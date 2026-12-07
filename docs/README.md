# Agent Platform

智能体外接平台 - 统一管理和调度多个AI智能体

## 功能特性

### 项目管理
- 创建/查看/修改/删除项目
- 每个项目关联独立的工作空间
- 项目下可创建多个 Session

### Session 管理
- 创建 Session 时选择智能体类型
- 支持 MBTI 人格特征设定
- 自动 Git 分支管理
- 实时流式输出 + Thinking 过程显示

### 定时任务
- 支持多种调度类型：单次、间隔、每天、每周、每月
- 时区选择支持（北京、东京、纽约、伦敦等12个主要时区）
- 任务完整CRUD：创建、查看、编辑、删除
- 任务状态管理：启用、暂停、立即执行
- 执行历史记录：显示执行时间、状态、结果摘要
- 后台任务调度器：每分钟自动检查待执行任务

### 主题系统
- **白天模式** ☀️ - 明亮清新的界面
- **黑夜模式** 🌙 - 护眼深色主题
- **金属质感** ✨ - 现代金属光泽风格
- Cookie 记忆用户偏好

### MBTI 人格特征
创建 Session 时可选择16种MBTI人格类型，影响智能体的行为风格：

| 类别 | 类型 | 名称 | 特点 |
|------|------|------|------|
| 🔬 分析师 | INTJ | 建筑师 | 战略思维、独立、决断 |
| | INTP | 逻辑学家 | 分析能力、创新、好奇心 |
| | ENTJ | 指挥官 | 领导力、决断力、效率 |
| | ENTP | 辩论家 | 辩论能力、创新、机智 |
| 🕊️ 外交家 | INFJ | 提倡者 | 洞察力、同理心、理想主义 |
| | INFP | 调解员 | 理想主义、创造力、同理心 |
| | ENFJ | 主人公 | 领导力、同理心、魅力 |
| | ENFP | 竞选者 | 热情、创造力、社交能力 |
| 🏰 守护者 | ISTJ | 物流师 | 可靠性、组织能力、责任感 |
| | ISFJ | 守卫者 | 忠诚、同理心、责任感 |
| | ESTJ | 总经理 | 组织能力、领导力、效率 |
| | ESFJ | 执政官 | 社交能力、同理心、责任感 |
| 🗺️ 探险家 | ISTP | 鉴赏家 | 实践能力、分析能力、灵活性 |
| | ISFP | 探险家 | 创造力、审美能力、灵活性 |
| | ESTP | 企业家 | 行动力、适应能力、社交能力 |
| | ESFP | 表演者 | 热情、社交能力、表现力 |

## 技术架构

详见 [architecture.md](./architecture.md)

```
┌─────────────────────────────────────────────────┐
│                    Hub (Web UI)                  │
├─────────────────────────────────────────────────┤
│  Bun + Hono + TypeScript                        │
│  WebSocket 实时通信 + 任务调度器                  │
└─────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────┐
│              Agent Containers                    │
├─────────────────────────────────────────────────┤
│  Claude Code │ Open Code │ QoderWork            │
│  (独立部署，按需启动)                            │
└─────────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────┐
│              Storage Layer                       │
├─────────────────────────────────────────────────┤
│  MySQL (数据持久化) │ Redis (缓存/会话)          │
└─────────────────────────────────────────────────┘
```

## 微服务特性

- **独立变化**: Agent 容器使用 profiles 按需启动，可独立更新
- **水平扩展**: Hub 支持多实例部署，共享 MySQL/Redis
- **接口标准化**: Agent 通过 HTTP API 通信，新增 Agent 无需修改核心

## 部署

### 环境要求
- Docker & Docker Compose
- 端口: 3000 (Hub), 3306 (MySQL), 6379 (Redis)

### 启动服务
```bash
# 启动核心服务
docker compose up -d --build hub

# 启动特定 Agent
docker compose --profile claude-code up -d
docker compose --profile open-code up -d
```

### 访问地址
- 开发环境: http://localhost:3000

## API 端点

### 项目管理
- `GET /api/projects` - 获取项目列表
- `POST /api/projects` - 创建项目
- `PUT /api/projects/:id` - 更新项目
- `DELETE /api/projects/:id` - 删除项目

### Session 管理
- `GET /api/sessions` - 获取 Session 列表
- `POST /api/sessions` - 创建 Session (支持 mbtiType 参数)
- `PUT /api/sessions/:id` - 更新 Session
- `DELETE /api/sessions/:id` - 删除 Session

### 定时任务
- `GET /api/scheduled-tasks` - 获取任务列表
- `POST /api/scheduled-tasks` - 创建任务
- `PUT /api/scheduled-tasks/:id` - 更新任务
- `DELETE /api/scheduled-tasks/:id` - 删除任务
- `POST /api/scheduled-tasks/:id/execute` - 立即执行
- `PUT /api/scheduled-tasks/:id/status` - 更新状态（暂停/恢复）

### 智能体管理
- `GET /api/agents` - 获取智能体列表
- `GET /api/agents/:id` - 获取智能体详情

## 前端模板结构

```
hub/src/templates/
├── html.ts              # 主入口
├── markup.ts            # HTML 结构组合
├── markup/              # HTML 结构模块
│   ├── layout.ts        # 主布局
│   ├── modals.ts        # 模态框
│   ├── panels.ts        # 侧边面板
│   └── schedule.ts      # 定时任务组件
├── styles/              # CSS 样式模块
│   ├── variables.ts     # CSS 变量
│   ├── layout.ts        # 布局样式
│   ├── chat.ts          # 聊天样式
│   ├── ui.ts            # UI 组件样式
│   ├── mbti.ts          # MBTI 选择器样式
│   └── schedule.ts      # 定时任务样式
└── script/              # JavaScript 模块
    ├── index.ts         # 脚本入口
    ├── state.ts         # 状态管理
    ├── websocket.ts     # WebSocket 通信
    ├── render.ts        # 渲染函数
    ├── actions.ts       # 操作函数
    ├── utils.ts         # 工具函数
    └── schedule/        # 定时任务脚本
        ├── config.ts    # 配置构建
        ├── render.ts    # 渲染逻辑
        └── modal.ts     # 模态框控制
```

## 更新日志

### 2026-03-10
- 新增定时任务完整CRUD功能（创建、查看、编辑、删除）
- 新增任务调度器后台服务（每分钟自动检查待执行任务）
- 新增时区选择支持（北京、东京、纽约、伦敦等12个主要时区）
- 新增金属质感 UI 皮肤风格
- 新增 Session 卡片显示 MBTI 类型标签
- 修复 MBTI 系统提示词正确注入到 Agent 执行流程
- 新增 toast 通知系统替代 alert 弹窗

### 2026-03-09
- 新增白天/黑夜主题切换功能
- 新增 MBTI 人格特征选择功能
- Session 创建时支持指定 MBTI 类型
- 智能体执行时注入人格系统提示词
- 数据库新增 `mbti_type` 字段

### 2026-03-06
- 初始版本发布
- 项目管理 CRUD
- Session 管理 CRUD
- Git 自动分支管理