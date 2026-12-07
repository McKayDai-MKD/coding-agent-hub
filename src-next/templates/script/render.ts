/**
 * 渲染函数 - 项目、Session、智能体、消息
 */

export function getRenderCode(): string {
  return `// Load Initial Data
async function loadData(){
  try{
    const projects=await fetch('/api/projects').then(r=>r.json());
    projectsData=projects;
    renderProjects(projects);
    // 加载定时任务
    loadScheduledTasks();
  }catch(err){
    console.error('Failed to load data:',err);
  }
}

// Load Scheduled Tasks
async function loadScheduledTasks(){
  try{
    const tasks=await fetch('/api/scheduled-tasks').then(r=>r.json());
    renderScheduledTasks(tasks);
  }catch(err){
    console.error('Failed to load scheduled tasks:',err);
  }
}

// Load Agents (for modal)
async function loadAgents(){
  try{
    const agents=await fetch('/api/agents').then(r=>r.json());
    renderAgentSelectList(agents);
    return agents;
  }catch(err){
    console.error('Failed to load agents:',err);
    return [];
  }
}

// Render Projects with Session containers
function renderProjects(projects){
  projectsData=projects;
  projectList.innerHTML=projects.map(p=>\`
    <div class="project-item" id="project-item-\${p.id}">
      <div class="project-card" id="project-\${p.id}">
        <div class="project-card-content" onclick="selectProject('\${p.id}')">
          <div class="project-card-name">\${escapeHtml(p.name)}</div>
          <div class="project-card-meta">\${p.session_count||0} sessions · Updated \${formatTime(p.updated_at)}</div>
        </div>
        <div class="card-actions">
          <button class="card-action-btn" onclick="event.stopPropagation();showProjectFilePanel('\${p.id}')" title="Files">📁</button>
          <button class="card-action-btn" onclick="event.stopPropagation();renameProject('\${p.id}')" title="Rename">✎</button>
          <button class="card-action-btn card-action-delete" onclick="event.stopPropagation();deleteProject('\${p.id}')" title="Delete">✕</button>
        </div>
      </div>
      <div class="session-list" id="session-list-\${p.id}">
        <div class="session-list-header">
          <span>Sessions</span>
          <button class="session-add-btn" onclick="showNewSessionModal('\${p.id}')">+ 新建</button>
        </div>
        <div class="session-list-content" id="sessions-\${p.id}"></div>
      </div>
    </div>
  \`).join('');
}

// Render Sessions under selected project
function renderSessions(sessions,projectId){
  const container=document.getElementById('sessions-'+projectId);
  if(!container)return;

  if(sessions.length===0){
    container.innerHTML='<div class="empty-hint">暂无 Session，点击新建</div>';
    return;
  }

  container.innerHTML=sessions.map(s=>\`
    <div class="session-card" id="session-\${s.id}">
      <div class="session-card-content" onclick="selectSession('\${s.id}')">
        <div class="session-card-header">
          <span class="session-card-title">\${escapeHtml(s.title||'Untitled')}</span>
          <div class="session-card-status">
            \${s.git_status?getGitStatusIcon(s.git_status):''}
            <div class="status-dot status-\${s.status==='active'?'active':s.status==='completed'?'online':'offline'}"></div>
          </div>
        </div>
        <div class="session-card-agent">🤖 \${s.agent_id}\${s.mbti_type?\`<span class="session-card-mbti">\${s.mbti_type}</span>\`:''}</div>
        \${s.workspace?\`<div class="session-card-workspace" title="\${escapeHtml(s.workspace)}">📁 \${truncatePath(s.workspace, 25)}</div>\`:''}
        \${s.git_branch?\`<div class="session-card-git">🌿 \${s.git_branch}</div>\`:''}
      </div>
      <div class="card-actions">
        <button class="card-action-btn" onclick="event.stopPropagation();showFilePanel('\${s.id}')" title="Files">📁</button>
        <button class="card-action-btn" onclick="event.stopPropagation();showGitPanel('\${s.id}')" title="Git">📦</button>
        <button class="card-action-btn" onclick="event.stopPropagation();renameSession('\${s.id}')" title="Rename">✎</button>
        <button class="card-action-btn card-action-delete" onclick="event.stopPropagation();deleteSession('\${s.id}')" title="Delete">✕</button>
      </div>
    </div>
  \`).join('');
}

// Render Scheduled Tasks
function renderScheduledTasks(tasks){
  const container=document.getElementById('scheduledTaskList');
  if(!container)return;

  if(!tasks || tasks.length===0){
    container.innerHTML='<div class="empty-hint">暂无定时任务</div>';
    return;
  }

  container.innerHTML=tasks.map(t=>\`
    <div class="schedule-card" id="schedule-\${t.id}">
      <div class="schedule-card-content" onclick="selectScheduledTask('\${t.id}')">
        <div class="schedule-card-title">\${escapeHtml(t.title||'Untitled')}</div>
        <div class="schedule-card-cron">⏰ \${getScheduleDescription(t.schedule)}</div>
        <div class="schedule-card-status">
          <span class="schedule-status-badge schedule-status-\${t.status}">\${t.status}</span>
        </div>
      </div>
      <div class="card-actions">
        <button class="card-action-btn" onclick="event.stopPropagation();editScheduledTask('\${t.id}')" title="Edit">✎</button>
        <button class="card-action-btn" onclick="event.stopPropagation();selectScheduledTask('\${t.id}')" title="View">👁</button>
        <button class="card-action-btn card-action-delete" onclick="event.stopPropagation();deleteScheduledTaskById('\${t.id}')" title="Delete">✕</button>
      </div>
    </div>
  \`).join('');
}

// Git Status Icon Helper
function getGitStatusIcon(status){
  const icons={
    'clean':'<span class="git-icon git-icon-clean" title="Clean">✓</span>',
    'dirty':'<span class="git-icon git-icon-dirty" title="Has changes">●</span>',
    'conflict':'<span class="git-icon git-icon-conflict" title="Conflicts">⚠</span>',
    'no_repo':'<span class="git-icon git-icon-no-repo" title="No repository">○</span>'
  };
  return icons[status]||'';
}

// Truncate Path Helper
function truncatePath(path,maxLen){
  if(path.length<=maxLen)return path;
  const parts=path.split('/');
  if(parts.length<=2)return '...'+path.slice(-(maxLen-3));
  return '.../'+parts.slice(-2).join('/');
}

// Render Agent Select List (for modal)
function renderAgentSelectList(agents){
  agentSelectList.innerHTML=agents.map(a=>\`
    <div class="agent-select-item" id="agent-select-\${a.id}" onclick="selectAgentForSession('\${a.id}')">
      <div class="agent-select-info">
        <span class="agent-select-name">\${escapeHtml(a.name)}</span>
        <span class="agent-select-desc">\${a.type}</span>
      </div>
      <div class="status-dot \${a.status==='online'?'status-online':'status-offline'}"></div>
    </div>
  \`).join('');
}

// Add Message to Chat
function addMessage(role,content){
  const div=document.createElement('div');
  div.className='chat-message '+(role==='user'?'chat-message-user':role==='error'?'chat-message-error':'chat-message-agent');
  div.innerHTML='<div class="chat-message-content">'+escapeHtml(content)+'</div>';
  chatArea.appendChild(div);
  chatArea.scrollTop=chatArea.scrollHeight;
}

// Create Agent Message Element
function createMessageElement(){
  const div=document.createElement('div');
  div.className='chat-message chat-message-agent';
  div.innerHTML=\`
    <div class="thinking-block">
      <div class="thinking-header" onclick="toggleThinking(this)">
        <span class="thinking-indicator">💭 Thinking</span>
        <span class="thinking-toggle">▼</span>
      </div>
      <div class="thinking-content">
        <div class="thinking-text"></div>
      </div>
    </div>
    <div class="chat-message-content"></div>
  \`;
  return div;
}

// Toggle Thinking Block
function toggleThinking(header){
  const content=header.nextElementSibling;
  const toggle=header.querySelector('.thinking-toggle');
  content.classList.toggle('expanded');
  toggle.textContent=content.classList.contains('expanded')?'▼':'▶';
}`;
}