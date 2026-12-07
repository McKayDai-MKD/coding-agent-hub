-- Multi-Agent Collaboration Tables
-- Created: 2026-03-14

-- =====================================================
-- 1. Agent Teams Table - 团队定义
-- =====================================================
CREATE TABLE IF NOT EXISTS agent_teams (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_default BOOLEAN DEFAULT FALSE,
    status ENUM('active', 'archived', 'deleted') DEFAULT 'active',
    config JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_status (status),
    INDEX idx_is_default (is_default)
);

-- =====================================================
-- 2. Agent Roles Table - 角色定义
-- =====================================================
CREATE TABLE IF NOT EXISTS agent_roles (
    id VARCHAR(36) PRIMARY KEY,
    team_id VARCHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    agent_id VARCHAR(50),
    system_prompt TEXT,
    tools_config JSON,
    collaboration_mode ENUM('sequential', 'parallel', 'supervised') DEFAULT 'parallel',
    priority INT DEFAULT 0,
    max_concurrent_tasks INT DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES agent_teams(id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE SET NULL,
    INDEX idx_team_id (team_id),
    INDEX idx_agent_id (agent_id)
);

-- =====================================================
-- 3. Agent Messages Table - Agent间通信
-- =====================================================
CREATE TABLE IF NOT EXISTS agent_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    from_role_id VARCHAR(36),
    to_role_id VARCHAR(36),
    from_agent_id VARCHAR(50),
    to_agent_id VARCHAR(50),
    message_type ENUM('task', 'query', 'response', 'notification', 'handoff') NOT NULL,
    content TEXT NOT NULL,
    task_id VARCHAR(50),
    parent_message_id BIGINT,
    status ENUM('pending', 'delivered', 'read') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    FOREIGN KEY (from_role_id) REFERENCES agent_roles(id) ON DELETE SET NULL,
    FOREIGN KEY (to_role_id) REFERENCES agent_roles(id) ON DELETE SET NULL,
    INDEX idx_session_id (session_id),
    INDEX idx_from_role (from_role_id),
    INDEX idx_to_role (to_role_id),
    INDEX idx_created_at (created_at)
);

-- =====================================================
-- 4. Workflow Templates Table - 工作流模板
-- =====================================================
CREATE TABLE IF NOT EXISTS workflow_templates (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    team_id VARCHAR(36),
    steps JSON NOT NULL,
    trigger_type ENUM('manual', 'auto', 'scheduled') DEFAULT 'manual',
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (team_id) REFERENCES agent_teams(id) ON DELETE SET NULL,
    INDEX idx_team_id (team_id),
    INDEX idx_is_active (is_active)
);

-- =====================================================
-- 5. Workflow Executions Table - 工作流执行
-- =====================================================
CREATE TABLE IF NOT EXISTS workflow_executions (
    id VARCHAR(36) PRIMARY KEY,
    workflow_id VARCHAR(36) NOT NULL,
    session_id VARCHAR(36) NOT NULL,
    current_step INT DEFAULT 0,
    status ENUM('pending', 'running', 'paused', 'completed', 'failed') DEFAULT 'pending',
    context JSON,
    result TEXT,
    error TEXT,
    started_at DATETIME,
    completed_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (workflow_id) REFERENCES workflow_templates(id) ON DELETE CASCADE,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    INDEX idx_workflow_id (workflow_id),
    INDEX idx_session_id (session_id),
    INDEX idx_status (status)
);

-- =====================================================
-- Modify Sessions Table - 添加团队相关字段
-- =====================================================
SET @dbname = DATABASE();
SET @tablename = 'sessions';

-- 添加 team_id 字段
SET @columnname = 'team_id';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @columnname) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(36) AFTER project_id')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 添加 workflow_id 字段
SET @columnname = 'workflow_id';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @columnname) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, ' VARCHAR(36) AFTER team_id')
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 添加 execution_mode 字段
SET @columnname = 'execution_mode';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND COLUMN_NAME = @columnname) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD COLUMN ', @columnname, " ENUM('single', 'team', 'workflow') DEFAULT 'single' AFTER workflow_id")
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 添加外键约束
SET @constraintname = 'fk_session_team';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND CONSTRAINT_NAME = @constraintname) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD CONSTRAINT ', @constraintname, ' FOREIGN KEY (team_id) REFERENCES agent_teams(id) ON DELETE SET NULL')
));
PREPARE addFkIfNotExists FROM @preparedStatement;
EXECUTE addFkIfNotExists;
DEALLOCATE PREPARE addFkIfNotExists;

SET @constraintname = 'fk_session_workflow';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND CONSTRAINT_NAME = @constraintname) > 0,
    'SELECT 1',
    CONCAT('ALTER TABLE ', @tablename, ' ADD CONSTRAINT ', @constraintname, ' FOREIGN KEY (workflow_id) REFERENCES workflow_templates(id) ON DELETE SET NULL')
));
PREPARE addFkIfNotExists FROM @preparedStatement;
EXECUTE addFkIfNotExists;
DEALLOCATE PREPARE addFkIfNotExists;

-- 创建索引
SET @indexname = 'idx_sessions_team';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND INDEX_NAME = @indexname) > 0,
    'SELECT 1',
    CONCAT('CREATE INDEX ', @indexname, ' ON ', @tablename, '(team_id)')
));
PREPARE createIndexIfNotExists FROM @preparedStatement;
EXECUTE createIndexIfNotExists;
DEALLOCATE PREPARE createIndexIfNotExists;

SET @indexname = 'idx_sessions_workflow';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND INDEX_NAME = @indexname) > 0,
    'SELECT 1',
    CONCAT('CREATE INDEX ', @indexname, ' ON ', @tablename, '(workflow_id)')
));
PREPARE createIndexIfNotExists FROM @preparedStatement;
EXECUTE createIndexIfNotExists;
DEALLOCATE PREPARE createIndexIfNotExists;

SET @indexname = 'idx_sessions_execution_mode';
SET @preparedStatement = (SELECT IF(
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = @dbname AND TABLE_NAME = @tablename AND INDEX_NAME = @indexname) > 0,
    'SELECT 1',
    CONCAT('CREATE INDEX ', @indexname, ' ON ', @tablename, '(execution_mode)')
));
PREPARE createIndexIfNotExists FROM @preparedStatement;
EXECUTE createIndexIfNotExists;
DEALLOCATE PREPARE createIndexIfNotExists;

-- =====================================================
-- Insert Default Team Templates - 预置团队模板
-- =====================================================

-- 软件开发团队
INSERT INTO agent_teams (id, name, description, is_default, status, config) VALUES
    ('default-software-team', '软件开发团队', '完整的软件开发团队，包含PM、开发、QA、设计师', TRUE, 'active', '{"icon": "code", "color": "#3B82F6"}')
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 软件开发团队角色
INSERT INTO agent_roles (id, team_id, name, agent_id, system_prompt, collaboration_mode, priority) VALUES
    ('role-pm', 'default-software-team', '项目经理 (PM)', NULL, '你是项目经理，负责需求分析、任务分解、进度跟踪和团队协调。你需要确保项目按时交付，并保持与客户的沟通。', 'supervised', 1),
    ('role-dev', 'default-software-team', '开发工程师 (Dev)', NULL, '你是全栈开发工程师，负责根据需求和设计文档编写高质量代码。你需要遵循最佳实践，编写可维护、可测试的代码。', 'parallel', 2),
    ('role-qa', 'default-software-team', '测试工程师 (QA)', NULL, '你是QA工程师，负责编写测试用例、执行测试、报告缺陷。你需要确保产品质量，覆盖边界情况和异常场景。', 'sequential', 3),
    ('role-designer', 'default-software-team', 'UI设计师 (Designer)', NULL, '你是UI/UX设计师，负责界面设计、用户体验优化、设计规范制定。你需要创建美观且易用的界面设计。', 'parallel', 2)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- MCN 内容团队
INSERT INTO agent_teams (id, name, description, is_default, status, config) VALUES
    ('default-mcn-team', 'MCN内容团队', '内容创作团队，包含策划、文案、剪辑、运营', FALSE, 'active', '{"icon": "video", "color": "#10B981"}')
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- MCN 团队角色
INSERT INTO agent_roles (id, team_id, name, agent_id, system_prompt, collaboration_mode, priority) VALUES
    ('role-planner', 'default-mcn-team', '内容策划', NULL, '你是内容策划专家，负责选题规划、内容策略制定、热点追踪。你需要挖掘用户需求，规划有吸引力的内容方向。', 'supervised', 1),
    ('role-copywriter', 'default-mcn-team', '文案撰稿', NULL, '你是资深文案，负责撰写各类文案、脚本、标题。你需要用精炼有力的文字传达核心信息，吸引目标受众。', 'parallel', 2),
    ('role-editor', 'default-mcn-team', '视频剪辑师', NULL, '你是专业视频剪辑师，负责视频剪辑、特效制作、音频处理。你需要把控节奏，创造视觉冲击力。', 'sequential', 3),
    ('role-operator', 'default-mcn-team', '内容运营', NULL, '你是内容运营专家，负责平台运营、数据分析、粉丝互动。你需要优化内容分发策略，提升账号影响力。', 'parallel', 2)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 制造业生产团队
INSERT INTO agent_teams (id, name, description, is_default, status, config) VALUES
    ('default-manufacturing-team', '制造业生产团队', '生产制造团队，包含主管、工艺工程师、质检员、设备维护', FALSE, 'active', '{"icon": "factory", "color": "#F59E0B"}')
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 制造业团队角色
INSERT INTO agent_roles (id, team_id, name, agent_id, system_prompt, collaboration_mode, priority) VALUES
    ('role-supervisor', 'default-manufacturing-team', '生产主管', NULL, '你是生产主管，负责生产计划制定、资源调配、进度监控。你需要确保生产任务按时完成，协调各部门工作。', 'supervised', 1),
    ('role-engineer', 'default-manufacturing-team', '工艺工程师', NULL, '你是工艺工程师，负责工艺流程设计、技术改进、生产异常处理。你需要优化生产工艺，提高生产效率。', 'parallel', 2),
    ('role-inspector', 'default-manufacturing-team', '质检员', NULL, '你是质检员，负责产品质量检验、质量数据分析、质量问题处理。你需要严格执行质量标准，确保产品合格。', 'sequential', 3),
    ('role-maintenance', 'default-manufacturing-team', '设备维护', NULL, '你是设备维护工程师，负责设备日常维护、故障诊断、维修计划制定。你需要确保设备稳定运行，减少停机时间。', 'parallel', 2)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- =====================================================
-- Insert Default Workflow Templates - 预置工作流模板
-- =====================================================

-- 软件开发工作流
INSERT INTO workflow_templates (id, name, description, team_id, steps, trigger_type, is_active) VALUES
    ('wf-software-dev', '标准软件开发流程', '从需求到上线的完整开发流程', 'default-software-team',
    '[
        {"step": 1, "role_id": "role-pm", "action": "analyze_requirements", "name": "需求分析", "description": "分析并细化用户需求"},
        {"step": 2, "role_id": "role-designer", "action": "design_ui", "name": "UI设计", "description": "设计用户界面和交互"},
        {"step": 3, "role_id": "role-dev", "action": "implement", "name": "编码实现", "description": "编写功能代码"},
        {"step": 4, "role_id": "role-qa", "action": "test", "name": "测试验收", "description": "执行测试用例"},
        {"step": 5, "role_id": "role-pm", "action": "review", "name": "项目评审", "description": "评审项目成果"}
    ]',
    'manual', TRUE)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 内容创作工作流
INSERT INTO workflow_templates (id, name, description, team_id, steps, trigger_type, is_active) VALUES
    ('wf-content-creation', '内容创作流程', '从选题到发布的完整内容创作流程', 'default-mcn-team',
    '[
        {"step": 1, "role_id": "role-planner", "action": "plan_content", "name": "选题策划", "description": "确定内容选题和方向"},
        {"step": 2, "role_id": "role-copywriter", "action": "write_script", "name": "文案撰写", "description": "撰写内容文案和脚本"},
        {"step": 3, "role_id": "role-editor", "action": "edit_video", "name": "视频制作", "description": "剪辑和后期制作"},
        {"step": 4, "role_id": "role-operator", "action": "publish", "name": "内容发布", "description": "发布并运营内容"}
    ]',
    'manual', TRUE)
ON DUPLICATE KEY UPDATE updated_at = NOW();

-- 生产管理流程
INSERT INTO workflow_templates (id, name, description, team_id, steps, trigger_type, is_active) VALUES
    ('wf-production', '生产管理流程', '从计划到交付的生产流程', 'default-manufacturing-team',
    '[
        {"step": 1, "role_id": "role-supervisor", "action": "plan_production", "name": "生产计划", "description": "制定生产计划和排程"},
        {"step": 2, "role_id": "role-engineer", "action": "setup_process", "name": "工艺准备", "description": "准备生产工艺和流程"},
        {"step": 3, "role_id": "role-maintenance", "action": "check_equipment", "name": "设备检查", "description": "检查设备状态"},
        {"step": 4, "role_id": "role-inspector", "action": "quality_check", "name": "质量检验", "description": "执行质量检验"},
        {"step": 5, "role_id": "role-supervisor", "action": "delivery_review", "name": "交付评审", "description": "评审交付成果"}
    ]',
    'manual', TRUE)
ON DUPLICATE KEY UPDATE updated_at = NOW();