# UI 布局设计文档

## 整体架构

```
┌──────────────────────────────────────────────────────────────────┐
│                         Agent Platform                            │
├────────────────┬─────────────────────────────────────────────────┤
│                │                                                  │
│    Sidebar     │                  Main Content                    │
│    (280px)     │                                                  │
│                │  ┌─────────────────────────────────────────────┐│
│  ┌──────────┐  │  │ Header: Project / Session / Agent           ││
│  │ Logo     │  │  └─────────────────────────────────────────────┘│
│  │ Status   │  │                                                  │
│  └──────────┘  │  ┌─────────────────────────────────────────────┐│
│                │  │                                             ││
│  ┌──────────┐  │  │              Chat Area                      ││
│  │ 📁 项目  │  │  │                                             ││
│  │  + 新建  │  │  │           (消息列表区域)                      ││
│  │ ──────── │  │  │                                             ││
│  │ 项目卡片 │  │  │                                             ││
│  │  └ Session│ │  │                                             ││
│  │  └ Session│ │  └─────────────────────────────────────────────┘│
│  │ 项目卡片 │  │                                                  │
│  │  └ Session│ │  ┌─────────────────────────────────────────────┐│
│  └──────────┘  │  │ Input Area                                  ││
│                │  │ [输入框]                          [Send →]   ││
│  ┌──────────┐  │  └─────────────────────────────────────────────┘│
│  │ ⏰ 定时  │  │                                                  │
│  │  + 新建  │  │                                                  │
│  │ ──────── │  │                                                  │
│  │ 任务卡片 │  │                                                  │
│  └──────────┘  │                                                  │
└────────────────┴─────────────────────────────────────────────────┘
```

## 层级结构

### 1. 项目层 (Projects)
- 显示所有项目列表
- 每个项目卡片显示：名称、session 数量、更新时间
- 操作按钮：📁 文件、✎ 编辑、✕ 删除

### 2. Session 层 (归属项目)
- 点击项目卡片展开显示
- 每个 Session 显示：标题、Agent、工作空间、Git 状态
- 操作按钮：📁 文件、📦 Git、✎ 编辑、✕ 删除
- **Session 必须属于某个项目**

### 3. 定时任务层 (独立区域)
- 独立于项目之外
- 显示：任务名称、Cron 表达式、状态
- 状态：active / paused / completed / failed

## 数据关系

```
Project (项目)
    │
    ├── workspace: 工作空间路径
    ├── created_at: 创建时间
    │
    └── Sessions[] (多个 Session)
            │
            ├── agent_id: 关联的智能体
            ├── workspace: 工作路径 (继承项目或自定义)
            ├── git_branch: Git 分支
            ├── git_status: Git 状态
            └── messages[]: 消息历史

ScheduledTask (定时任务)
    │
    ├── project_id: 关联项目 (可选)
    ├── workspace: 工作空间
    ├── command: 执行命令
    ├── cron_expression: Cron 表达式
    └── status: 任务状态
```

## 页面元素 ID 映射

| 元素 | ID | 说明 |
|------|-----|------|
| 侧边栏 | `sidebar` | 主侧边栏容器 |
| 项目父容器 | `projectsParent` | 项目折叠区域 |
| 项目列表 | `projectList` | 项目卡片容器 |
| 定时任务父容器 | `tasksParent` | 定时任务折叠区域 |
| 定时任务列表 | `scheduledTaskList` | 定时任务卡片容器 |
| 项目项容器 | `project-item-{id}` | 项目+Session 组合容器 |
| 项目卡片 | `project-{id}` | 单个项目卡片 |
| Session 列表 | `session-list-{id}` | 项目下的 Session 列表 |
| Session 内容 | `sessions-{id}` | Session 卡片容器 |
| Session 卡片 | `session-{id}` | 单个 Session 卡片 |
| 聊天区域 | `chatArea` | 消息显示区域 |
| 输入区域 | `inputArea` | 消息输入框 |

## 交互流程

### 选择项目
1. 点击项目卡片
2. 加载该项目的 Sessions
3. 展开显示 Session 列表
4. 收起其他项目的 Session 列表

### 选择 Session
1. 点击 Session 卡片
2. 加载消息历史
3. 显示聊天界面
4. 连接 WebSocket

### 创建 Session
1. 在项目展开的 Session 列表中点击 "+ 新建"
2. 弹出新建 Session 弹窗
3. 选择 Agent、设置标题、可选自定义工作空间
4. 创建后自动选择该 Session

## 文件结构

```
hub/src/templates/
├── html.ts              # 主入口，组合所有模板
├── markup.ts            # HTML 结构入口
├── markup/
│   ├── layout.ts        # 主布局 HTML
│   ├── modals.ts        # 弹窗 HTML
│   ├── panels.ts        # 面板 HTML
│   └── schedule.ts      # 定时任务弹窗 HTML
├── styles/
│   ├── variables.ts     # CSS 变量
│   ├── base.ts          # 基础样式
│   ├── layout.ts        # 布局样式
│   ├── cards.ts         # 卡片样式 (项目、Session、任务)
│   ├── chat.ts          # 聊天样式
│   ├── buttons.ts       # 按钮样式
│   ├── modal.ts         # 弹窗样式入口
│   ├── modal-core.ts    # 弹窗核心样式
│   ├── panel.ts         # 面板样式
│   ├── schedule.ts      # 定时任务样式
│   ├── mbti.ts          # MBTI 样式
│   ├── ui.ts            # UI 组件样式入口
│   └── index.ts         # 样式入口
├── script/
│   ├── state.ts         # 状态管理
│   ├── render.ts        # 渲染函数
│   ├── select.ts        # 选择逻辑
│   ├── actions/         # 操作函数
│   │   ├── project.ts   # 项目 CRUD
│   │   ├── session.ts   # Session CRUD
│   │   └── ...
│   └── index.ts         # 脚本入口
└── mbti/
    ├── types.ts         # MBTI 类型定义
    ├── analysts.ts      # 分析师类型
    ├── diplomats.ts     # 外交家类型
    ├── sentinels.ts     # 守护者类型
    ├── explorers.ts     # 探险家类型
    └── index.ts         # MBTI 入口
```

## API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/projects` | GET | 获取项目列表 |
| `/api/projects` | POST | 创建项目 |
| `/api/projects/:id` | PUT | 更新项目 |
| `/api/projects/:id` | DELETE | 删除项目 |
| `/api/projects/:id/sessions` | GET | 获取项目的 Sessions |
| `/api/sessions` | POST | 创建 Session |
| `/api/sessions/:id` | PUT | 更新 Session |
| `/api/sessions/:id` | DELETE | 删除 Session |
| `/api/sessions/:id/messages` | GET | 获取消息历史 |
| `/api/scheduled-tasks` | GET | 获取定时任务列表 |
| `/api/scheduled-tasks` | POST | 创建定时任务 |
| `/api/scheduled-tasks/:id` | PUT | 更新定时任务 |
| `/api/scheduled-tasks/:id` | DELETE | 删除定时任务 |

## 主题变量

```css
--sidebar-width: 280px
--header-height: 56px

/* 颜色 */
--bg-primary: #0a0a0f
--bg-secondary: #12121a
--bg-card: #1a1a24
--border-color: #2a2a3a

--electric-blue: #3b82f6
--thought-purple: #8b5cf6
--mint-green: #4ade80
--soft-orange: #fb923c
--soft-red: #ef4444
```