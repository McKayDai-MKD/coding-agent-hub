/**
 * HTML 主布局 - 仅包含 body 内容
 */

export function getLayoutHTML(): string {
  return `<div class="app-container">
  <div id="overlay" class="sidebar-overlay" onclick="toggleSidebar()"></div>
  <aside id="sidebar" class="sidebar">
    <div class="sidebar-header">
      <div class="sidebar-brand">
        <div class="sidebar-logo">🐙</div>
        <div class="sidebar-title-row">
          <div class="sidebar-title">八爪鱼智脑</div>
          <div class="sidebar-subtitle">Project → Session</div>
        </div>
        <button id="themeToggleBtn" onclick="toggleTheme()" title="切换主题">
          <span class="theme-icon">🌙</span>
        </button>
      </div>
    </div>
    <div class="sidebar-status">
      <div id="statusDot" class="status-dot status-offline"></div>
      <span id="statusText">Connecting...</span>
    </div>
    <div class="sidebar-scroll-wrapper">
      <div id="projectsParent" class="sidebar-parent expanded">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('projectsParent')">
          <span class="sidebar-parent-icon">📁</span>
          <span class="sidebar-parent-title">项目</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div class="sidebar-parent-actions">
            <button class="sidebar-parent-action" onclick="showNewProjectModal()">+ 新建项目</button>
          </div>
          <div id="projectList" class="sidebar-content"></div>
        </div>
      </div>
      <div id="tasksParent" class="sidebar-parent expanded">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('tasksParent')">
          <span class="sidebar-parent-icon">⏰</span>
          <span class="sidebar-parent-title">定时任务</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div class="sidebar-parent-actions">
            <button class="sidebar-parent-action" onclick="showNewScheduledTaskModal()">+ 新建任务</button>
          </div>
          <div id="scheduledTaskList" class="sidebar-content"></div>
        </div>
      </div>
      <div id="skillsParent" class="sidebar-parent">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('skillsParent');showSkillsView()">
          <span class="sidebar-parent-icon">⚡</span>
          <span class="sidebar-parent-title">AI技能</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div id="skillsList" class="sidebar-content">
            <div class="text-muted" style="padding:20px;text-align:center;font-size:12px">暂无AI技能</div>
          </div>
        </div>
      </div>
      <div id="knowledgeParent" class="sidebar-parent">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('knowledgeParent');showKnowledgeView()">
          <span class="sidebar-parent-icon">📚</span>
          <span class="sidebar-parent-title">企业知识库</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div id="knowledgeList" class="sidebar-content">
            <div class="text-muted" style="padding:20px;text-align:center;font-size:12px">暂无知识库</div>
          </div>
        </div>
      </div>
      <div id="integrationParent" class="sidebar-parent">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('integrationParent');showIntegrationView()">
          <span class="sidebar-parent-icon">🔗</span>
          <span class="sidebar-parent-title">业务系统集成</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div id="integrationList" class="sidebar-content">
            <div class="text-muted" style="padding:20px;text-align:center;font-size:12px">暂无集成配置</div>
          </div>
        </div>
      </div>
      <div id="configParent" class="sidebar-parent">
        <div class="sidebar-parent-header" onclick="toggleParentMenu('configParent');showConfigView()">
          <span class="sidebar-parent-icon">⚙️</span>
          <span class="sidebar-parent-title">配置中心</span>
          <span class="sidebar-parent-arrow">▶</span>
        </div>
        <div class="sidebar-parent-content">
          <div class="sidebar-config-menu">
            <div class="sidebar-config-item" onclick="showSystemPromptConfig()">
              <span class="sidebar-config-icon">📝</span>
              <span class="sidebar-config-title">定时任务默认提示词</span>
            </div>
            <div class="sidebar-config-item" onclick="showAgentConfig()">
              <span class="sidebar-config-icon">🤖</span>
              <span class="sidebar-config-title">Agent 配置</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
  <main class="main-content">
    <header class="main-header">
      <button class="mobile-menu-btn" onclick="toggleSidebar()">☰</button>
      <div class="main-header-breadcrumb">
        <span id="currentProject" class="main-header-project">Select project</span>
        <span class="main-header-divider" id="breadcrumbDivider1">/</span>
        <span id="currentSession" class="main-header-session">Select session</span>
        <span class="main-header-divider" id="breadcrumbDivider2">/</span>
        <span id="currentAgent" class="main-header-agent">Agent</span>
        <span id="sessionMBTIBadge" class="session-mbti-badge hidden"></span>
      </div>
      <div class="main-header-actions" id="headerActions"></div>
    </header>
    <div id="welcomeView" class="welcome-view">
      <div class="welcome-content">
        <div class="welcome-logo">🐙</div>
        <h1 class="welcome-title">八爪鱼智脑</h1>
        <p class="welcome-subtitle">Select a project to get started</p>
      </div>
    </div>
    <div id="chatArea" class="chat-area hidden"></div>
    <div id="inputArea" class="input-area hidden">
      <div class="input-container">
        <textarea id="inputField" class="input-textarea" placeholder="Type your message..." rows="1"></textarea>
        <div class="input-footer">
          <span class="input-hint">Enter to send · Shift+Enter for new line</span>
          <button id="sendBtn" class="input-send" onclick="sendMessage()" disabled>Send →</button>
        </div>
      </div>
    </div>
  </main>
</div>`;
}