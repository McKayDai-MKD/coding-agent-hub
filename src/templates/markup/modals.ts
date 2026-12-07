/**
 * HTML 弹窗组件
 */

export function getModalsHTML(): string {
  return `
<!-- MBTI Selector Modal -->
<div id="mbtiModal" class="modal hidden">
  <div class="mbti-modal-content">
    <div class="mbti-modal-header">
      <h3>🎭 选择人格特征</h3>
      <button class="mbti-modal-close" onclick="hideMBTIModal()">×</button>
    </div>
    <div class="mbti-modal-body">
      <div id="mbtiGrid"></div>
    </div>
  </div>
</div>

<!-- New Session Modal -->
<div id="newSessionModal" class="modal hidden">
  <div class="modal-content">
    <div class="modal-header">
      <h3>Create New Session</h3>
      <button class="modal-close" onclick="hideNewSessionModal()">×</button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>Session Title <span class="required">*</span></label>
        <input type="text" id="newSessionTitle" class="form-input" placeholder="Enter session title..." required>
      </div>
      <div class="form-group">
        <label>Workspace Path (optional)</label>
        <input type="text" id="newSessionWorkspace" class="form-input" placeholder="e.g. subdir or /workspaces/project/subdir" oninput="updateWorkspacePreview()">
        <div class="form-hint" id="workspaceHint"></div>
        <div id="workspacePreview" class="form-preview"></div>
      </div>
      <div class="form-group">
        <label>Select Agent</label>
        <div id="agentSelectList" class="agent-select-list"></div>
      </div>
      <div class="form-group">
        <label>人格特征 (MBTI)</label>
        <div class="form-mbti-select">
          <div class="form-mbti-selected" onclick="showMBTIModal()">
            <span class="emoji" id="selectedMBTIEmoji">🧠</span>
            <div class="info">
              <div class="type" id="selectedMBTIType">INTP</div>
              <div class="name" id="selectedMBTIName">逻辑学家</div>
            </div>
            <span style="color: var(--text-muted)">▼</span>
          </div>
        </div>
        <input type="hidden" id="selectedMBTI" value="INTP">
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="hideNewSessionModal()">Cancel</button>
      <button class="btn btn-primary" onclick="createNewSession()">Create Session</button>
    </div>
  </div>
</div>

<!-- Permission Request Modal -->
<div id="permissionModal" class="modal hidden">
  <div class="modal-content permission-modal">
    <div class="modal-header permission-header">
      <span class="permission-icon">🔐</span>
      <h3>Permission Request</h3>
    </div>
    <div class="modal-body">
      <div class="permission-tool">
        <span class="permission-label">Tool:</span>
        <span id="permissionToolName" class="permission-value">-</span>
      </div>
      <div class="permission-details">
        <div class="permission-label">Details:</div>
        <pre id="permissionDetails" class="permission-code"></pre>
      </div>
    </div>
    <div class="modal-footer permission-footer">
      <button class="btn btn-danger" onclick="denyPermission()">✕ Deny</button>
      <button class="btn btn-success" onclick="approvePermission()">✓ Approve</button>
    </div>
  </div>
</div>`;
}