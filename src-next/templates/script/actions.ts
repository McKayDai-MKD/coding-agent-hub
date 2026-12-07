/**
 * 操作函数 - 组合所有子模块
 */

import { getProjectActions } from './actions/project.js';
import { getSessionActions } from './actions/session.js';
import { getGitActions } from './actions/git.js';
import { getPermissionActions } from './actions/permission.js';
import { getFileActions } from './actions/file.js';
import { getMessageActions } from './actions/message.js';

export function getActionCode(): string {
  return `${getProjectActions()}

${getSessionActions()}

${getGitActions()}

${getPermissionActions()}

${getFileActions()}

${getMessageActions()}`;
}

// 导出子模块
export {
  getProjectActions,
  getSessionActions,
  getGitActions,
  getPermissionActions,
  getFileActions,
  getMessageActions
};