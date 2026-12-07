/**
 * 面板样式 - Git Panel, File Panel, File Viewer, Config View (压缩版)
 */

export function getPanelStyles(): string {
  return `/* Git Panel */
.git-panel{position:fixed;top:60px;right:20px;width:320px;background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3);z-index:100}
.git-panel-header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color)}
.git-panel-title{font-size:14px;font-weight:500}
.git-panel-close{background:none;border:none;color:var(--text-muted);font-size:18px;cursor:pointer}
.git-panel-content{padding:16px}
.git-info-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border-color)}
.git-info-label{font-size:12px;color:var(--text-muted)}
.git-info-value{font-size:12px;color:var(--text-primary);font-family:var(--font-mono)}
.git-status-badge{font-size:11px;padding:2px 8px;border-radius:4px;font-weight:500}
.git-status-clean{background:rgba(74,222,128,0.2);color:var(--mint-green)}
.git-status-dirty{background:rgba(251,146,60,0.2);color:var(--soft-orange)}
.git-status-conflict{background:rgba(239,68,68,0.2);color:var(--soft-red)}
.git-status-no_repo{background:rgba(128,128,128,0.2);color:var(--text-muted)}
.git-section{margin-top:16px}
.git-section-title{font-size:12px;color:var(--text-secondary);margin-bottom:8px}
.git-commit-list{max-height:200px;overflow-y:auto}
.git-commit-item{display:grid;grid-template-columns:50px 1fr 60px;gap:8px;padding:8px;background:var(--bg-card);border-radius:6px;margin-bottom:6px;font-size:11px}
.git-commit-hash{font-family:var(--font-mono);color:var(--thought-purple)}
.git-commit-msg{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--text-primary)}
.git-commit-time{color:var(--text-muted);text-align:right}
.git-actions{display:flex;gap:8px;margin-top:16px;padding-top:12px;border-top:1px solid var(--border-color)}
.git-icon{font-size:10px;margin-right:2px}
.git-icon-clean{color:var(--mint-green)}
.git-icon-dirty{color:var(--soft-orange)}
.git-icon-conflict{color:var(--soft-red)}
.git-icon-no-repo{color:var(--text-muted)}

/* File Panel */
.file-panel{position:fixed;top:60px;right:20px;width:400px;max-height:calc(100vh - 100px);background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3);z-index:100;display:flex;flex-direction:column}
.file-panel-header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);flex-shrink:0}
.file-panel-title{font-size:14px;font-weight:500}
.file-panel-close{background:none;border:none;color:var(--text-muted);font-size:18px;cursor:pointer}
.file-panel-path{padding:8px 16px;background:var(--bg-card);border-bottom:1px solid var(--border-color);font-size:12px;color:var(--text-muted);font-family:var(--font-mono);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:0}
.file-panel-content{flex:1;overflow-y:auto;padding:8px}
.file-item{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:6px;cursor:pointer;transition:all var(--transition-fast)}
.file-item:hover{background:rgba(255,255,255,0.05)}
.file-item.active{background:rgba(59,130,246,0.15)}
.file-icon{font-size:16px;width:20px;text-align:center}
.file-icon-folder{color:var(--soft-orange)}
.file-icon-file{color:var(--text-muted)}
.file-name{flex:1;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.file-size{font-size:11px;color:var(--text-muted);font-family:var(--font-mono)}
.file-actions{display:flex;gap:8px;margin-top:12px;padding-top:12px;border-top:1px solid var(--border-color);flex-shrink:0}

/* File Viewer */
.file-viewer{position:fixed;top:60px;left:50%;transform:translateX(-50%);width:80%;max-width:800px;max-height:calc(100vh - 100px);background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3);z-index:101;display:flex;flex-direction:column}
.file-viewer-header{display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid var(--border-color);flex-shrink:0}
.file-viewer-title{font-size:14px;font-weight:500;font-family:var(--font-mono)}
.file-viewer-close{background:none;border:none;color:var(--text-muted);font-size:18px;cursor:pointer}
.file-viewer-content{flex:1;overflow:auto;padding:16px;background:var(--bg-card);margin:8px;border-radius:8px}
.file-viewer-code{font-family:var(--font-mono);font-size:12px;line-height:1.5;margin:0;white-space:pre;overflow-x:auto}

/* Config View */
.config-view{flex:1;display:flex;flex-direction:column;padding:24px;overflow-y:auto}
.config-view-header{margin-bottom:24px}
.config-view-header h2{font-size:20px;font-weight:600;color:var(--text-primary);margin:0 0 8px 0}
.config-view-desc{font-size:13px;color:var(--text-muted);margin:0}
.config-view-content{flex:1}
.config-empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:60px 20px;text-align:center}
.config-empty-icon{font-size:48px;margin-bottom:16px;opacity:0.5}
.config-empty-text{font-size:16px;color:var(--text-secondary);margin-bottom:8px}
.config-empty-hint{font-size:12px;color:var(--text-muted)}

/* Config Form */
.config-form{max-width:800px}
.config-form-group{margin-bottom:20px}
.config-label{display:block;font-size:13px;font-weight:500;color:var(--text-primary);margin-bottom:8px}
.config-input{width:100%;padding:10px 12px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:8px;font-size:13px;color:var(--text-primary);font-family:var(--font-mono)}
.config-input:focus{outline:none;border-color:var(--primary)}
.config-textarea{width:100%;padding:12px;background:var(--bg-card);border:1px solid var(--border-color);border-radius:8px;font-size:13px;color:var(--text-primary);font-family:var(--font-mono);line-height:1.5;resize:vertical}
.config-textarea:focus{outline:none;border-color:var(--primary)}
.config-json{min-height:200px;font-family:var(--font-mono);font-size:12px}
.config-hint{font-size:11px;color:var(--text-muted);margin-top:6px}
.config-form-actions{display:flex;gap:12px;margin-top:24px}

/* Agent Config Card */
.agent-config-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}
.agent-config-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:10px;padding:16px;cursor:pointer;transition:all var(--transition-fast)}
.agent-config-card:hover{border-color:var(--primary);transform:translateY(-2px)}
.agent-config-header{display:flex;align-items:center;gap:10px;margin-bottom:10px}
.agent-config-icon{font-size:20px}
.agent-config-name{font-size:14px;font-weight:500;color:var(--text-primary);flex:1}
.agent-config-id{font-size:11px;color:var(--text-muted);font-family:var(--font-mono);background:var(--bg-tertiary);padding:2px 6px;border-radius:4px}
.agent-config-meta{display:flex;gap:16px;font-size:12px;color:var(--text-secondary)}
.modal-large{width:90%;max-width:700px}`;
}