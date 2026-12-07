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

export function getUIStyles(): string {
  return `${getToastStyles()}

${getCardStyles()}

${getButtonStyles()}

${getFormStyles()}

${getModalStyles()}

${getPanelStyles()}

${getScheduleStyles()}`;
}

// 导出子模块
export { getCardStyles, getButtonStyles, getFormStyles, getModalStyles, getPanelStyles, getScheduleStyles };