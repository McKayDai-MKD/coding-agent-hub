/**
 * 定时任务弹窗操作
 */

export function getScheduleModalCode(): string {
  return `// Schedule State
let currentScheduleType='once';
let selectedWeekdays=[];

// Show New Scheduled Task Modal
async function showNewScheduledTaskModal(){
  const modal=document.getElementById('newScheduledTaskModal');
  if(!modal)return;
  modal.classList.remove('hidden');

  // 重置编辑状态
  editingScheduledTaskId=null;
  document.querySelector('#newScheduledTaskModal .modal-header h3').textContent='⏰ 新建定时任务';
  document.querySelector('#newScheduledTaskModal .btn-primary').textContent='创建任务';

  try{
    const projects=await fetch('/api/projects').then(r=>r.json());
    const select=document.getElementById('scheduledTaskProject');
    select.innerHTML='<option value="">选择项目...</option>'+projects.map(p=>'<option value="'+p.id+'" data-workspace="'+escapeHtml(p.workspace)+'">'+escapeHtml(p.name)+' ('+escapeHtml(p.workspace)+')</option>').join('');
    select.onchange=function(){
      const opt=select.options[select.selectedIndex];
      const ws=opt.dataset.workspace;
      document.getElementById('selectedProjectWorkspace').textContent=ws||'';
      document.getElementById('workspaceInfo').classList.toggle('hidden',!ws);
    };
  }catch(e){console.error('Failed to load projects',e)}

  try{
    const agents=await fetch('/api/agents').then(r=>r.json());
    renderScheduledAgentList(agents);
  }catch(e){console.error('Failed to load agents',e)}

  const today=new Date().toISOString().split('T')[0];
  document.getElementById('scheduleOnceDate').value=today;
}

function hideNewScheduledTaskModal(){
  document.getElementById('newScheduledTaskModal')?.classList.add('hidden');
  resetScheduleForm();
}

function resetScheduleForm(){
  document.getElementById('scheduledTaskTitle').value='';
  document.getElementById('scheduledTaskPrompt').value='';
  document.getElementById('scheduledTaskProject').value='';
  selectedWeekdays=[];
  document.querySelectorAll('.weekday-btn').forEach(b=>b.classList.remove('selected'));
  selectScheduleType('once');
  editingScheduledTaskId=null;
}

function selectScheduleType(type){
  currentScheduleType=type;
  document.querySelectorAll('.schedule-tab').forEach(t=>t.classList.remove('active'));
  document.querySelector('.schedule-tab[data-type="'+type+'"]')?.classList.add('active');
  document.querySelectorAll('.schedule-config').forEach(c=>c.classList.add('hidden'));
  const configMap={'once':'scheduleOnce','interval':'scheduleInterval','daily':'scheduleDaily','weekly':'scheduleWeekly','monthly':'scheduleMonthly'};
  document.getElementById(configMap[type])?.classList.remove('hidden');
}

function toggleWeekday(btn){
  const day=parseInt(btn.dataset.day);
  btn.classList.toggle('selected');
  if(selectedWeekdays.includes(day)){
    selectedWeekdays=selectedWeekdays.filter(d=>d!==day);
  }else{selectedWeekdays.push(day)}
}

function toggleScheduleEnd(){
  const checked=document.getElementById('scheduleEndEnabled').checked;
  document.getElementById('scheduleEndDate').classList.toggle('hidden',!checked);
}

function toggleScheduleMax(){
  const checked=document.getElementById('scheduleMaxEnabled').checked;
  document.getElementById('scheduleMaxExecutions').classList.toggle('hidden',!checked);
}`;
}