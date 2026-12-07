/**
 * 事件处理函数 - 组合选择和操作模块
 */

import { getSelectCode } from './select';
import { getActionCode } from './actions';

export function getHandlerCode(): string {
  return `${getSelectCode()}

${getActionCode()}`;
}

export { getSelectCode, getActionCode };