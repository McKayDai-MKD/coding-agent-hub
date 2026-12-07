/**
 * 定时任务相关样式 - 压缩版
 */

export function getScheduleStyles(): string {
  return `/* Schedule Modal & Tabs */
.schedule-modal{max-width:500px}
.schedule-type-tabs{display:flex;gap:4px;margin-bottom:12px;flex-wrap:wrap}
.schedule-tab{padding:8px 12px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:6px;color:var(--text-secondary);font-size:12px;cursor:pointer;transition:all var(--transition-fast)}
.schedule-tab:hover{border-color:var(--electric-blue)}
.schedule-tab.active{background:var(--electric-blue);border-color:var(--electric-blue);color:var(--soft-white)}
.schedule-config{padding:12px;background:var(--bg-card);border-radius:8px}
.schedule-datetime{display:flex;gap:12px}
.schedule-datetime .form-input{flex:1}
.schedule-interval-row,.schedule-time-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.schedule-interval-row span,.schedule-time-row span{font-size:13px;color:var(--text-secondary)}
.schedule-weekdays{display:flex;gap:6px;margin-bottom:12px}
.weekday-btn{width:36px;height:36px;border-radius:50%;background:var(--bg-tertiary);border:1px solid var(--border-color);color:var(--text-secondary);font-size:12px;cursor:pointer;transition:all var(--transition-fast)}
.weekday-btn:hover{border-color:var(--electric-blue)}
.weekday-btn.selected{background:var(--electric-blue);border-color:var(--electric-blue);color:var(--soft-white)}
.schedule-end-options{display:flex;align-items:center;gap:12px;margin-top:8px}

/* Schedule Detail View */
.schedule-detail-view{flex:1;display:flex;flex-direction:column;background:var(--bg-primary);overflow:hidden}
.schedule-detail-header{display:flex;justify-content:space-between;align-items:center;padding:16px 24px;background:var(--bg-secondary);border-bottom:1px solid var(--border-color)}
.schedule-detail-title-row{display:flex;flex-direction:column;gap:4px}
.schedule-detail-title{font-size:18px;font-weight:600;color:var(--text-primary)}
.schedule-detail-subtitle{font-size:12px;color:var(--text-muted);display:flex;align-items:center;gap:12px}
.schedule-detail-actions{display:flex;gap:8px}
.schedule-detail-content{flex:1;overflow-y:auto;padding:24px;display:grid;grid-template-columns:1fr 1fr;gap:24px}
.schedule-detail-section{background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:12px;padding:20px}
.schedule-detail-section.full-width{grid-column:1 / -1}
.schedule-detail-section-title{font-size:13px;font-weight:600;color:var(--text-primary);margin-bottom:16px;display:flex;align-items:center;gap:8px}
.schedule-detail-section-title::before{content:'';width:4px;height:14px;background:var(--electric-blue);border-radius:2px}
.schedule-detail-row{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid var(--border-color)}
.schedule-detail-row:last-child{border-bottom:none}
.schedule-detail-label{font-size:12px;color:var(--text-muted)}
.schedule-detail-value{font-size:13px;color:var(--text-primary);text-align:right}
.schedule-detail-prompt{background:var(--bg-tertiary);border-radius:8px;padding:16px;font-size:13px;color:var(--text-secondary);line-height:1.6;white-space:pre-wrap;word-break:break-word;font-family:var(--font-mono);max-height:200px;overflow-y:auto}

/* Schedule History Table */
.schedule-history-table{width:100%;border-collapse:collapse}
.schedule-history-table th,.schedule-history-table td{padding:12px;text-align:left;border-bottom:1px solid var(--border-color);font-size:12px}
.schedule-history-table th{color:var(--text-muted);font-weight:500;background:var(--bg-tertiary)}
.schedule-history-table td{color:var(--text-primary)}
.schedule-history-status{display:inline-flex;align-items:center;gap:4px;padding:4px 8px;border-radius:4px;font-size:11px;font-weight:500}
.schedule-history-status.success{background:rgba(16,185,129,0.15);color:var(--mint-green)}
.schedule-history-status.failed{background:rgba(239,68,68,0.15);color:var(--soft-red)}
.schedule-history-status.timeout{background:rgba(251,146,60,0.15);color:#fb923c}
.schedule-history-status.pending{background:rgba(59,130,246,0.15);color:var(--electric-blue);animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
.schedule-history-empty{text-align:center;padding:40px;color:var(--text-muted);font-size:13px}
.schedule-result-cell{max-width:300px}
.schedule-result-preview{font-size:12px;color:var(--text-secondary);font-family:var(--font-mono);word-break:break-all;white-space:pre-wrap;max-height:200px;overflow-y:auto}
.schedule-result-toggle{background:none;border:none;color:var(--electric-blue);font-size:11px;cursor:pointer;padding:4px 0;margin-top:4px}
.schedule-result-toggle:hover{text-decoration:underline}

/* Schedule Stats */
.schedule-detail-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.schedule-stat-card{background:var(--bg-tertiary);border-radius:8px;padding:16px;text-align:center}
.schedule-stat-value{font-size:24px;font-weight:600;color:var(--text-primary)}
.schedule-stat-label{font-size:11px;color:var(--text-muted);margin-top:4px}

/* Schedule Card */
.schedule-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:8px;padding:12px;transition:all var(--transition-fast);position:relative}
.schedule-card:hover{border-color:var(--electric-blue)}
.schedule-card:hover .card-actions{opacity:1}
.schedule-card.active{border-color:var(--electric-blue);background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04))}
.schedule-card-content{cursor:pointer}
.schedule-card-title{font-size:13px;font-weight:500;margin-bottom:4px}
.schedule-card-cron{font-size:11px;color:var(--thought-purple)}
.schedule-card-status{margin-top:6px}
.schedule-status-badge{font-size:10px;padding:2px 6px;border-radius:4px;font-weight:500}
.schedule-status-active{background:rgba(74,222,128,0.2);color:var(--mint-green)}
.schedule-status-paused{background:rgba(251,146,60,0.2);color:var(--soft-orange)}
.schedule-status-completed{background:rgba(139,92,246,0.2);color:var(--thought-purple)}
.schedule-status-failed{background:rgba(239,68,68,0.2);color:var(--soft-red)}

/* Welcome View */
.welcome-view{flex:1;display:flex;align-items:center;justify-content:center;padding:40px}
.welcome-content{text-align:center}
.welcome-logo{font-size:64px;margin-bottom:24px;background:linear-gradient(135deg,var(--thought-purple),var(--electric-blue));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.welcome-title{font-size:28px;font-weight:600;margin-bottom:8px;color:var(--text-primary)}
.welcome-subtitle{font-size:16px;color:var(--text-secondary)}

/* Agent Select */
.agent-select-list{display:flex;flex-direction:column;gap:8px}
.agent-select-item{display:flex;align-items:center;justify-content:space-between;padding:12px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:8px;cursor:pointer;transition:all var(--transition-fast)}
.agent-select-item:hover{border-color:var(--electric-blue)}
.agent-select-item.selected{border-color:var(--electric-blue);background:linear-gradient(135deg,rgba(59,130,246,0.12),rgba(59,130,246,0.04))}
.agent-select-info{display:flex;flex-direction:column}
.agent-select-name{font-size:14px;font-weight:500}
.agent-select-desc{font-size:11px;color:var(--text-muted);margin-top:2px}

/* Breadcrumb */
.main-header-session{color:var(--thought-purple)}
.main-header-schedule{color:var(--electric-blue)}

/* Schedule Workspace Modal */
.schedule-workspace-modal{width:90%;max-width:700px;max-height:85vh;background:var(--bg-secondary);border-radius:12px;border:1px solid var(--border-color);box-shadow:var(--shadow-lg);overflow:hidden;display:flex;flex-direction:column}
.schedule-workspace-modal .modal-header{padding:16px 20px;background:var(--bg-tertiary);border-bottom:1px solid var(--border-color);display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.schedule-workspace-modal .modal-header h3{font-size:15px;font-weight:600;color:var(--text-primary);margin:0}
.schedule-workspace-modal .modal-close{width:28px;height:28px;border-radius:6px;background:transparent;border:none;color:var(--text-muted);font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all var(--transition-fast)}
.schedule-workspace-modal .modal-close:hover{background:var(--bg-hover);color:var(--text-primary)}
.schedule-workspace-modal .modal-body{padding:0;flex:1;overflow:hidden;display:flex;flex-direction:column}
.schedule-workspace-path{font-size:12px;color:var(--text-muted);background:var(--bg-primary);padding:12px 20px;border-bottom:1px solid var(--border-color);font-family:var(--font-mono);word-break:break-all;display:flex;align-items:center;gap:8px;flex-shrink:0}
.schedule-workspace-path::before{content:'📁';font-size:14px}
.schedule-workspace-files{flex:1;overflow-y:auto;padding:8px}
.schedule-file-item{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:8px;cursor:pointer;transition:all var(--transition-fast);margin-bottom:2px}
.schedule-file-item:hover{background:var(--bg-hover)}
.schedule-file-item:active{background:var(--bg-tertiary)}
.schedule-file-item.directory{color:var(--electric-blue)}
.schedule-file-item.directory .file-icon{color:var(--warm-amber)}
.schedule-file-item.file .file-icon{color:var(--text-muted)}
.schedule-file-item .file-icon{font-size:18px;width:24px;text-align:center;flex-shrink:0}
.schedule-file-item .file-name{flex:1;font-size:13px;color:var(--text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.schedule-file-item .file-size{font-size:11px;color:var(--text-muted);font-family:var(--font-mono);flex-shrink:0}
.schedule-workspace-files .error{padding:40px 20px;text-align:center;color:var(--soft-red);font-size:13px}
.schedule-workspace-files .empty{padding:60px 20px;text-align:center;color:var(--text-muted);font-size:13px}
.schedule-workspace-files .empty::before{content:'📭';display:block;font-size:40px;margin-bottom:12px;opacity:0.5}

/* Form Extra */
.form-textarea-code{font-family:var(--font-mono);font-size:12px;line-height:1.6;resize:vertical;tab-size:2}
.form-label-hint{font-size:11px;color:var(--text-muted);font-weight:normal;margin-left:8px}
.btn-xs{padding:4px 8px;font-size:11px;border-radius:4px}`;
}