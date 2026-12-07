/**
 * UI 组件样式 - 组合所有子模块
 */

import { getCardStyles } from './cards.js';
import { getButtonStyles, getFormStyles } from './buttons.js';
import { getModalStyles, getPanelStyles } from './modal.js';
import { getScheduleStyles } from './schedule.js';

function getToastStyles(): string {
  return `/* Toast Notifications */
#toastContainer{
  position:fixed;
  top:80px;
  right:20px;
  z-index:9999;
  display:flex;
  flex-direction:column;
  gap:8px;
  pointer-events:none;
}
.toast{
  display:flex;
  align-items:center;
  gap:10px;
  padding:12px 16px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:8px;
  box-shadow:0 4px 12px rgba(0,0,0,0.3);
  transform:translateX(120%);
  opacity:0;
  transition:all 0.3s ease;
  pointer-events:auto;
  max-width:360px;
}
.toast-show{
  transform:translateX(0);
  opacity:1;
}
.toast-icon{
  width:24px;
  height:24px;
  border-radius:50%;
  display:flex;
  align-items:center;
  justify-content:center;
  font-size:12px;
  font-weight:bold;
  flex-shrink:0;
}
.toast-message{
  font-size:13px;
  color:var(--text-primary);
  line-height:1.4;
}
.toast-success{border-color:var(--mint-green)}
.toast-success .toast-icon{background:rgba(74,222,128,0.2);color:var(--mint-green)}
.toast-error{border-color:var(--soft-red)}
.toast-error .toast-icon{background:rgba(239,68,68,0.2);color:var(--soft-red)}
.toast-warning{border-color:var(--soft-orange)}
.toast-warning .toast-icon{background:rgba(251,146,60,0.2);color:var(--soft-orange)}
.toast-info{border-color:var(--electric-blue)}
.toast-info .toast-icon{background:rgba(59,130,246,0.2);color:var(--electric-blue)}`;
}

function getConfigViewStyles(): string {
  return `/* Config View */
.config-view{flex:1;display:flex;flex-direction:column;background:var(--bg-primary);overflow:hidden}
.config-view-header{padding:24px;border-bottom:1px solid var(--border-color)}
.config-view-header h2{font-size:18px;font-weight:600;margin:0 0 8px 0}
.config-view-desc{font-size:13px;color:var(--text-secondary);margin:0}
.config-view-content{flex:1;overflow-y:auto;padding:24px}
.config-empty-state{text-align:center;padding:60px 20px}
.config-empty-icon{font-size:48px;margin-bottom:16px;opacity:0.5}
.config-empty-text{font-size:16px;color:var(--text-secondary);margin-bottom:8px}
.config-empty-hint{font-size:12px;color:var(--text-muted)}
.config-form{max-width:600px}
.config-form-group{margin-bottom:20px}
.config-label{display:block;font-size:12px;color:var(--text-secondary);margin-bottom:8px}
.config-input{width:100%;padding:10px 12px;background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:6px;font-size:14px;color:var(--text-primary)}
.config-input:focus{border-color:var(--primary);outline:none}
.config-textarea{width:100%;padding:10px 12px;background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:6px;font-family:var(--font-mono);font-size:13px;color:var(--text-primary);resize:vertical}
.config-textarea:focus{border-color:var(--primary);outline:none}
.config-hint{font-size:11px;color:var(--text-muted);margin-top:6px}
.config-json{font-size:12px;line-height:1.5}
.config-form-actions{display:flex;gap:8px}
.agent-config-card{background:var(--bg-card);border:1px solid var(--border-color);border-radius:8px;padding:12px;cursor:pointer;margin-bottom:8px;transition:border-color var(--transition-fast)}
.agent-config-card:hover{border-color:var(--primary)}
.agent-config-header{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.agent-config-icon{font-size:16px}
.agent-config-name{font-weight:500;font-size:14px;color:var(--text-primary)}
.agent-config-id{font-size:10px;color:var(--text-muted);font-family:var(--font-mono);margin-left:auto}
.agent-config-meta{font-size:11px;color:var(--text-secondary);display:flex;gap:16px}`;
}

export function getUIStyles(): string {
  return `${getToastStyles()}

${getCardStyles()}

${getButtonStyles()}

${getFormStyles()}

${getModalStyles()}

${getPanelStyles()}

${getScheduleStyles()}

${getConfigViewStyles()}`;
}

// 导出子模块
export { getCardStyles, getButtonStyles, getFormStyles, getModalStyles, getPanelStyles, getScheduleStyles };