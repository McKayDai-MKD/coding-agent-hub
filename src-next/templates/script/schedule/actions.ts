/**
 * 定时任务操作函数
 */

export function getScheduleActionsCode(): string {
  return `// Create Scheduled Task
async function createScheduledTask(){
  const title=document.getElementById('scheduledTaskTitle').value.trim();
  const prompt=document.getElementById('scheduledTaskPrompt').value.trim();
  const projectId=document.getElementById('scheduledTaskProject').value;

  if(!title || !prompt || !projectId){
    showNotification('请填写必填项','warning');
    return;
  }
  if(!selectedScheduledAgentId){
    showNotification('请选择智能体','warning');
    return;
  }

  const schedule=buildScheduleConfig();

  try{
    const response=await fetch('/api/scheduled-tasks',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({title,prompt,projectId,agentId:selectedScheduledAgentId,schedule})
    });

    if(response.ok){
      hideNewScheduledTaskModal();
      loadScheduledTasks();
      showNotification('定时任务创建成功','success');
    }else{
      let errMsg='创建失败';
      try{
        const err=await response.json();
        errMsg=err.error||errMsg;
      }catch(e){}
      showNotification(errMsg,'error');
    }
  }catch(e){
    showNotification('创建失败: '+(e.message||e),'error');
  }
}

// Edit Scheduled Task - Load data into modal
let editingScheduledTaskId=null;
async function editScheduledTask(taskId){
  try{
    const task=await fetch('/api/scheduled-tasks/'+taskId).then(r=>r.json());
    editingScheduledTaskId=taskId;

    // 填充表单
    document.getElementById('scheduledTaskTitle').value=task.title||'';
    document.getElementById('scheduledTaskPrompt').value=task.prompt||'';
    document.getElementById('scheduledTaskProject').value=task.projectId||'';

    // 设置时区
    if(task.schedule && task.schedule.timezone){
      const tzSelect=document.getElementById('scheduleTimezone');
      if(tzSelect)tzSelect.value=task.schedule.timezone;
    }

    // 设置调度类型
    if(task.schedule){
      selectScheduleType(task.schedule.type||'once');
      // 恢复调度配置
      if(task.schedule.type==='once' && task.schedule.executeAt){
        const d=new Date(task.schedule.executeAt);
        document.getElementById('scheduleOnceDate').value=d.toISOString().split('T')[0];
        document.getElementById('scheduleOnceTime').value=d.toTimeString().slice(0,5);
      }else if(task.schedule.type==='daily' && task.schedule.dailyTime){
        document.getElementById('scheduleDailyTime').value=task.schedule.dailyTime;
      }else if(task.schedule.type==='weekly' && task.schedule.weeklyTime){
        document.getElementById('scheduleWeeklyTime').value=task.schedule.weeklyTime;
        if(task.schedule.weeklyDay!==undefined)selectedWeekdays=[task.schedule.weeklyDay];
      }else if(task.schedule.type==='monthly' && task.schedule.monthlyTime){
        document.getElementById('scheduleMonthlyDay').value=task.schedule.monthlyDay||1;
        document.getElementById('scheduleMonthlyTime').value=task.schedule.monthlyTime;
      }else if(task.schedule.type==='interval'){
        document.getElementById('scheduleIntervalValue').value=task.schedule.intervalMinutes||30;
      }
    }

    // 设置Agent选择
    selectedScheduledAgentId=task.agentId;

    // 修改模态框标题和按钮
    document.querySelector('#newScheduledTaskModal .modal-header h3').textContent='✏️ 编辑定时任务';
    document.querySelector('#newScheduledTaskModal .btn-primary').textContent='保存修改';

    showNewScheduledTaskModal();
  }catch(e){
    console.error('Failed to load task for edit',e);
    showNotification('加载任务失败','error');
  }
}

// Update Scheduled Task
async function updateScheduledTask(){
  if(!editingScheduledTaskId)return;

  const title=document.getElementById('scheduledTaskTitle').value.trim();
  const prompt=document.getElementById('scheduledTaskPrompt').value.trim();
  const projectId=document.getElementById('scheduledTaskProject').value;

  if(!title || !prompt || !projectId){
    showNotification('请填写必填项','warning');
    return;
  }
  if(!selectedScheduledAgentId){
    showNotification('请选择智能体','warning');
    return;
  }

  const schedule=buildScheduleConfig();

  try{
    const response=await fetch('/api/scheduled-tasks/'+editingScheduledTaskId,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({title,prompt,projectId,agentId:selectedScheduledAgentId,schedule})
    });

    if(response.ok){
      hideNewScheduledTaskModal();
      loadScheduledTasks();
      showNotification('定时任务更新成功','success');
      editingScheduledTaskId=null;
    }else{
      let errMsg='更新失败';
      try{
        const err=await response.json();
        errMsg=err.error||errMsg;
      }catch(e){}
      showNotification(errMsg,'error');
    }
  }catch(e){
    showNotification('更新失败: '+(e.message||e),'error');
  }
}

// Show Scheduled Task Detail
async function showScheduledTaskDetail(taskId){
  try{
    const task=await fetch('/api/scheduled-tasks/'+taskId).then(r=>r.json());
    document.getElementById('taskDetailTitle').textContent=task.title;
    document.getElementById('taskDetailSchedule').textContent=getScheduleDescription(task.schedule);
    document.getElementById('taskDetailNextRun').textContent=formatNextRun(task.nextExecution);
    document.getElementById('taskDetailExecCount').textContent=task.executionCount+' 次';

    const toggleBtn=document.getElementById('taskToggleBtn');
    toggleBtn.textContent=task.status==='active'?'⏸ 暂停':'▶ 启用';
    toggleBtn.dataset.taskId=taskId;
    toggleBtn.dataset.status=task.status;

    const history=task.executionHistory||[];
    document.getElementById('taskDetailHistory').innerHTML=history.length?history.map(h=>'<div class="schedule-history-item"><span class="schedule-history-time">'+new Date(h.executedAt).toLocaleString('zh-CN')+'</span><span class="schedule-history-status '+h.status+'">'+(h.status==='success'?'成功':'失败')+'</span><span class="schedule-history-result">'+(h.result||'').substring(0,50)+'</span></div>').join(''):'<div class="schedule-history-item">暂无执行记录</div>';

    // 存储taskId用于编辑
    document.getElementById('scheduledTaskPanel').dataset.taskId=taskId;
    document.getElementById('scheduledTaskPanel').classList.remove('hidden');
  }catch(e){console.error('Failed to load task detail',e)}
}

function hideScheduledTaskPanel(){
  document.getElementById('scheduledTaskPanel')?.classList.add('hidden');
}

// Toggle Scheduled Task
async function toggleScheduledTask(){
  const btn=document.getElementById('taskToggleBtn');
  const taskId=btn.dataset.taskId;
  const currentStatus=btn.dataset.status;
  const newStatus=currentStatus==='active'?'paused':'active';

  try{
    await fetch('/api/scheduled-tasks/'+taskId+'/status',{
      method:'PATCH',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({status:newStatus})
    });
    loadScheduledTasks();
    showScheduledTaskDetail(taskId);
    showNotification(newStatus==='active'?'任务已启用':'任务已暂停','success');
  }catch(e){
    console.error('Failed to toggle task',e);
    showNotification('操作失败','error');
  }
}

// Run Scheduled Task Now
async function runScheduledTaskNow(){
  const taskId=document.getElementById('scheduledTaskPanel').dataset.taskId;
  try{
    await fetch('/api/scheduled-tasks/'+taskId+'/run',{method:'POST'});
    showNotification('任务已触发执行','success');
  }catch(e){
    showNotification('执行失败: '+e.message,'error');
  }
}

// Delete Scheduled Task
async function deleteScheduledTask(){
  if(!confirm('确定删除此定时任务?'))return;
  const taskId=document.getElementById('scheduledTaskPanel').dataset.taskId;
  try{
    await fetch('/api/scheduled-tasks/'+taskId,{method:'DELETE'});
    hideScheduledTaskPanel();
    loadScheduledTasks();
    showNotification('任务已删除','success');
  }catch(e){
    console.error('Failed to delete task',e);
    showNotification('删除失败','error');
  }
}

// Delete Scheduled Task by ID (from card)
async function deleteScheduledTaskById(taskId){
  if(!confirm('确定删除此定时任务?'))return;
  try{
    await fetch('/api/scheduled-tasks/'+taskId,{method:'DELETE'});
    loadScheduledTasks();
    showNotification('任务已删除','success');
  }catch(e){
    console.error('Failed to delete task',e);
    showNotification('删除失败','error');
  }
}`;
}