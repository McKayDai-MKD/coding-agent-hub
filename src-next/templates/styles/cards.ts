/**
 * 卡片样式 - Project, Session, Task Cards
 * 包含金属质感增强
 */

export function getCardStyles(): string {
  return `/* Project Item (contains project card + session list) */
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

/* Project Card - 金属质感 */
.project-card{
  background:var(--bg-card);
  border:var(--metallic-border);
  border-radius:10px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
  overflow:hidden;
}
.project-card::before{
  content:'';
  position:absolute;
  top:0;
  left:0;
  right:0;
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent);
}
.project-card:hover{
  border-color:var(--electric-blue);
  box-shadow:var(--metallic-glow);
}
.project-card.active{
  border-color:var(--electric-blue);
  background:linear-gradient(135deg,rgba(59,130,246,0.15),rgba(59,130,246,0.05));
  box-shadow:0 0 20px rgba(59,130,246,0.2);
}
.project-card-content{cursor:pointer}
.project-card-name{font-weight:500;font-size:14px;margin-bottom:4px}
.project-card-meta{font-size:11px;color:var(--text-muted)}

/* Session List (under project) */
.session-list{
  display:none;
  background:var(--bg-card);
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
  color:var(--electric-blue);
  background:none;
  border:none;
  cursor:pointer;
  padding:2px 6px;
  border-radius:4px;
  transition:background var(--transition-fast);
}
.session-add-btn:hover{background:rgba(59,130,246,0.1)}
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

/* Session Card - 金属质感 */
.session-card{
  background:linear-gradient(145deg,rgba(33,38,45,0.9),rgba(25,30,37,0.9));
  border:var(--metallic-border);
  border-radius:8px;
  padding:10px;
  transition:all var(--transition-fast);
  position:relative;
  overflow:hidden;
}
.session-card::before{
  content:'';
  position:absolute;
  top:0;
  left:0;
  right:0;
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent);
}
.session-card:hover{
  border-color:var(--thought-purple);
  box-shadow:0 0 15px rgba(139,92,246,0.15);
}
.session-card.active{
  border-color:var(--thought-purple);
  background:linear-gradient(135deg,rgba(139,92,246,0.15),rgba(139,92,246,0.05));
}
.session-card-content{cursor:pointer}
.session-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.session-card-title{font-size:12px;font-weight:500}
.session-card-agent{font-size:10px;color:var(--thought-purple);margin-top:2px}
.session-card-mbti{
  display:inline-block;
  font-size:9px;
  font-weight:600;
  padding:2px 6px;
  border-radius:4px;
  background:linear-gradient(135deg,rgba(139,92,246,0.2),rgba(59,130,246,0.2));
  color:var(--accent-purple);
  margin-left:6px;
  border:1px solid rgba(139,92,246,0.3);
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

/* Task Card (kept for backwards compatibility) */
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
  background:linear-gradient(135deg,rgba(139,92,246,0.12),rgba(139,92,246,0.04));
}
.task-card-content{cursor:pointer}
.task-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.task-card-title{font-size:13px;font-weight:500}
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
  background:transparent;
  border:none;
  color:var(--text-muted);
  font-size:11px;
  cursor:pointer;
  display:flex;
  align-items:center;
  justify-content:center;
  transition:all var(--transition-fast);
}
.card-action-btn:hover{background:rgba(59,130,246,0.2);color:var(--electric-blue)}
.card-action-delete:hover{background:rgba(239,68,68,0.2);color:var(--soft-red)}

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
.card-edit-btn:hover{background:rgba(59,130,246,0.2);color:var(--electric-blue)}
.card-delete-btn:hover{background:rgba(239,68,68,0.2);color:var(--soft-red)}
.card-git-btn:hover{background:rgba(139,92,246,0.2);color:var(--thought-purple)}

/* Status Indicators */
.status-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.status-online{background:var(--mint-green)}
.status-offline{background:var(--text-muted)}
.status-active{background:var(--electric-blue)}
.status-thinking{background:var(--thought-purple);animation:thinking-pulse 1.5s ease-in-out infinite}`;
}