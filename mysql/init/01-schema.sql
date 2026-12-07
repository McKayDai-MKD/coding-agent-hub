-- Agent Platform Database Schema

-- 智能体表
CREATE TABLE IF NOT EXISTS agents (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    description TEXT,
    config JSON,
    status ENUM('online', 'offline', 'busy') DEFAULT 'offline',
    endpoint VARCHAR(255),
    last_heartbeat DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 会话表
CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(36) PRIMARY KEY,
    agent_id VARCHAR(50) NOT NULL,
    workspace VARCHAR(500),
    title VARCHAR(255),
    status ENUM('active', 'paused', 'completed', 'error', 'deleted') DEFAULT 'active',
    metadata JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_created (created_at),
    INDEX idx_deleted_at (deleted_at)
);

-- 消息表
CREATE TABLE IF NOT EXISTS messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    role ENUM('user', 'agent', 'system', 'tool') NOT NULL,
    content TEXT NOT NULL,
    tool_name VARCHAR(100),
    tool_args JSON,
    tool_result TEXT,
    metadata JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    INDEX idx_session_created (session_id, created_at),
    INDEX idx_session (session_id)
);

-- 文件变更表
CREATE TABLE IF NOT EXISTS file_changes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(36) NOT NULL,
    path VARCHAR(1000) NOT NULL,
    action ENUM('created', 'modified', 'deleted') NOT NULL,
    content LONGTEXT,
    diff TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
    INDEX idx_session (session_id),
    INDEX idx_path (path(255))
);

-- 用户配置表（单用户场景，可以扩展）
CREATE TABLE IF NOT EXISTS user_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) NOT NULL UNIQUE,
    setting_value JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入默认 Agent 记录
INSERT INTO agents (id, name, type, description, endpoint, status) VALUES
    ('claude-code', 'Claude Code', 'anthropic', 'Anthropic Claude Code - 强大的代码助手', 'http://claude-code:3001', 'offline'),
    ('open-code', 'Open Code', 'openai', 'OpenAI GPT Code Assistant', 'http://open-code:3002', 'offline'),
    ('qoderwork', 'QoderWork', 'custom', 'QoderWork Custom Agent', 'http://qoderwork:3003', 'offline')
ON DUPLICATE KEY UPDATE updated_at = NOW();