/**
 * HTML 模板 - INTP Agent Platform
 * 基于 UI 设计规范实现
 *
 * 模块结构：
 * - styles/: CSS 样式模块
 * - script/: JavaScript 代码模块
 * - markup.ts: HTML 结构
 */

import { getStyles } from './styles';
import { getMarkup } from './markup';
import { getScript } from './script';

export function getHtml(): string {
  const styles = getStyles();
  const markup = getMarkup();
  const script = getScript();

  return markup
    .replace('__STYLES__', styles)
    .replace('__SCRIPT__', script);
}

// 导出子模块供单独使用
export { getStyles, getMarkup, getScript };