-- 定时任务表
CREATE TABLE IF NOT EXISTS scheduled_tasks (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    prompt TEXT NOT NULL,
    project_id VARCHAR(36),
    agent_id VARCHAR(50) NOT NULL,
    schedule JSON NOT NULL,
    status ENUM('active', 'paused', 'completed', 'failed') DEFAULT 'active',
    last_execution DATETIME,
    last_result ENUM('success', 'failed', 'timeout'),
    next_execution DATETIME,
    execution_count INT DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at DATETIME DEFAULT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE SET NULL,
    FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    INDEX idx_status (status),
    INDEX idx_next_execution (next_execution),
    INDEX idx_deleted_at (deleted_at)
);

-- 任务执行历史表
CREATE TABLE IF NOT EXISTS task_execution_history (
    id VARCHAR(50) PRIMARY KEY,
    scheduled_task_id VARCHAR(50) NOT NULL,
    executed_at DATETIME NOT NULL,
    duration INT DEFAULT 0,
    status ENUM('success', 'failed', 'timeout', 'skipped') NOT NULL,
    result TEXT,
    error TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheduled_task_id) REFERENCES scheduled_tasks(id) ON DELETE CASCADE,
    INDEX idx_task (scheduled_task_id),
    INDEX idx_executed_at (executed_at)
);