/**
 * 定时任务渲染函数
 */

export function getScheduleRenderCode(): string {
  return `// Render Agent List for Scheduled Task
function renderScheduledAgentList(agents){
  const list=document.getElementById('scheduledAgentSelect');
  if(!list)return;
  list.innerHTML=agents.map(a=>'<div class="agent-select-item" id="scheduled-agent-'+a.id+'" onclick="selectScheduledAgent(\\''+a.id+'\\')"><div class="agent-select-info"><span class="agent-select-name">'+escapeHtml(a.name)+'</span><span class="agent-select-desc">'+a.type+'</span></div><div class="status-dot '+(a.status==='online'?'status-online':'status-offline')+'"></div></div>').join('');
}

let selectedScheduledAgentId=null;
function selectScheduledAgent(agentId){
  selectedScheduledAgentId=agentId;
  document.querySelectorAll('#scheduledAgentSelect .agent-select-item').forEach(c=>c.classList.remove('selected'));
  document.getElementById('scheduled-agent-'+agentId)?.classList.add('selected');
}`;
}