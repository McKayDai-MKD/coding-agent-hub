/**
 * 选择和导航函数 - 项目、Session、Agent 选择 (压缩版)
 */

export function getSelectCode(): string {
  return `// Select Project
async function selectProject(id){
  const p=projectsData.find(x=>x.id===id);if(!p)return;
  hideAllMainViews();
  document.querySelectorAll('.project-item').forEach(i=>{if(i.id!=='project-item-'+id)i.classList.remove('expanded')});
  document.querySelectorAll('.project-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('project-'+id)?.classList.add('active');
  currentProject=p;currentSession=null;currentAgent=null;
  currentProjectEl.textContent=p.name;currentSessionEl.textContent='Select session';currentAgentEl.textContent='';
  breadcrumbDivider1.classList.remove('hidden');breadcrumbDivider2.classList.add('hidden');
  welcomeView.classList.remove('hidden');
  try{sessionsData=await fetch('/api/projects/'+id+'/sessions').then(r=>r.json());renderSessions(sessionsData,id);document.getElementById('project-item-'+id)?.classList.add('expanded')}catch{sessionsData=[]}
  updateUIState();closeSidebar();
}

// Select Session
async function selectSession(id){
  const s=sessionsData.find(x=>x.id===id);if(!s)return;
  hideAllMainViews();
  document.querySelectorAll('.session-card').forEach(c=>c.classList.remove('active'));document.getElementById('session-'+id)?.classList.add('active');
  currentSession=s;currentAgent={id:s.agent_id,name:s.agent_id};
  currentSessionEl.textContent=s.title||'Untitled';currentAgentEl.textContent='Agent: '+s.agent_id;
  breadcrumbDivider1.classList.remove('hidden');breadcrumbDivider2.classList.remove('hidden');
  chatArea.classList.remove('hidden');inputArea.classList.remove('hidden');
  try{renderMessages(await fetch('/api/sessions/'+id+'/messages').then(r=>r.json()))}catch{}
  updateUIState();closeSidebar();
}

// Render Messages
function renderMessages(msgs){
  chatArea.innerHTML='';msgs.forEach(m=>{
    if(m.role==='user')addMessage('user',m.content);
    else if(m.role==='agent'){
      const c=m.content||'',start=c.indexOf('<thinking>'),end=c.indexOf('</thinking>');
      if(start!==-1&&end!==-1&&end>start){
        const div=createMessageElement();
        div.querySelector('.thinking-text').textContent=c.substring(start+10,end);
        div.querySelector('.chat-message-content').textContent=c.substring(0,start)+c.substring(end+11);
        chatArea.appendChild(div);
      }else addMessage('agent',c);
    }
  });chatArea.scrollTop=chatArea.scrollHeight;
}

function selectAgentForSession(id){
  document.querySelectorAll('.agent-select-item').forEach(c=>c.classList.remove('selected'));
  document.getElementById('agent-select-'+id)?.classList.add('selected');selectedAgentId=id;
}

async function selectScheduledTask(id){
  document.querySelectorAll('.schedule-card').forEach(c=>c.classList.remove('active'));
  document.getElementById('schedule-'+id)?.classList.add('active');currentScheduleTaskId=id;
  try{showScheduleDetailView(await fetch('/api/scheduled-tasks/'+id).then(r=>r.json()))}catch{}
}

function showScheduleDetailView(t){
  hideAllMainViews();
  currentProjectEl.textContent='定时任务';currentSessionEl.textContent=t.title||'Untitled';currentAgentEl.textContent='';
  breadcrumbDivider1.classList.remove('hidden');breadcrumbDivider2.classList.add('hidden');
  let v=document.getElementById('scheduleDetailView');
  if(!v){v=document.createElement('div');v.id='scheduleDetailView';v.className='schedule-detail-view';document.querySelector('.main-content').appendChild(v)}
  const h=t.executionHistory||[],histHtml=h.length?['<table class="schedule-history-table"><thead><tr><th>执行时间</th><th>状态</th><th>耗时</th><th>结果</th><th>操作</th></tr></thead><tbody>',
    h.map((x,i)=>'<tr><td>'+formatDateTime(x.executedAt)+'</td><td><span class="schedule-history-status '+x.status+'">'+(x.status==='success'?'成功':x.status==='failed'?'失败':x.status==='pending'?'执行中':'超时')+'</span></td><td>'+(x.duration||0)+'ms</td><td class="schedule-result-cell">'+
    (x.result?'<div class="schedule-result-preview" id="result-preview-'+i+'">'+escapeHtml(x.result.substring(0,100))+(x.result.length>100?'...':'')+'</div>'+(x.result.length>100?'<button class="schedule-result-toggle" data-index="'+i+'" data-full="'+escapeHtml(x.result).replace(/"/g,'&quot;')+'">查看完整</button>':''):'-')+
    '</td><td><button class="btn btn-ghost btn-xs" onclick="deleteScheduleHistoryItem(\\''+t.id+'\\',\\''+x.id+'\\')">✕</button></td></tr>').join(''),' </tbody></table>'].join(''):'<div class="schedule-history-empty">暂无执行记录</div>';
  v.innerHTML='<div class="schedule-detail-header"><div class="schedule-detail-title-row"><div class="schedule-detail-title">'+escapeHtml(t.title||'未命名任务')+'</div><div class="schedule-detail-subtitle"><span>⏰ '+getScheduleDescription(t.schedule)+'</span><span class="schedule-status-badge schedule-status-'+t.status+'">'+t.status+'</span></div></div><div class="schedule-detail-actions"><button class="btn btn-ghost btn-sm" onclick="editScheduledTask(\\''+t.id+'\\')">✎ 编辑</button><button class="btn btn-success btn-sm" onclick="runScheduledTaskNow(\\''+t.id+'\\')">▶ 立即执行</button><button class="btn btn-danger btn-sm" onclick="deleteScheduledTaskById(\\''+t.id+'\\')">✕ 删除</button></div></div><div class="schedule-detail-content"><div class="schedule-detail-section"><div class="schedule-detail-section-title">基本信息</div><div class="schedule-detail-row"><span class="schedule-detail-label">任务ID</span><span class="schedule-detail-value">'+t.id+'</span></div><div class="schedule-detail-row"><span class="schedule-detail-label">执行计划</span><span class="schedule-detail-value">'+getScheduleDescription(t.schedule)+'</span></div><div class="schedule-detail-row"><span class="schedule-detail-label">下次执行</span><span class="schedule-detail-value">'+(t.nextExecution?formatDateTime(t.nextExecution):'未设置')+'</span></div><div class="schedule-detail-row"><span class="schedule-detail-label">智能体</span><span class="schedule-detail-value">'+(t.agentId||'-')+'</span></div><div class="schedule-detail-row"><span class="schedule-detail-label">工作空间</span><span class="schedule-detail-value">'+(t.workspace||'-')+(t.workspace?'<button class="btn btn-ghost btn-xs" onclick="showScheduleWorkspace(\\''+t.id+'\\')">📂 浏览</button>':'')+'</span></div></div><div class="schedule-detail-section"><div class="schedule-detail-section-title">执行统计</div><div class="schedule-detail-stats"><div class="schedule-stat-card"><div class="schedule-stat-value">'+(t.executionCount||0)+'</div><div class="schedule-stat-label">总执行次数</div></div><div class="schedule-stat-card"><div class="schedule-stat-value">'+h.filter(x=>x.status==='success').length+'</div><div class="schedule-stat-label">成功次数</div></div><div class="schedule-stat-card"><div class="schedule-stat-value">'+h.filter(x=>x.status==='failed').length+'</div><div class="schedule-stat-label">失败次数</div></div></div></div><div class="schedule-detail-section full-width"><div class="schedule-detail-section-title">系统提示词</div><div class="schedule-detail-prompt">'+escapeHtml(t.systemPrompt||'未设置')+'</div></div><div class="schedule-detail-section full-width"><div class="schedule-detail-section-title">执行指令</div><div class="schedule-detail-prompt">'+escapeHtml(t.prompt||'未设置')+'</div></div><div class="schedule-detail-section full-width"><div class="schedule-detail-section-title">执行历史'+(h.length?'<button class="btn btn-ghost btn-xs" onclick="clearScheduleHistory(\\''+t.id+'\\')" style="margin-left:auto">🗑 清空历史</button>':'')+'</div>'+histHtml+'</div></div>';
  v.classList.remove('hidden');closeSidebar();
}

document.addEventListener('click',function(e){
  if(e.target.classList.contains('schedule-result-toggle')){
    const b=e.target,p=document.getElementById('result-preview-'+b.dataset.index);
    if(p){p.innerHTML=b.dataset.full.replace(/\\n/g,'<br>');b.textContent=b.textContent==='查看完整'?'收起':'查看完整';if(b.textContent==='查看完整')p.innerHTML=b.dataset.full.substring(0,100)+'...'}
  }
});

function closeScheduleDetailView(){document.getElementById('scheduleDetailView')?.classList.add('hidden');currentScheduleTaskId=null;document.querySelectorAll('.schedule-card').forEach(c=>c.classList.remove('active'))}

async function runScheduledTaskNow(id){
  const b=event.target,o=b.textContent;b.textContent='⏳ 提交中...';b.disabled=true;
  try{const d=await fetch('/api/scheduled-tasks/'+id+'/run',{method:'POST'}).then(r=>r.json());d.success?(showNotification('⏳ 任务已开始执行','info'),selectScheduledTask(id)):showNotification('❌ 启动失败: '+(d.error||'未知错误'),'error')}catch(e){showNotification('❌ 启动失败: '+e.message,'error')}
  b.textContent=o;b.disabled=false;
}

function formatDateTime(s){if(!s)return'';const d=new Date(s),p=n=>n.toString().padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds())}

async function clearScheduleHistory(id){
  if(!confirm('确定要清空所有执行历史吗？'))return;
  try{const d=await fetch('/api/scheduled-tasks/'+id+'/history',{method:'DELETE'}).then(r=>r.json());d.success?(showNotification('执行历史已清空','success'),selectScheduledTask(id)):showNotification('清空失败: '+(d.error||'未知错误'),'error')}catch(e){showNotification('清空失败: '+e.message,'error')}
}

async function deleteScheduleHistoryItem(tid,hid){
  try{const d=await fetch('/api/scheduled-tasks/'+tid+'/history/'+hid,{method:'DELETE'}).then(r=>r.json());d.success?(showNotification('记录已删除','success'),selectScheduledTask(tid)):showNotification('删除失败: '+(d.error||'未知错误'),'error')}catch(e){showNotification('删除失败: '+e.message,'error')}
}`;
}