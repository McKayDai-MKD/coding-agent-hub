/**
 * UI 组件样式 - Cards, Buttons, Modal, Form, Welcome
 */

export function getUIStyles(): string {
  return `/* Cards */
.project-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.project-card:hover{border-color:var(--electric-blue)}
.project-card.active{
  border-color:var(--electric-blue);
  background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04));
}
.project-card-content{cursor:pointer}
.project-card-name{font-weight:500;font-size:14px;margin-bottom:4px}
.project-card-meta{font-size:11px;color:var(--text-muted)}

.session-card{
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:8px;
  padding:12px;
  transition:all var(--transition-fast);
  position:relative;
}
.session-card:hover{border-color:var(--thought-purple)}
.session-card.active{
  border-color:var(--thought-purple);
  background:linear-gradient(135deg,rgba(139,92,246,0.12),rgba(139,92,246,0.04));
}
.session-card-content{cursor:pointer}
.session-card-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:4px}
.session-card-title{font-size:13px;font-weight:500}
.session-card-agent{font-size:11px;color:var(--thought-purple)}
.session-card-meta{font-size:11px;color:var(--text-muted)}

/* Card Delete Button */
.card-actions{
  position:absolute;
  top:8px;
  right:8px;
  display:flex;
  gap:4px;
  opacity:0;
  transition:opacity var(--transition-fast);
}
.project-card:hover .card-actions,
.session-card:hover .card-actions{opacity:1}
.card-edit-btn,
.card-delete-btn{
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
.card-edit-btn:hover{
  background:rgba(59,130,246,0.2);
  color:var(--electric-blue);
}
.card-delete-btn:hover{
  background:rgba(239,68,68,0.2);
  color:var(--soft-red);
}

/* Status Indicators */
.status-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.status-online{background:var(--mint-green)}
.status-offline{background:var(--text-muted)}
.status-active{background:var(--electric-blue)}
.status-thinking{background:var(--thought-purple);animation:thinking-pulse 1.5s ease-in-out infinite}

/* Buttons */
.btn{
  padding:8px 12px;
  border-radius:6px;
  font-size:12px;
  font-weight:500;
  cursor:pointer;
  border:none;
  transition:all var(--transition-fast);
}
.btn-primary{background:var(--electric-blue);color:var(--soft-white)}
.btn-primary:hover{background:#2563eb}
.btn-ghost{background:transparent;color:var(--text-secondary)}
.btn-ghost:hover{background:rgba(255,255,255,0.05)}
.btn-danger{background:var(--soft-red);color:var(--soft-white)}

/* Mobile Menu Button */
.mobile-menu-btn{
  width:36px;height:36px;
  border-radius:8px;
  background:var(--bg-card);
  border:1px solid var(--border-color);
  align-items:center;
  justify-content:center;
  cursor:pointer;
  color:var(--text-secondary);
  font-size:18px;
}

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

/* Modal */
.modal{
  position:fixed;inset:0;
  background:rgba(0,0,0,0.6);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:1000;
}
.modal-content{
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:12px;
  width:100%;max-width:400px;
  margin:20px;
}
.modal-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:16px 20px;
  border-bottom:1px solid var(--border-color);
}
.modal-header h3{font-size:16px;font-weight:500;margin:0}
.modal-close{
  background:none;
  border:none;
  color:var(--text-muted);
  font-size:20px;
  cursor:pointer;
  padding:0;
  line-height:1;
}
.modal-close:hover{color:var(--text-primary)}
.modal-body{padding:20px}
.modal-footer{
  display:flex;
  justify-content:flex-end;
  gap:8px;
  padding:16px 20px;
  border-top:1px solid var(--border-color);
}

/* Form */
.form-group{margin-bottom:16px}
.form-group:last-child{margin-bottom:0}
.form-group label{display:block;font-size:12px;color:var(--text-secondary);margin-bottom:8px}
.form-input{
  width:100%;
  padding:10px 12px;
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:var(--text-primary);
  font-size:14px;
  outline:none;
  transition:border-color var(--transition-fast);
}
.form-input:focus{border-color:var(--electric-blue)}
.form-input::placeholder{color:var(--text-muted)}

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

/* Breadcrumb Session */
.main-header-session{color:var(--thought-purple)}

/* Form Hint */
.form-hint{font-size:11px;color:var(--text-muted);margin-top:4px}

/* Session Card Workspace & Git */
.session-card-workspace,.session-card-git{
  font-size:11px;
  color:var(--text-muted);
  margin-top:2px;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.session-card-status{display:flex;align-items:center;gap:6px}

/* Git Icon Badges */
.git-icon{font-size:10px;margin-right:2px}
.git-icon-clean{color:var(--mint-green)}
.git-icon-dirty{color:var(--soft-orange)}
.git-icon-conflict{color:var(--soft-red)}
.git-icon-no-repo{color:var(--text-muted)}

/* Card Git Button */
.card-git-btn{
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
.card-git-btn:hover{
  background:rgba(139,92,246,0.2);
  color:var(--thought-purple);
}

/* Git Panel */
.git-panel{
  position:fixed;
  top:60px;
  right:20px;
  width:320px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:12px;
  box-shadow:0 4px 20px rgba(0,0,0,0.3);
  z-index:100;
}
.git-panel-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:12px 16px;
  border-bottom:1px solid var(--border-color);
}
.git-panel-title{font-size:14px;font-weight:500}
.git-panel-close{
  background:none;
  border:none;
  color:var(--text-muted);
  font-size:18px;
  cursor:pointer;
}
.git-panel-content{padding:16px}
.git-info-row{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:8px 0;
  border-bottom:1px solid var(--border-color);
}
.git-info-label{font-size:12px;color:var(--text-muted)}
.git-info-value{font-size:12px;color:var(--text-primary);font-family:var(--font-mono)}
.git-status-badge{
  font-size:11px;
  padding:2px 8px;
  border-radius:4px;
  font-weight:500;
}
.git-status-clean{background:rgba(74,222,128,0.2);color:var(--mint-green)}
.git-status-dirty{background:rgba(251,146,60,0.2);color:var(--soft-orange)}
.git-status-conflict{background:rgba(239,68,68,0.2);color:var(--soft-red)}
.git-status-no_repo{background:rgba(128,128,128,0.2);color:var(--text-muted)}

.git-section{margin-top:16px}
.git-section-title{font-size:12px;color:var(--text-secondary);margin-bottom:8px}
.git-commit-list{max-height:200px;overflow-y:auto}
.git-commit-item{
  display:grid;
  grid-template-columns:50px 1fr 60px;
  gap:8px;
  padding:8px;
  background:var(--bg-card);
  border-radius:6px;
  margin-bottom:6px;
  font-size:11px;
}
.git-commit-hash{
  font-family:var(--font-mono);
  color:var(--thought-purple);
}
.git-commit-msg{
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
  color:var(--text-primary);
}
.git-commit-time{color:var(--text-muted);text-align:right}

.git-actions{
  display:flex;
  gap:8px;
  margin-top:16px;
  padding-top:12px;
  border-top:1px solid var(--border-color);
}
.btn-sm{padding:6px 10px;font-size:11px}

/* Permission Modal */
.permission-modal{max-width:500px}
.permission-header{
  display:flex;
  align-items:center;
  gap:12px;
}
.permission-icon{font-size:24px}
.permission-tool{
  display:flex;
  gap:8px;
  padding:12px;
  background:var(--bg-card);
  border-radius:8px;
  margin-bottom:12px;
}
.permission-label{font-size:12px;color:var(--text-muted)}
.permission-value{
  font-size:14px;
  font-weight:500;
  color:var(--thought-purple);
  font-family:var(--font-mono);
}
.permission-details{
  background:var(--bg-card);
  border-radius:8px;
  padding:12px;
}
.permission-code{
  font-family:var(--font-mono);
  font-size:11px;
  color:var(--text-primary);
  margin:0;
  white-space:pre-wrap;
  word-break:break-all;
  max-height:200px;
  overflow-y:auto;
}
.permission-footer{
  display:flex;
  justify-content:center;
  gap:16px;
}
.btn-success{
  background:var(--mint-green);
  color:#000;
}
.btn-success:hover{background:#3dc96c}
.btn-danger{
  background:var(--soft-red);
  color:var(--soft-white);
}
.btn-danger:hover{background:#dc2626}`;
}