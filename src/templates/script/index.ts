/**
 * JavaScript 脚本 - 组合所有脚本模块
 */

import { getStateDeclaration, getDomElements } from './state';
import { getWebSocketCode } from './websocket';
import { getRenderCode } from './render';
import { getHandlerCode } from './handlers';
import { getUtilsCode } from './utils';
import { getScheduleCode } from './schedule';
import { getSelectCode } from './select';
import { getConfigViewsCode } from './actions/config-views';
import {
  getThemesScript,
  getCookieScript,
  getThemeToggleScript
} from '../theme-profiles';
import { getMBTIOptionsScript } from '../mbti-profiles';

export function getScript(): string {
  return `<script>
${getThemesScript()}

${getCookieScript()}

${getThemeToggleScript()}

${getMBTIOptionsScript()}

${getStateDeclaration()}

${getDomElements()}

${getUtilsCode()}

${getWebSocketCode()}

${getRenderCode()}

${getHandlerCode()}

${getScheduleCode()}

${getSelectCode()}

${getConfigViewsCode()}

// Initialize
initWebSocket();
loadData();

// 初始化主题
const savedTheme = getCurrentTheme();
applyTheme(savedTheme);

// MBTI Modal Functions
function showMBTIModal() {
  const modal = document.getElementById('mbtiModal');
  if (modal) {
    modal.classList.remove('hidden');
    renderMBTISelector();
  }
}

function hideMBTIModal() {
  const modal = document.getElementById('mbtiModal');
  if (modal) modal.classList.add('hidden');
}

function selectMBTI(type) {
  const profile = MBTI_PROFILES[type];
  if (!profile) return;

  document.getElementById('selectedMBTI').value = type;
  document.getElementById('selectedMBTIEmoji').textContent = profile.emoji;
  document.getElementById('selectedMBTIType').textContent = profile.type;
  document.getElementById('selectedMBTIName').textContent = profile.name;

  hideMBTIModal();
}

function renderMBTISelector() {
  const container = document.getElementById('mbtiGrid');
  if (!container) return;

  const categories = getMBTICategories();
  const currentType = document.getElementById('selectedMBTI')?.value || 'INTP';

  container.innerHTML = categories.map(cat => \`
    <div class="mbti-category">
      <div class="mbti-category-header">
        <span class="mbti-category-icon">\${cat.icon}</span>
        <span class="mbti-category-name">\${cat.name}</span>
      </div>
      <div class="mbti-category-grid">
        \${cat.types.map(type => {
          const p = MBTI_PROFILES[type];
          const isSelected = type === currentType;
          return \`
            <button class="mbti-card \${isSelected ? 'selected' : ''}"
                    onclick="selectMBTI('\${type}')">
              <span class="mbti-card-emoji">\${p.emoji}</span>
              <span class="mbti-card-type">\${p.type}</span>
              <span class="mbti-card-name">\${p.name}</span>
            </button>
          \`;
        }).join('')}
      </div>
    </div>
  \`).join('');
}

// 更新Session MBTI显示
function updateSessionMBTIBadge(mbtiType) {
  const badge = document.getElementById('sessionMBTIBadge');
  const profile = MBTI_PROFILES[mbtiType];
  if (badge && profile) {
    badge.innerHTML = \`\${profile.emoji} \${profile.type}\`;
    badge.classList.remove('hidden');
  } else if (badge) {
    badge.classList.add('hidden');
  }
}
</script>`;
}

// 导出子模块
export { getStateDeclaration, getDomElements, getWebSocketCode, getRenderCode, getHandlerCode, getUtilsCode, getScheduleCode };