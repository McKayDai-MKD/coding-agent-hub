-- 项目表
CREATE TABLE IF NOT EXISTS projects (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    workspace VARCHAR(500) NOT NULL,
    default_agent VARCHAR(50),
    status ENUM('active', 'archived', 'deleted') DEFAULT 'active',
    metadata JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 会话表增加项目关联
ALTER TABLE sessions ADD COLUMN project_id VARCHAR(36) AFTER agent_id;
ALTER TABLE sessions ADD CONSTRAINT fk_session_project FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL;

-- 创建索引
CREATE INDEX idx_sessions_project ON sessions(project_id);
CREATE INDEX idx_projects_status ON projects(status);

-- 插入默认项目
INSERT INTO projects (id, name, description, workspace, status) VALUES
    (UUID(), 'Default Project', 'Default workspace for quick tasks', '/workspaces/default', 'active');