/**
 * 工具函数
 */

export function getUtilsCode(): string {
  return `// Toast Notification System
let toastContainer=null;

function getToastContainer(){
  if(!toastContainer){
    toastContainer=document.getElementById('toastContainer');
    if(!toastContainer){
      toastContainer=document.createElement('div');
      toastContainer.id='toastContainer';
      document.body.appendChild(toastContainer);
    }
  }
  return toastContainer;
}

function showNotification(message,type='info'){
  const container=getToastContainer();
  const toast=document.createElement('div');
  toast.className='toast toast-'+type;

  const icons={
    success:'✓',
    error:'✕',
    warning:'⚠',
    info:'ℹ'
  };

  toast.innerHTML='<span class="toast-icon">'+(icons[type]||icons.info)+'</span><span class="toast-message">'+escapeHtml(message)+'</span>';
  container.appendChild(toast);

  // Trigger animation
  requestAnimationFrame(()=>{
    toast.classList.add('toast-show');
  });

  // Auto remove after 3 seconds
  setTimeout(()=>{
    toast.classList.remove('toast-show');
    setTimeout(()=>toast.remove(),300);
  },3000);
}

// Escape HTML
function escapeHtml(text){
  if(!text)return'';
  const div=document.createElement('div');
  div.textContent=text;
  return div.innerHTML;
}

// Format Time
function formatTime(dateStr){
  if(!dateStr)return'';
  const date=new Date(dateStr);
  const now=new Date();
  const diff=(now-date)/1000;
  if(diff<60)return'Just now';
  if(diff<3600)return Math.floor(diff/60)+'m ago';
  if(diff<86400)return Math.floor(diff/3600)+'h ago';
  return Math.floor(diff/86400)+'d ago';
}

// Toggle Parent Menu
function toggleParentMenu(parentId){
  const parent=document.getElementById(parentId);
  if(parent){
    parent.classList.toggle('expanded');
  }
}

// Show Projects List
function showProjectsList(){
  document.getElementById('projectsParent')?.classList.add('expanded');
  document.getElementById('tasksParent')?.classList.remove('expanded');
}

// Show Tasks List
function showTasksList(){
  document.getElementById('projectsParent')?.classList.remove('expanded');
  document.getElementById('tasksParent')?.classList.add('expanded');
}

// Get Timezone Display Name
function getTimezoneDisplayName(tz){
  if(!tz)return'';
  const tzNames={
    'Asia/Shanghai':'北京(UTC+8)',
    'Asia/Hong_Kong':'香港(UTC+8)',
    'Asia/Tokyo':'东京(UTC+9)',
    'Asia/Seoul':'首尔(UTC+9)',
    'Asia/Singapore':'新加坡(UTC+8)',
    'America/New_York':'纽约(UTC-5)',
    'America/Los_Angeles':'洛杉矶(UTC-8)',
    'America/Chicago':'芝加哥(UTC-6)',
    'Europe/London':'伦敦(UTC+0)',
    'Europe/Paris':'巴黎(UTC+1)',
    'Europe/Berlin':'柏林(UTC+1)',
    'Australia/Sydney':'悉尼(UTC+10)'
  };
  return tzNames[tz]||tz;
}

// Get Schedule Description (used in render)
function getScheduleDescription(schedule){
  if(!schedule)return '-';
  const tzSuffix=schedule.timezone?' ('+getTimezoneDisplayName(schedule.timezone)+')':'';
  switch(schedule.type){
    case 'once':return '单次执行'+tzSuffix;
    case 'interval':
      const m=schedule.intervalMinutes;
      if(m<60)return '每隔 '+m+' 分钟';
      if(m<1440)return '每隔 '+(m/60)+' 小时';
      return '每隔 '+(m/1440)+' 天';
    case 'daily':return '每天 '+(schedule.dailyTime||'')+tzSuffix;
    case 'weekly':
      const days=['周日','周一','周二','周三','周四','周五','周六'];
      return '每'+(schedule.weeklyDay!==undefined?days[schedule.weeklyDay]:'')+' '+(schedule.weeklyTime||'')+tzSuffix;
    case 'monthly':return '每月'+schedule.monthlyDay+'日 '+(schedule.monthlyTime||'')+tzSuffix;
    default:return '自定义';
  }
}`;
}