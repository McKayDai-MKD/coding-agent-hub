/**
 * 选择和导航函数 - 项目、Session、Agent 选择
 */

export function getSelectCode(): string {
  return `// Select Project - Expand to show sessions
async function selectProject(projectId){
  const project=projectsData.find(p=>p.id===projectId);
  if(!project)return;

  // Collapse all other projects' session lists
  document.querySelectorAll('.project-item').forEach(item=>{
    const itemId=item.id.replace('project-item-','');
    if(itemId!==projectId){
      item.classList.remove('expanded');
    }
  });

  // Toggle current project's session list
  const projectItem=document.getElementById('project-item-'+projectId);
  const isExpanded=projectItem?.classList.contains('expanded');

  // Update active state
  document.querySelectorAll('.project-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('project-'+projectId)?.classList.add('active');

  currentProject=project;
  currentSession=null;
  currentAgent=null;

  currentProjectEl.textContent=project.name;
  currentSessionEl.textContent='Select session';
  currentAgentEl.textContent='';

  try{
    const sessions=await fetch('/api/projects/'+projectId+'/sessions').then(r=>r.json());
    sessionsData=sessions;
    renderSessions(sessions,projectId);

    // Expand to show sessions
    projectItem?.classList.add('expanded');
  }catch(err){
    console.error('Failed to load sessions:',err);
    sessionsData=[];
  }

  updateUIState();
  closeSidebar();
}

// Select Session
async function selectSession(sessionId){
  const session=sessionsData.find(s=>s.id===sessionId);
  if(!session)return;

  document.querySelectorAll('.session-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('session-'+sessionId)?.classList.add('active');

  currentSession=session;
  currentAgent={id:session.agent_id,name:session.agent_id};

  currentSessionEl.textContent=session.title||'Untitled';
  currentAgentEl.textContent='Agent: '+session.agent_id;

  try{
    const messages=await fetch('/api/sessions/'+sessionId+'/messages').then(r=>r.json());
    renderMessages(messages);
  }catch(err){
    console.error('Failed to load messages:',err);
  }

  updateUIState();
  closeSidebar();
}

// Render Messages
function renderMessages(messages){
  chatArea.innerHTML='';
  messages.forEach(m=>{
    if(m.role==='user'){
      addMessage('user',m.content);
    }else if(m.role==='agent'){
      // Parse thinking tags using string methods
      const content=m.content||'';
      const startTag='<thinking>';
      const endTag='</thinking>';
      const startIndex=content.indexOf(startTag);
      const endIndex=content.indexOf(endTag);

      let thinkingContent='';
      let actualContent=content;

      if(startIndex!==-1 && endIndex!==-1 && endIndex>startIndex){
        thinkingContent=content.substring(startIndex+startTag.length,endIndex);
        actualContent=content.substring(0,startIndex)+content.substring(endIndex+endTag.length);
      }

      if(thinkingContent){
        // Create message with thinking block
        const div=createMessageElement();
        const thinkingTextEl=div.querySelector('.thinking-text');
        const contentEl=div.querySelector('.chat-message-content');
        thinkingTextEl.textContent=thinkingContent;
        contentEl.textContent=actualContent;
        chatArea.appendChild(div);
      }else{
        addMessage('agent',actualContent);
      }
    }
  });
  chatArea.scrollTop=chatArea.scrollHeight;
}

// Select Agent for New Session
function selectAgentForSession(agentId){
  document.querySelectorAll('.agent-select-item').forEach(c=>c.classList.remove('selected'));
  document.getElementById('agent-select-'+agentId)?.classList.add('selected');
  selectedAgentId=agentId;
}

// Select Scheduled Task
function selectScheduledTask(taskId){
  document.querySelectorAll('.schedule-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('schedule-'+taskId)?.classList.add('active');
  // TODO: Show task details
}`;
}