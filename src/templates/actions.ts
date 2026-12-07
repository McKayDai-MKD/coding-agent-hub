/**
 * 操作函数 - 创建、发送、UI 更新
 */

export function getActionCode(): string {
  return `// Create New Session
async function createNewSession(){
  if(!currentProject||!selectedAgentId){
    showNotification('Please select an agent','warning');
    return;
  }
  const title=document.getElementById('newSessionTitle').value.trim();
  const customWorkspace=document.getElementById('newSessionWorkspace').value.trim();
  const defaultWs=currentProject.workspace||'/workspaces/'+currentProject.name;
  const workspace=customWorkspace||defaultWs;
  try{
    const session=await fetch('/api/sessions',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        agentId:selectedAgentId,
        projectId:currentProject.id,
        workspace:workspace,
        title:title||null
      })
    }).then(r=>r.json());
    sessionsData.unshift(session);
    renderSessions(sessionsData,currentProject.id);
    hideNewSessionModal();
    selectSession(session.id);
  }catch(err){
    console.error('Failed to create session:',err);
    showNotification('Failed to create session','error');
  }
}

// Show/Hide New Session Modal
async function showNewSessionModal(){
  await loadAgents();
  document.getElementById('newSessionTitle').value='';
  document.getElementById('newSessionWorkspace').value='';
  // Show default workspace hint
  if(currentProject){
    const defaultWs=currentProject.workspace||'/workspaces/'+currentProject.name;
    document.getElementById('workspaceHint').textContent='Default: '+defaultWs;
  }else{
    document.getElementById('workspaceHint').textContent='';
  }
  selectedAgentId=null;
  document.querySelectorAll('.agent-select-item').forEach(c=>c.classList.remove('selected'));
  newSessionModal.classList.remove('hidden');
}
function hideNewSessionModal(){newSessionModal.classList.add('hidden')}

// Show New Project Modal
function showNewProjectModal(){
  const name=prompt('Project name:');
  if(name&&name.trim())createProject(name.trim());
}

// Create Project
async function createProject(name){
  try{
    const project=await fetch('/api/projects',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:name,workspace:'/workspaces/'+name})
    }).then(r=>r.json());
    projectsData.unshift(project);
    renderProjects(projectsData);
    selectProject(project.id);
  }catch(err){console.error('Failed to create project:',err)}
}

// Delete Project
async function deleteProject(projectId){
  if(!confirm('Delete this project and all its sessions?'))return;
  try{
    const res=await fetch('/api/projects/'+projectId,{method:'DELETE'});
    if(!res.ok)throw new Error('Delete failed');
    await loadData();
    if(currentProject&&currentProject.id===projectId){
      currentProject=null;
      currentSession=null;
      showProjectsList();
      updateUIState();
      currentProjectEl.textContent='Select project';
      currentSessionEl.textContent='Select session';
      currentAgentEl.textContent='';
    }
    showNotification('Project deleted','success');
  }catch(err){
    console.error('Failed to delete project:',err);
    showNotification('Failed to delete project','error');
  }
}

// Delete Session
async function deleteSession(sessionId){
  if(!confirm('Delete this session?'))return;
  try{
    const res=await fetch('/api/sessions/'+sessionId,{method:'DELETE'});
    if(!res.ok)throw new Error('Delete failed');
    if(currentProject){
      const sessions=await fetch('/api/projects/'+currentProject.id+'/sessions').then(r=>r.json());
      sessionsData=sessions;
      renderSessions(sessions,currentProject.id);
    }
    if(currentSession&&currentSession.id===sessionId){
      currentSession=null;
      currentAgent=null;
      chatArea.innerHTML='';
      updateUIState();
      currentSessionEl.textContent='Select session';
      currentAgentEl.textContent='';
    }
    showNotification('Session deleted','success');
  }catch(err){
    console.error('Failed to delete session:',err);
    showNotification('Failed to delete session','error');
  }
}

// Rename Project
async function renameProject(projectId){
  const project=projectsData.find(p=>p.id===projectId);
  if(!project)return;
  const newName=prompt('Enter new project name:',project.name);
  if(!newName||!newName.trim()||newName.trim()===project.name)return;
  try{
    await fetch('/api/projects/'+projectId,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:newName.trim()})
    });
    await loadData();
    if(currentProject&&currentProject.id===projectId){
      currentProject.name=newName.trim();
      currentProjectEl.textContent=newName.trim();
    }
    showNotification('Project renamed','success');
  }catch(err){
    console.error('Failed to rename project:',err);
    showNotification('Failed to rename project','error');
  }
}

// Rename Session
async function renameSession(sessionId){
  const session=sessionsData.find(s=>s.id===sessionId);
  if(!session)return;
  const newTitle=prompt('Enter new session title:',session.title||'');
  if(newTitle===null)return;
  try{
    await fetch('/api/sessions/'+sessionId,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({title:newTitle.trim()||null})
    });
    if(currentProject){
      const sessions=await fetch('/api/projects/'+currentProject.id+'/sessions').then(r=>r.json());
      sessionsData=sessions;
      renderSessions(sessions,currentProject.id);
    }
    if(currentSession&&currentSession.id===sessionId){
      currentSession.title=newTitle.trim()||null;
      currentSessionEl.textContent=newTitle.trim()||'Untitled';
    }
    showNotification('Session renamed','success');
  }catch(err){
    console.error('Failed to rename session:',err);
    showNotification('Failed to rename session','error');
  }
}

// Send Message
function sendMessage(){
  const message=inputField.value.trim();
  if(!message||!currentSession)return;
  addMessage('user',message);
  inputField.value='';
  inputField.style.height='auto';
  updateSendButton();
  ws.send(JSON.stringify({type:'execute',sessionId:currentSession.id,prompt:message}));
}

// Handle Stream
function handleStream(content,isThinking){
  if(!thinkingEl){
    thinkingEl=createMessageElement();
    chatArea.appendChild(thinkingEl);
  }
  if(isThinking){
    if(!thinkingTextEl){
      const block=thinkingEl.querySelector('.thinking-content');
      thinkingTextEl=block.querySelector('.thinking-text');
      block.classList.add('expanded');
    }
    thinkingTextEl.textContent+=content;
  }else{
    if(!contentEl)contentEl=thinkingEl.querySelector('.chat-message-content');
    contentEl.textContent+=content;
  }
  chatArea.scrollTop=chatArea.scrollHeight;
}

// Finalize Message
function finalizeMessage(){thinkingEl=null;contentEl=null;thinkingTextEl=null}

// Update UI State
function updateUIState(){
  const hasSession=!!currentSession;
  welcomeView.classList.toggle('hidden',hasSession);
  chatArea.classList.toggle('hidden',!hasSession);
  inputArea.classList.toggle('hidden',!hasSession);
  breadcrumbDivider1.classList.toggle('hidden',!currentProject);
  breadcrumbDivider2.classList.toggle('hidden',!hasSession);
  updateSendButton();
}

// Update Send Button
function updateSendButton(){sendBtn.disabled=!currentSession||!inputField.value.trim()}

// Toggle Sidebar (Mobile)
function toggleSidebar(){sidebar.classList.toggle('open');overlay.classList.toggle('open')}
function closeSidebar(){sidebar.classList.remove('open');overlay.classList.remove('open')}

// Event Listeners
inputField.addEventListener('input',()=>{
  updateSendButton();
  inputField.style.height='auto';
  inputField.style.height=Math.min(inputField.scrollHeight,120)+'px';
});
inputField.addEventListener('keydown',(e)=>{
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()}
});

// ============================================
// Git Functions
// ============================================

// Show Git Panel
async function showGitPanel(sessionId){
  const session=sessionsData.find(s=>s.id===sessionId);
  if(!session)return;

  gitStatusPanel.classList.remove('hidden');
  document.getElementById('gitBranch').textContent=session.git_branch||'N/A';

  // Update status badge
  const statusBadge=document.getElementById('gitStatusBadge');
  statusBadge.textContent=session.git_status||'no_repo';
  statusBadge.className='git-status-badge git-status-'+(session.git_status||'no-repo');

  // Load commits
  await loadGitCommits(sessionId);
}

// Hide Git Panel
function hideGitPanel(){
  gitStatusPanel.classList.add('hidden');
}

// Load Git Commits
async function loadGitCommits(sessionId){
  try{
    const data=await fetch('/api/sessions/'+sessionId+'/git/commits').then(r=>r.json());
    const commitList=document.getElementById('gitCommitList');
    if(data.commits&&data.commits.length>0){
      commitList.innerHTML=data.commits.slice(0,5).map(c=>\`
        <div class="git-commit-item">
          <div class="git-commit-hash">\${c.commit_hash?c.commit_hash.substring(0,7):'-'}</div>
          <div class="git-commit-msg">\${escapeHtml(c.commit_message||'No message')}</div>
          <div class="git-commit-time">\${formatTime(c.created_at)}</div>
        </div>
      \`).join('');
      document.getElementById('gitLastCommit').textContent=data.commits[0].commit_hash?data.commits[0].commit_hash.substring(0,7):'-';
    }else{
      commitList.innerHTML='<div class="text-muted">No commits yet</div>';
      document.getElementById('gitLastCommit').textContent='N/A';
    }
  }catch(err){
    console.error('Failed to load commits:',err);
  }
}

// Refresh Git Status
async function refreshGitStatus(){
  if(!currentSession)return;
  try{
    const data=await fetch('/api/sessions/'+currentSession.id+'/git/status').then(r=>r.json());
    document.getElementById('gitBranch').textContent=data.branch||'N/A';

    const statusBadge=document.getElementById('gitStatusBadge');
    statusBadge.textContent=data.status||'no_repo';
    statusBadge.className='git-status-badge git-status-'+(data.status||'no-repo');

    // Update session data
    if(currentSession){
      currentSession.git_status=data.status;
      currentSession.git_branch=data.branch;
      renderSessions(sessionsData,currentProject.id);
    }

    showNotification('Git status refreshed','success');
  }catch(err){
    console.error('Failed to refresh git status:',err);
    showNotification('Failed to refresh git status','error');
  }
}

// Manual Commit
async function manualCommit(){
  if(!currentSession)return;
  const message=prompt('Commit message:','Manual commit');
  if(!message)return;
  try{
    const data=await fetch('/api/sessions/'+currentSession.id+'/git/commit',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({message})
    }).then(r=>r.json());

    if(data.success){
      showNotification('Committed: '+(data.commitHash||'No changes'),'success');
      await loadGitCommits(currentSession.id);
      await refreshGitStatus();
    }else{
      showNotification(data.message||'Commit failed','warning');
    }
  }catch(err){
    console.error('Failed to commit:',err);
    showNotification('Failed to commit','error');
  }
}

// ============================================
// Permission Functions
// ============================================

let currentPermissionRequest=null;
const permissionModal=document.getElementById('permissionModal');

// Show Permission Modal
function showPermissionModal(permissionId,toolName,toolInput,sessionId){
  currentPermissionRequest={permissionId,toolName,toolInput,sessionId};

  document.getElementById('permissionToolName').textContent=toolName;
  document.getElementById('permissionDetails').textContent=JSON.stringify(toolInput,null,2);

  permissionModal.classList.remove('hidden');
}

// Hide Permission Modal
function hidePermissionModal(){
  permissionModal.classList.add('hidden');
  currentPermissionRequest=null;
}

// Approve Permission
async function approvePermission(){
  if(!currentPermissionRequest)return;

  const{permissionId,sessionId}=currentPermissionRequest;

  try{
    await fetch('/api/permission/response',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        permissionId,
        sessionId,
        approved:true
      })
    });

    hidePermissionModal();
    showNotification('Permission approved','success');
  }catch(err){
    console.error('Failed to approve permission:',err);
    showNotification('Failed to send approval','error');
  }
}

// Deny Permission
async function denyPermission(){
  if(!currentPermissionRequest)return;

  const{permissionId,sessionId}=currentPermissionRequest;

  try{
    await fetch('/api/permission/response',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        permissionId,
        sessionId,
        approved:false
      })
    });

    hidePermissionModal();
    showNotification('Permission denied','warning');
  }catch(err){
    console.error('Failed to deny permission:',err);
    showNotification('Failed to send denial','error');
  }
}`;
}