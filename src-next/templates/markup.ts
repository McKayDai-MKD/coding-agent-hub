/**
 * HTML 结构模板 - Agent Platform
 * 组合所有子模块
 */

import { getLayoutHTML } from './markup/layout.js';
import { getModalsHTML } from './markup/modals.js';
import { getPanelsHTML } from './markup/panels.js';
import { getScheduleHTML } from './markup/schedule.js';

export function getMarkup(): string {
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Agent Platform</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
__STYLES__
</head>
<body class="theme-dark">
${getLayoutHTML()}
${getModalsHTML()}
${getPanelsHTML()}
${getScheduleHTML()}
__SCRIPT__
</body>
</html>`;
}

// 导出子模块
export { getLayoutHTML, getModalsHTML, getPanelsHTML, getScheduleHTML };