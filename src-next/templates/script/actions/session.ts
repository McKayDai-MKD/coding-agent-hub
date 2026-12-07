/**
 * Session操作函数
 */

export function getSessionActions(): string {
  return `// Create New Session
async function createNewSession(){
  if(!currentProject||!selectedAgentId){
    showNotification('Please select an agent','warning');
    return;
  }
  const title=document.getElementById('newSessionTitle').value.trim();
  if(!title){
    showNotification('Session title is required','warning');
    return;
  }
  const customWorkspace=document.getElementById('newSessionWorkspace').value.trim();
  const projectWorkspace=currentProject.workspace||'/workspaces/'+currentProject.name;

  // Build final workspace path
  let workspace;
  if(customWorkspace){
    if(customWorkspace.startsWith('/')){
      workspace=customWorkspace;
    }else{
      workspace=projectWorkspace.replace(/\\/$/,'')+'/'+customWorkspace;
    }
    const normalizedProjectWs=projectWorkspace.replace(/\\/$/,'');
    const normalizedWs=workspace.replace(/\\/$/,'');
    const isWithin=normalizedWs===normalizedProjectWs||normalizedWs.startsWith(normalizedProjectWs+'/');
    if(!isWithin){
      showNotification('Workspace must be within project workspace','error');
      return;
    }
  }else{
    workspace=projectWorkspace;
  }

  const mbtiType=document.getElementById('selectedMBTI')?.value||'INTP';
  try{
    const session=await fetch('/api/sessions',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        agentId:selectedAgentId,
        projectId:currentProject.id,
        workspace:workspace,
        title:title||null,
        mbtiType:mbtiType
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

// Show New Session Modal with projectId
async function showNewSessionModal(projectId){
  // Set current project if not set
  if(!currentProject && projectId){
    currentProject=projectsData.find(p=>p.id===projectId);
  }

  await loadAgents();
  document.getElementById('newSessionTitle').value='';
  document.getElementById('newSessionWorkspace').value='';
  if(currentProject){
    const ws=currentProject.workspace||'/workspaces/'+currentProject.name;
    document.getElementById('workspaceHint').textContent='Project: '+ws;
  }else{
    document.getElementById('workspaceHint').textContent='';
  }
  updateWorkspacePreview();
  selectedAgentId=null;
  document.querySelectorAll('.agent-select-item').forEach(c=>c.classList.remove('selected'));
  document.getElementById('selectedMBTI').value='INTP';
  document.getElementById('selectedMBTIEmoji').textContent='🧠';
  document.getElementById('selectedMBTIType').textContent='INTP';
  document.getElementById('selectedMBTIName').textContent='逻辑学家';
  newSessionModal.classList.remove('hidden');
}

function hideNewSessionModal(){newSessionModal.classList.add('hidden')}

// Update Workspace Preview
function updateWorkspacePreview(){
  const previewEl=document.getElementById('workspacePreview');
  const inputEl=document.getElementById('newSessionWorkspace');
  if(!previewEl||!currentProject)return;

  const customWorkspace=(inputEl?.value||'').trim();
  const projectWorkspace=currentProject.workspace||'/workspaces/'+currentProject.name;

  let finalPath;
  if(customWorkspace){
    if(customWorkspace.startsWith('/')){
      finalPath=customWorkspace;
    }else{
      finalPath=projectWorkspace.replace(/\\/$/,'')+'/'+customWorkspace;
    }
  }else{
    finalPath=projectWorkspace;
  }

  const normalizedProjectWs=projectWorkspace.replace(/\\/$/,'');
  const normalizedFinalPath=finalPath.replace(/\\/$/,'');
  const isValid=normalizedFinalPath===normalizedProjectWs||normalizedFinalPath.startsWith(normalizedProjectWs+'/');
  previewEl.innerHTML='Target: <span style="'+(isValid?'color:var(--mint-green)':'color:var(--soft-red)')+'">'+finalPath+'</span>'+(isValid?'':' ⚠️ Out of project workspace');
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
  }catch(err){
    console.error('Failed to delete session:',err);
    showNotification('Failed to delete session','error');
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
}`;
}