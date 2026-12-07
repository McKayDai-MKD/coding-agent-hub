/**
 * 定时任务弹窗操作
 */

export function getScheduleModalCode(): string {
  return `// Schedule State
let currentScheduleType='once';
let selectedWeekdays=[];

// Default System Prompt for Scheduled Tasks (fallback)
const DEFAULT_SYSTEM_PROMPT=\`【系统运行模式：定时任务/无人值守】

当前为自动化后台执行环境，特征如下：
- 无人工交互：用户不在线，无法回应询问
- 批处理性质：必须完成全流程，不能中途暂停

执行准则：
1. **覆盖优先**：任何文件重复、路径冲突、资源占用时，直接强制覆盖/替换，确保任务不中断
2. **自动决策**：遇到需要选择的场景（如命名方式、格式选项），使用最保守/默认的方案继续，禁止等待确认
3. **容错继续**：除非系统级错误，否则遇到业务逻辑错误（如单个文件处理失败）应跳过该条目，继续后续任务
4. **结果记录**：将所有覆盖操作、跳过的错误、执行摘要记录到日志，而非输出到控制台等待查看

记住：你的唯一目标是100%完成定时任务，宁可覆盖错误也不要中断等待。\`;

// Cached default system prompt from config
let cachedDefaultSystemPrompt='';

// Load default system prompt from config
async function loadDefaultSystemPrompt(){
  if(cachedDefaultSystemPrompt)return cachedDefaultSystemPrompt;
  try{
    const d=await fetch('/api/config/system-prompt').then(r=>r.json());
    cachedDefaultSystemPrompt=d.prompt||'';
    return cachedDefaultSystemPrompt;
  }catch{return ''}
}

// Show New Scheduled Task Modal
async function showNewScheduledTaskModal(){
  const modal=document.getElementById('newScheduledTaskModal');
  if(!modal)return;
  modal.classList.remove('hidden');

  // 设置按钮文本和状态（新建或编辑）
  const submitBtn = document.getElementById('scheduledTaskSubmitBtn');
  if(!editingScheduledTaskId){
    document.querySelector('#newScheduledTaskModal .modal-header h3').textContent='⏰ 新建定时任务';
    submitBtn.textContent='创建任务';
    // 从配置加载默认系统提示词
    const savedPrompt=await loadDefaultSystemPrompt();
    document.getElementById('scheduledTaskSystemPrompt').value=savedPrompt||DEFAULT_SYSTEM_PROMPT;
  }else{
    document.querySelector('#newScheduledTaskModal .modal-header h3').textContent='✏️ 编辑定时任务';
    submitBtn.textContent='保存修改';
  }

  try{
    const projects=await fetch('/api/projects').then(r=>r.json());
    const select=document.getElementById('scheduledTaskProject');
    select.innerHTML='<option value="">选择项目...</option>'+projects.map(p=>'<option value="'+p.id+'" data-workspace="'+escapeHtml(p.workspace||'')+'">'+escapeHtml(p.name)+' '+(p.workspace?'('+escapeHtml(p.workspace)+')':'')+'</option>').join('');
    select.onchange=function(){
      const opt=select.options[select.selectedIndex];
      const ws=opt.dataset.workspace;
      document.getElementById('selectedProjectWorkspace').textContent=ws||'';
      document.getElementById('workspaceInfo').classList.toggle('hidden',!ws);
    };

    // 编辑模式：加载已保存的任务数据
    if(editingTaskData){
      const task=editingTaskData;

      // 填充表单
      document.getElementById('scheduledTaskTitle').value=task.title||'';
      document.getElementById('scheduledTaskPrompt').value=task.prompt||'';
      document.getElementById('scheduledTaskSystemPrompt').value=task.systemPrompt||DEFAULT_SYSTEM_PROMPT;

      // 设置项目选中（需要在选项加载后）
      if(task.projectId){
        select.value=task.projectId;
        // 触发 onchange 更新 workspace 显示
        select.onchange();
      }

      // 设置时区
      if(task.schedule && task.schedule.timezone){
        const tzSelect=document.getElementById('scheduleTimezone');
        if(tzSelect)tzSelect.value=task.schedule.timezone;
      }

      // 设置调度类型
      if(task.schedule){
        selectScheduleType(task.schedule.type||'once');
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
      // 高亮已选择的 Agent
      if(task.agentId){
        document.querySelectorAll('#scheduledAgentSelect .agent-select-item').forEach(c=>c.classList.remove('selected'));
        document.getElementById('scheduled-agent-'+task.agentId)?.classList.add('selected');
      }

      editingTaskData=null; // 清除临时数据
    }
  }catch(e){console.error('Failed to load projects',e)}

  try{
    const agents=await fetch('/api/agents').then(r=>r.json());
    renderScheduledAgentList(agents);

    // 编辑模式下重新选中 Agent（Agent 列表重新渲染后）
    if(selectedScheduledAgentId){
      document.getElementById('scheduled-agent-'+selectedScheduledAgentId)?.classList.add('selected');
    }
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
  // 重置为配置中的默认提示词（异步加载）
  loadDefaultSystemPrompt().then(p=>{document.getElementById('scheduledTaskSystemPrompt').value=p||DEFAULT_SYSTEM_PROMPT});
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