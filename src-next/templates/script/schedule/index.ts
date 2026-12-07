/**
 * 定时任务相关函数 - 组合所有子模块
 */

import { getScheduleModalCode } from './modal.js';
import { getScheduleConfigCode } from './config.js';
import { getScheduleRenderCode } from './render.js';
import { getScheduleActionsCode } from './actions.js';

export function getScheduleCode(): string {
  return `${getScheduleModalCode()}

${getScheduleConfigCode()}

${getScheduleRenderCode()}

${getScheduleActionsCode()}`;
}

// 导出子模块
export { getScheduleModalCode, getScheduleConfigCode, getScheduleRenderCode, getScheduleActionsCode };