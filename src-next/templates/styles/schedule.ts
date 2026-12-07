/**
 * 定时任务相关样式
 */

export function getScheduleStyles(): string {
  return `/* Schedule Modal */
.schedule-modal{max-width:500px}
.schedule-type-tabs{
  display:flex;
  gap:4px;
  margin-bottom:12px;
  flex-wrap:wrap;
}
.schedule-tab{
  padding:8px 12px;
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:var(--text-secondary);
  font-size:12px;
  cursor:pointer;
  transition:all var(--transition-fast);
}
.schedule-tab:hover{border-color:var(--electric-blue)}
.schedule-tab.active{
  background:var(--electric-blue);
  border-color:var(--electric-blue);
  color:var(--soft-white);
}
.schedule-config{padding:12px;background:var(--bg-card);border-radius:8px}
.schedule-datetime{display:flex;gap:12px}
.schedule-datetime .form-input{flex:1}
.schedule-interval-row,.schedule-time-row{
  display:flex;
  align-items:center;
  gap:8px;
  flex-wrap:wrap;
}
.schedule-interval-row span,.schedule-time-row span{
  font-size:13px;
  color:var(--text-secondary);
}
.schedule-weekdays{display:flex;gap:6px;margin-bottom:12px}
.weekday-btn{
  width:36px;
  height:36px;
  border-radius:50%;
  background:var(--bg-tertiary);
  border:1px solid var(--border-color);
  color:var(--text-secondary);
  font-size:12px;
  cursor:pointer;
  transition:all var(--transition-fast);
}
.weekday-btn:hover{border-color:var(--electric-blue)}
.weekday-btn.selected{
  background:var(--electric-blue);
  border-color:var(--electric-blue);
  color:var(--soft-white);
}
.schedule-end-options{
  display:flex;
  align-items:center;
  gap:12px;
  margin-top:8px;
}

/* Schedule Panel */
.schedule-panel{
  position:fixed;
  top:60px;
  right:20px;
  width:360px;
  max-height:calc(100vh - 100px);
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:12px;
  box-shadow:0 4px 20px rgba(0,0,0,0.3);
  z-index:100;
  display:flex;
  flex-direction:column;
}
.schedule-panel-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:12px 16px;
  border-bottom:1px solid var(--border-color);
}
.schedule-panel-title{font-size:14px;font-weight:500}
.schedule-panel-close{
  background:none;
  border:none;
  color:var(--text-muted);
  font-size:18px;
  cursor:pointer;
}
.schedule-panel-content{flex:1;overflow-y:auto;padding:16px}
.schedule-info-section{margin-bottom:16px}
.schedule-info-label{
  font-size:11px;
  color:var(--text-muted);
  margin-bottom:4px;
  text-transform:uppercase;
}
.schedule-info-value{font-size:13px;color:var(--text-primary)}
.schedule-history-list{
  max-height:200px;
  overflow-y:auto;
  background:var(--bg-card);
  border-radius:6px;
}
.schedule-history-item{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:8px 12px;
  border-bottom:1px solid var(--border-color);
  font-size:12px;
}
.schedule-history-item:last-child{border-bottom:none}
.schedule-history-time{color:var(--text-muted)}
.schedule-history-status{font-weight:500}
.schedule-history-status.success{color:var(--mint-green)}
.schedule-history-status.failed{color:var(--soft-red)}
.schedule-panel-actions{
  display:flex;
  gap:8px;
  padding-top:12px;
  border-top:1px solid var(--border-color);
}

/* Schedule Card (in sidebar) */
.schedule-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.schedule-card:hover{border-color:var(--electric-blue)}
.schedule-card.active{
  border-color:var(--electric-blue);
  background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04));
}
.schedule-card-content{cursor:pointer}
.schedule-card-title{font-size:13px;font-weight:500;margin-bottom:4px}
.schedule-card-cron{font-size:11px;color:var(--thought-purple)}
.schedule-card-status{margin-top:6px}
.schedule-status-badge{
  font-size:10px;
  padding:2px 6px;
  border-radius:4px;
  font-weight:500;
}
.schedule-status-active{background:rgba(74,222,128,0.2);color:var(--mint-green)}
.schedule-status-paused{background:rgba(251,146,60,0.2);color:var(--soft-orange)}
.schedule-status-completed{background:rgba(139,92,246,0.2);color:var(--thought-purple)}
.schedule-status-failed{background:rgba(239,68,68,0.2);color:var(--soft-red)}

/* Scheduled Task Card (legacy) */
.scheduled-task-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.scheduled-task-card:hover{border-color:var(--electric-blue)}
.scheduled-task-card.active{
  border-color:var(--electric-blue);
  background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04));
}
.scheduled-task-card.paused{opacity:0.6}
.scheduled-task-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-bottom:6px;
}
.scheduled-task-title{font-size:13px;font-weight:500}
.scheduled-task-schedule{
  font-size:11px;
  color:var(--thought-purple);
  display:flex;
  align-items:center;
  gap:4px;
}
.scheduled-task-next{font-size:11px;color:var(--text-muted);margin-top:4px}
.scheduled-task-status{display:flex;align-items:center;gap:6px;margin-top:8px}
.scheduled-task-count{font-size:11px;color:var(--text-muted)}

/* Welcome View */
.welcome-view{flex:1;display:flex;align-items:center;justify-content:center;padding:40px}
.welcome-content{text-align:center}
.welcome-logo{
  font-size:64px;
  margin-bottom:24px;
  background:linear-gradient(135deg,var(--thought-purple),var(--electric-blue));
  -webkit-background-clip:text;
  -webkit-text-fill-color:transparent;
  background-clip:text;
}
.welcome-title{font-size:28px;font-weight:600;margin-bottom:8px;color:var(--text-primary)}
.welcome-subtitle{font-size:16px;color:var(--text-secondary)}

/* Agent Select List */
.agent-select-list{display:flex;flex-direction:column;gap:8px}
.agent-select-item{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:12px;
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  cursor:pointer;
  transition:all var(--transition-fast);
}
.agent-select-item:hover{border-color:var(--electric-blue)}
.agent-select-item.selected{
  border-color:var(--electric-blue);
  background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04));
}
.agent-select-info{display:flex;flex-direction:column}
.agent-select-name{font-size:14px;font-weight:500}
.agent-select-desc{font-size:11px;color:var(--text-muted);margin-top:2px}

/* Breadcrumb */
.main-header-session{color:var(--thought-purple)}`;
}