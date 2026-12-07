/**
 * 组件样式 - 组合所有组件样式模块
 */

import { getChatStyles } from './chat';
import { getUIStyles } from './ui';

export function getComponentStyles(): string {
  return `${getChatStyles()}

${getUIStyles()}`;
}

export { getChatStyles, getUIStyles };