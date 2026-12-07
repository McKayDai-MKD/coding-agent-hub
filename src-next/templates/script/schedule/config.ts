/**
 * 定时任务配置构建
 */

export function getScheduleConfigCode(): string {
  return `// Build Schedule Config
function buildScheduleConfig(){
  const config={type:currentScheduleType,enabled:true};

  // 获取时区设置
  const timezoneSelect=document.getElementById('scheduleTimezone');
  if(timezoneSelect && timezoneSelect.value){
    config.timezone=timezoneSelect.value;
  }

  switch(currentScheduleType){
    case 'once':
      const date=document.getElementById('scheduleOnceDate').value;
      const time=document.getElementById('scheduleOnceTime').value;
      if(date && time){config.executeAt=new Date(date+'T'+time).toISOString()}
      break;
    case 'interval':
      const value=parseInt(document.getElementById('scheduleIntervalValue').value);
      const unit=document.getElementById('scheduleIntervalUnit').value;
      if(unit==='minutes')config.intervalMinutes=value;
      else if(unit==='hours')config.intervalMinutes=value*60;
      else if(unit==='days')config.intervalMinutes=value*1440;
      break;
    case 'daily':
      config.dailyTime=document.getElementById('scheduleDailyTime').value;
      break;
    case 'weekly':
      config.weeklyDay=selectedWeekdays[0];
      config.weeklyTime=document.getElementById('scheduleWeeklyTime').value;
      break;
    case 'monthly':
      config.monthlyDay=parseInt(document.getElementById('scheduleMonthlyDay').value);
      config.monthlyTime=document.getElementById('scheduleMonthlyTime').value;
      break;
  }

  if(document.getElementById('scheduleEndEnabled').checked){
    config.endDate=new Date(document.getElementById('scheduleEndDate').value).toISOString();
  }
  if(document.getElementById('scheduleMaxEnabled').checked){
    config.maxExecutions=parseInt(document.getElementById('scheduleMaxExecutions').value);
  }

  return config;
}

// Format Next Run Time
function formatNextRun(dateStr){
  if(!dateStr)return '未安排';
  const date=new Date(dateStr);
  const now=new Date();
  const diff=(date-now)/1000;

  if(diff<0)return '已过期';
  if(diff<60)return '即将执行';
  if(diff<3600)return Math.floor(diff/60)+'分钟后';
  if(diff<86400)return Math.floor(diff/3600)+'小时后';
  return date.toLocaleDateString('zh-CN')+' '+date.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
}`;
}