/**
 * HTML 结构模板 - Agent Platform
 * 组合所有子模块
 */

import { getLayoutHTML } from './layout.js';
import { getModalsHTML } from './modals.js';
import { getPanelsHTML } from './panels.js';
import { getScheduleHTML } from './schedule.js';

export function getMarkup(): string {
  return `${getLayoutHTML()}
${getModalsHTML()}
${getPanelsHTML()}
${getScheduleHTML()}
__SCRIPT__
</body>
</html>`;
}

// 导出子模块
export { getLayoutHTML, getModalsHTML, getPanelsHTML, getScheduleHTML };