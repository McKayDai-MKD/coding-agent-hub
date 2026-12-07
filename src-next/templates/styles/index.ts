/**
 * CSS 样式 - 组合所有样式模块
 */

import { getCssVariables } from './variables';
import { getBaseStyles } from './base';
import { getLayoutStyles } from './layout';
import { getComponentStyles } from './components';
import { getResponsiveStyles } from './responsive';
import { getMBTIStyles } from './mbti';
import { getChatStyles } from './chat';
import { getCardStyles } from './cards';
import { getButtonStyles } from './buttons';
import { getModalStyles } from './modal';
import { getScheduleStyles } from './schedule';
import { getUIStyles } from './ui';

export function getStyles(): string {
  return `<style>
${getCssVariables()}

${getBaseStyles()}

${getLayoutStyles()}

${getChatStyles()}

${getCardStyles()}

${getButtonStyles()}

${getModalStyles()}

${getScheduleStyles()}

${getUIStyles()}

${getComponentStyles()}

${getMBTIStyles()}

${getResponsiveStyles()}
</style>`;
}

// 导出子模块
export {
  getCssVariables,
  getBaseStyles,
  getLayoutStyles,
  getComponentStyles,
  getResponsiveStyles,
  getMBTIStyles,
  getChatStyles,
  getCardStyles,
  getButtonStyles,
  getModalStyles,
  getScheduleStyles,
  getUIStyles
};