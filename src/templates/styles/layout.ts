/**
 * 布局样式 - Sidebar, Agent Bar, Main Content (压缩版)
 */

export function getLayoutStyles(): string {
  return `/* App Container */
.app-container{display:flex;height:100vh;background:var(--bg-primary)}

/* Sidebar */
.sidebar{width:var(--sidebar-width);min-width:var(--sidebar-width);background:var(--bg-secondary);border-right:1px solid var(--border-color);display:flex;flex-direction:column;transition:transform var(--transition-slow)}
.sidebar-header{padding:16px;border-bottom:1px solid var(--border-color)}
.sidebar-brand{display:flex;align-items:center;gap:12px}
.sidebar-logo{width:40px;height:40px;border-radius:10px;background:linear-gradient(135deg,#6366f1,#8b5cf6);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0}
.sidebar-title-row{flex:1;min-width:0}
.sidebar-title{font-weight:600;font-size:16px;color:var(--text-primary)}
.sidebar-subtitle{font-size:11px;color:var(--text-muted);font-family:var(--font-mono)}
#themeToggleBtn{background:var(--bg-tertiary);border:1px solid var(--border-color);border-radius:8px;padding:8px 10px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all var(--transition-fast);flex-shrink:0}
#themeToggleBtn:hover{border-color:var(--primary)}
.theme-icon{font-size:16px}
.sidebar-status{padding:12px 16px;border-bottom:1px solid var(--border-color);display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary)}
.sidebar-section{padding:12px 16px;border-bottom:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center}
.sidebar-section-title{font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px}
.sidebar-section-action{font-size:12px;color:var(--primary);background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:4px;transition:background var(--transition-fast)}
.sidebar-section-action:hover{background:rgba(99,102,241,0.1)}

/* Parent Menu Structure */
.sidebar-parent{display:flex;flex-direction:column;border-bottom:1px solid var(--border-color)}
.sidebar-parent-header{display:flex;align-items:center;padding:12px 16px;cursor:pointer;user-select:none;transition:background var(--transition-fast)}
.sidebar-parent-header:hover{background:rgba(255,255,255,0.03)}
.sidebar-parent-icon{font-size:16px;margin-right:10px;width:20px;text-align:center}
.sidebar-parent-title{flex:1;font-size:13px;font-weight:500;color:var(--text-primary)}
.sidebar-parent-arrow{font-size:10px;color:var(--text-muted);transition:transform var(--transition-fast)}
.sidebar-parent.expanded .sidebar-parent-arrow{transform:rotate(90deg)}
.sidebar-parent-content{display:none;flex-direction:column}
.sidebar-parent.expanded .sidebar-parent-content{display:flex;flex-direction:column}
.sidebar-parent-actions{display:flex;justify-content:flex-end;padding:8px 16px;gap:8px;flex-shrink:0}
.sidebar-parent-action{font-size:11px;color:var(--primary);background:none;border:none;cursor:pointer;padding:4px 8px;border-radius:4px;transition:background var(--transition-fast)}
.sidebar-parent-action:hover{background:rgba(99,102,241,0.1)}

/* Sidebar Scroll Wrapper - 整体滚动 */
.sidebar-scroll-wrapper{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:var(--border-hover) var(--bg-tertiary)}
.sidebar-scroll-wrapper::-webkit-scrollbar{width:8px}
.sidebar-scroll-wrapper::-webkit-scrollbar-track{background:var(--bg-tertiary);border-radius:4px}
.sidebar-scroll-wrapper::-webkit-scrollbar-thumb{background:var(--border-hover);border-radius:4px}
.sidebar-scroll-wrapper::-webkit-scrollbar-thumb:hover{background:var(--primary)}

/* Projects/Sessions Sections */
#projectsSection,#sessionsSection{display:flex;flex-direction:column;flex:1;min-height:0}
.sidebar-content{padding:12px;display:flex;flex-direction:column;gap:8px}

/* Sidebar Config Menu */
.sidebar-config-menu{padding:8px 0}
.sidebar-config-item{display:flex;align-items:center;padding:8px 16px 8px 36px;cursor:pointer;transition:background var(--transition-fast)}
.sidebar-config-item:hover{background:rgba(255,255,255,0.05)}
.sidebar-config-item.active{background:rgba(99,102,241,0.1)}
.sidebar-config-icon{font-size:14px;margin-right:8px;width:18px;text-align:center}
.sidebar-config-title{font-size:12px;color:var(--text-secondary)}

/* Agent Bar */
.agent-bar{width:var(--agentbar-width);min-width:var(--agentbar-width);background:var(--bg-primary);border-right:1px solid var(--border-color);display:flex;flex-direction:column}
.agent-bar-header{padding:12px 16px;border-bottom:1px solid var(--border-color);font-size:11px;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px}
.agent-bar-content{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px}

/* Main Content */
.main-content{flex:1;display:flex;flex-direction:column;min-width:0;background:var(--bg-primary)}
.main-header{height:var(--header-height);min-height:var(--header-height);padding:0 20px;background:var(--bg-secondary);border-bottom:1px solid var(--border-color);display:flex;align-items:center;gap:12px}
.main-header-breadcrumb{display:flex;align-items:center;gap:8px;font-size:14px;font-family:var(--font-mono)}
.main-header-project{color:var(--primary)}
.main-header-divider{color:var(--text-muted)}
.main-header-agent{color:var(--thought-purple)}
.main-header-actions{margin-left:auto;display:flex;gap:8px}`;
}