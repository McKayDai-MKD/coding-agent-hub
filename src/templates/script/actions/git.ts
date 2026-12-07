/**
 * Git操作函数
 */

export function getGitActions(): string {
  return `// Show Git Panel
async function showGitPanel(sessionId){
  const session=sessionsData.find(s=>s.id===sessionId);
  if(!session)return;

  gitStatusPanel.classList.remove('hidden');
  document.getElementById('gitBranch').textContent=session.git_branch||'N/A';

  const statusBadge=document.getElementById('gitStatusBadge');
  statusBadge.textContent=session.git_status||'no_repo';
  statusBadge.className='git-status-badge git-status-'+(session.git_status||'no-repo');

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

    if(currentSession){
      currentSession.git_status=data.status;
      currentSession.git_branch=data.branch;
      renderSessions(sessionsData,currentProject.id);
    }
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
}`;
}