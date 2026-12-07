/**
 * 卡片样式 - Project, Session, Task Cards
 * 现代清晰风格
 */

export function getCardStyles(): string {
  return `/* Project Item */
.project-item{
  display:flex;
  flex-direction:column;
  gap:0;
}
.project-item.expanded .project-card{
  border-bottom-left-radius:0;
  border-bottom-right-radius:0;
  border-bottom-color:transparent;
}

/* Project Card */
.project-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.project-card:hover{border-color:var(--primary)}
.project-card.active{
  border-color:var(--primary);
  background:rgba(99,102,241,0.1);
}
.project-card-content{cursor:pointer}
.project-card-name{font-weight:500;font-size:14px;margin-bottom:4px;color:var(--text-primary)}
.project-card-meta{font-size:11px;color:var(--text-muted)}

/* Session List */
.session-list{
  display:none;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-top:none;
  border-radius:0 0 8px 8px;
  padding:8px;
  margin-top:-1px;
}
.project-item.expanded .session-list{
  display:block;
}
.session-list-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:4px 8px;
  margin-bottom:8px;
  font-size:11px;
  color:var(--text-muted);
  text-transform:uppercase;
  letter-spacing:0.5px;
}
.session-add-btn{
  font-size:11px;
  color:var(--primary);
  background:none;
  border:none;
  cursor:pointer;
  padding:2px 6px;
  border-radius:4px;
  transition:background var(--transition-fast);
}
.session-add-btn:hover{background:rgba(99,102,241,0.1)}
.session-list-content{
  display:flex;
  flex-direction:column;
  gap:6px;
}
.empty-hint{
  font-size:12px;
  color:var(--text-muted);
  text-align:center;
  padding:12px;
}

/* Session Card */
.session-card{
  background:var(--bg-tertiary);
  border:1px solid var(--border-color);
  border-radius:6px;
  padding:10px;
  transition:all var(--transition-fast);
  position:relative;
}
.session-card:hover{border-color:var(--thought-purple)}
.session-card.active{
  border-color:var(--thought-purple);
  background:rgba(167,139,250,0.1);
}
.session-card-content{cursor:pointer}
.session-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.session-card-title{font-size:12px;font-weight:500;color:var(--text-primary)}
.session-card-agent{
  font-size:10px;
  color:var(--thought-purple);
  margin-top:2px;
  display:flex;
  align-items:center;
  flex-wrap:wrap;
  gap:6px;
}
.session-card-mbti{
  display:inline-flex;
  align-items:center;
  padding:2px 8px;
  border-radius:4px;
  background:rgba(167,139,250,0.15);
  color:var(--thought-purple);
  font-size:9px;
  font-weight:600;
  border:1px solid rgba(167,139,250,0.3);
}
.session-card-meta{font-size:10px;color:var(--text-muted)}
.session-card-workspace,.session-card-git{
  font-size:10px;
  color:var(--text-muted);
  margin-top:2px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.session-card-status{display:flex;align-items:center;gap:4px}

/* Task Card */
.task-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.task-card:hover{border-color:var(--thought-purple)}
.task-card.active{
  border-color:var(--thought-purple);
  background:rgba(167,139,250,0.1);
}
.task-card-content{cursor:pointer}
.task-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.task-card-title{font-size:13px;font-weight:500;color:var(--text-primary)}
.task-card-agent{font-size:11px;color:var(--thought-purple)}
.task-card-meta{font-size:11px;color:var(--text-muted)}
.task-card-workspace,.task-card-git{
  font-size:11px;
  color:var(--text-muted);
  margin-top:2px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.task-card-status{display:flex;align-items:center;gap:6px}

/* Card Actions */
.card-actions{
  position:absolute;
  top:6px;
  right:6px;
  display:flex;
  gap:2px;
  opacity:0;
  transition:opacity var(--transition-fast);
}
.project-card:hover .card-actions,
.session-card:hover .card-actions,
.task-card:hover .card-actions{opacity:1}
.card-action-btn{
  width:22px;
  height:22px;
  border-radius:4px;
  background:var(--bg-secondary);
  border:none;
  color:var(--text-muted);
  font-size:11px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  transition:all var(--transition-fast);
}
.card-action-btn:hover{background:var(--primary);color:var(--soft-white)}
.card-action-delete:hover{background:var(--soft-red);color:var(--soft-white)}

/* Legacy button styles */
.card-edit-btn,.card-delete-btn,.card-git-btn{
  width:24px;
  height:24px;
  border-radius:4px;
  background:transparent;
  border:none;
  color:var(--text-muted);
  font-size:12px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  transition:all var(--transition-fast);
}
.card-edit-btn:hover{background:rgba(99,102,241,0.2);color:var(--primary)}
.card-delete-btn:hover{background:rgba(239,68,68,0.2);color:var(--soft-red)}
.card-git-btn:hover{background:rgba(167,139,250,0.2);color:var(--thought-purple)}

/* Status Indicators */
.status-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.status-online{background:var(--mint-green)}
.status-offline{background:var(--text-muted)}
.status-active{background:var(--primary)}
.status-thinking{background:var(--thought-purple);animation:thinking-pulse 1.5s ease-in-out infinite}`;
}