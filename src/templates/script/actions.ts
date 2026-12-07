/**
 * 操作函数 - 组合所有子模块
 */

import { getProjectActions } from './actions/project.js';
import { getSessionActions } from './actions/session.js';
import { getGitActions } from './actions/git.js';
import { getPermissionActions } from './actions/permission.js';
import { getFileBrowserComponent } from './actions/file-browser.js';
import { getMessageActions } from './actions/message.js';

export function getActionCode(): string {
  return `${getFileBrowserComponent()}

${getProjectActions()}

${getSessionActions()}

${getGitActions()}

${getPermissionActions()}

${getMessageActions()}`;
}

// 导出子模块
export {
  getProjectActions,
  getSessionActions,
  getGitActions,
  getPermissionActions,
  getFileBrowserComponent,
  getMessageActions
};