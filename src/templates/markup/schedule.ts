/**
 * HTML 定时任务组件
 */

export function getScheduleHTML(): string {
  return `
<!-- New Scheduled Task Modal -->
<div id="newScheduledTaskModal" class="modal hidden">
  <div class="modal-content schedule-modal">
    <div class="modal-header">
      <h3>⏰ 新建定时任务</h3>
      <button class="modal-close" onclick="hideNewScheduledTaskModal()">×</button>
    </div>
    <div class="modal-body">
      <div class="form-group">
        <label>任务名称 <span class="required">*</span></label>
        <input type="text" id="scheduledTaskTitle" class="form-input" placeholder="输入任务名称..." required>
      </div>
      <div class="form-group">
        <label>系统提示词 <span class="form-label-hint">(可选，用于指导AI行为)</span></label>
        <textarea id="scheduledTaskSystemPrompt" class="form-textarea form-textarea-code" rows="6" placeholder="设置AI的系统指令..."></textarea>
        <div class="form-hint">💡 会在执行指令前发送给AI，用于设定执行环境和行为准则</div>
      </div>
      <div class="form-group">
        <label>执行指令 <span class="required">*</span></label>
        <textarea id="scheduledTaskPrompt" class="form-textarea" placeholder="描述要执行的任务..." rows="3"></textarea>
      </div>
      <div class="form-group">
        <label>选择项目 <span class="required">*</span></label>
        <select id="scheduledTaskProject" class="form-select">
          <option value="">选择项目...</option>
        </select>
        <div id="workspaceInfo" class="form-hint hidden">
          📁 工作空间: <span id="selectedProjectWorkspace"></span>
        </div>
      </div>
      <div class="form-group">
        <label>执行时间</label>
        <div class="schedule-type-tabs">
          <button class="schedule-tab active" data-type="once" onclick="selectScheduleType('once')">单次</button>
          <button class="schedule-tab" data-type="interval" onclick="selectScheduleType('interval')">间隔</button>
          <button class="schedule-tab" data-type="daily" onclick="selectScheduleType('daily')">每天</button>
          <button class="schedule-tab" data-type="weekly" onclick="selectScheduleType('weekly')">每周</button>
          <button class="schedule-tab" data-type="monthly" onclick="selectScheduleType('monthly')">每月</button>
        </div>
        <div class="form-group-inline">
          <label class="form-label-sm">时区</label>
          <select id="scheduleTimezone" class="form-select form-select-sm">
            <option value="">本地时间</option>
            <option value="Asia/Shanghai" selected>北京 (UTC+8)</option>
            <option value="Asia/Hong_Kong">香港 (UTC+8)</option>
            <option value="Asia/Tokyo">东京 (UTC+9)</option>
            <option value="Asia/Seoul">首尔 (UTC+9)</option>
            <option value="Asia/Singapore">新加坡 (UTC+8)</option>
            <option value="America/New_York">纽约 (UTC-5/-4)</option>
            <option value="America/Los_Angeles">洛杉矶 (UTC-8/-7)</option>
            <option value="America/Chicago">芝加哥 (UTC-6/-5)</option>
            <option value="Europe/London">伦敦 (UTC+0/+1)</option>
            <option value="Europe/Paris">巴黎 (UTC+1/+2)</option>
            <option value="Europe/Berlin">柏林 (UTC+1/+2)</option>
            <option value="Australia/Sydney">悉尼 (UTC+10/+11)</option>
          </select>
        </div>
        <div id="scheduleOnce" class="schedule-config">
          <div class="schedule-datetime">
            <input type="date" id="scheduleOnceDate" class="form-input">
            <input type="time" id="scheduleOnceTime" class="form-input" value="09:00">
          </div>
        </div>
        <div id="scheduleInterval" class="schedule-config hidden">
          <div class="schedule-interval-row">
            <span>每隔</span>
            <input type="number" id="scheduleIntervalValue" class="form-input form-input-sm" value="30" min="1">
            <select id="scheduleIntervalUnit" class="form-select form-select-sm">
              <option value="minutes">分钟</option>
              <option value="hours">小时</option>
              <option value="days">天</option>
            </select>
            <span>执行一次</span>
          </div>
        </div>
        <div id="scheduleDaily" class="schedule-config hidden">
          <div class="schedule-time-row">
            <span>每天</span>
            <input type="time" id="scheduleDailyTime" class="form-input form-input-sm" value="09:00">
            <span>执行</span>
          </div>
        </div>
        <div id="scheduleWeekly" class="schedule-config hidden">
          <div class="schedule-weekdays">
            <button class="weekday-btn" data-day="1" onclick="toggleWeekday(this)">一</button>
            <button class="weekday-btn" data-day="2" onclick="toggleWeekday(this)">二</button>
            <button class="weekday-btn" data-day="3" onclick="toggleWeekday(this)">三</button>
            <button class="weekday-btn" data-day="4" onclick="toggleWeekday(this)">四</button>
            <button class="weekday-btn" data-day="5" onclick="toggleWeekday(this)">五</button>
            <button class="weekday-btn" data-day="6" onclick="toggleWeekday(this)">六</button>
            <button class="weekday-btn" data-day="0" onclick="toggleWeekday(this)">日</button>
          </div>
          <div class="schedule-time-row">
            <span>在</span>
            <input type="time" id="scheduleWeeklyTime" class="form-input form-input-sm" value="09:00">
            <span>执行</span>
          </div>
        </div>
        <div id="scheduleMonthly" class="schedule-config hidden">
          <div class="schedule-time-row">
            <span>每月第</span>
            <input type="number" id="scheduleMonthlyDay" class="form-input form-input-sm" value="1" min="1" max="31">
            <span>天</span>
            <input type="time" id="scheduleMonthlyTime" class="form-input form-input-sm" value="09:00">
            <span>执行</span>
          </div>
        </div>
      </div>
      <div class="form-group">
        <label>结束条件</label>
        <div class="schedule-end-options">
          <label class="checkbox-label">
            <input type="checkbox" id="scheduleEndEnabled" onchange="toggleScheduleEnd()">
            <span>设置结束时间</span>
          </label>
          <input type="datetime-local" id="scheduleEndDate" class="form-input hidden">
        </div>
        <div class="schedule-end-options">
          <label class="checkbox-label">
            <input type="checkbox" id="scheduleMaxEnabled" onchange="toggleScheduleMax()">
            <span>限制执行次数</span>
          </label>
          <input type="number" id="scheduleMaxExecutions" class="form-input form-input-sm hidden" value="10" min="1">
        </div>
      </div>
      <div class="form-group">
        <label>智能体设置</label>
        <div id="scheduledAgentSelect" class="agent-select-list"></div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-ghost" onclick="hideNewScheduledTaskModal()">取消</button>
      <button id="scheduledTaskSubmitBtn" class="btn btn-primary" onclick="submitScheduledTask()">创建任务</button>
    </div>
  </div>
</div>

<!-- Scheduled Task Detail Panel -->
<div id="scheduledTaskPanel" class="schedule-panel hidden">
  <div class="schedule-panel-header">
    <span class="schedule-panel-title">⏰ 定时任务详情</span>
    <button class="schedule-panel-close" onclick="hideScheduledTaskPanel()">×</button>
  </div>
  <div class="schedule-panel-content">
    <div class="schedule-info-section">
      <div class="schedule-info-label">任务名称</div>
      <div id="taskDetailTitle" class="schedule-info-value">-</div>
    </div>
    <div class="schedule-info-section">
      <div class="schedule-info-label">执行计划</div>
      <div id="taskDetailSchedule" class="schedule-info-value">-</div>
    </div>
    <div class="schedule-info-section">
      <div class="schedule-info-label">下次执行</div>
      <div id="taskDetailNextRun" class="schedule-info-value">-</div>
    </div>
    <div class="schedule-info-section">
      <div class="schedule-info-label">已执行次数</div>
      <div id="taskDetailExecCount" class="schedule-info-value">-</div>
    </div>
    <div class="schedule-info-section">
      <div class="schedule-info-label">执行历史</div>
      <div id="taskDetailHistory" class="schedule-history-list"></div>
    </div>
    <div class="schedule-panel-actions">
      <button class="btn btn-sm" id="taskToggleBtn" onclick="toggleScheduledTask()">⏸ 暂停</button>
      <button class="btn btn-sm" onclick="runScheduledTaskNow()">▶ 立即执行</button>
      <button class="btn btn-sm btn-danger" onclick="deleteScheduledTask()">✕ 删除</button>
    </div>
  </div>
</div>`;
}