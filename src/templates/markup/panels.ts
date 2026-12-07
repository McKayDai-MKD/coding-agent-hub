/**
 * HTML 面板组件
 */

export function getPanelsHTML(): string {
  return `
<!-- Git Status Panel -->
<div id="gitStatusPanel" class="git-panel hidden">
  <div class="git-panel-header">
    <span class="git-panel-title">📦 Git Status</span>
    <button class="git-panel-close" onclick="hideGitPanel()">×</button>
  </div>
  <div class="git-panel-content">
    <div class="git-info-row">
      <span class="git-info-label">Branch:</span>
      <span id="gitBranch" class="git-info-value">-</span>
    </div>
    <div class="git-info-row">
      <span class="git-info-label">Status:</span>
      <span id="gitStatusBadge" class="git-status-badge">-</span>
    </div>
    <div class="git-info-row">
      <span class="git-info-label">Last Commit:</span>
      <span id="gitLastCommit" class="git-info-value">-</span>
    </div>
    <div class="git-section">
      <div class="git-section-title">Recent Commits</div>
      <div id="gitCommitList" class="git-commit-list"></div>
    </div>
    <div class="git-actions">
      <button class="btn btn-sm" onclick="refreshGitStatus()">🔄 Refresh</button>
      <button class="btn btn-sm btn-primary" onclick="manualCommit()">💾 Commit</button>
    </div>
  </div>
</div>

<!-- File Browser Panel -->
<div id="filePanel" class="file-panel hidden">
  <div class="file-panel-header">
    <span class="file-panel-title">📁 File Browser</span>
    <button class="file-panel-close" onclick="hideFilePanel()">×</button>
  </div>
  <div id="filePath" class="file-panel-path">/</div>
  <div id="fileList" class="file-panel-content"></div>
  <div class="file-actions">
    <button class="btn btn-sm" onclick="refreshFileList()">🔄 Refresh</button>
    <button class="btn btn-sm" onclick="goToParentFolder()">📁 Up</button>
  </div>
</div>

<!-- File Content Viewer -->
<div id="fileViewer" class="file-viewer hidden">
  <div class="file-viewer-header">
    <span id="fileViewerTitle" class="file-viewer-title">-</span>
    <button class="file-viewer-close" onclick="hideFileViewer()">×</button>
  </div>
  <div class="file-viewer-content">
    <pre id="fileViewerCode" class="file-viewer-code"></pre>
  </div>
</div>`;
}