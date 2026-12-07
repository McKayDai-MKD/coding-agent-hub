/**
 * 主题配置 - 白天/黑夜模式
 */

export interface ThemeProfile {
  id: string;
  name: string;
  icon: string;
  theme: {
    primary: string;
    primaryHover: string;
    accent: string;
    background: string;
    surface: string;
    surfaceHover: string;
    border: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    success: string;
    warning: string;
    error: string;
  };
}

export const THEMES: Record<string, ThemeProfile> = {
  dark: {
    id: 'dark',
    name: '黑夜模式',
    icon: '🌙',
    theme: {
      primary: '#3b82f6',
      primaryHover: '#2563eb',
      accent: '#10b981',
      background: '#0f1219',
      surface: '#1a1f36',
      surfaceHover: '#252b3b',
      border: '#2d3548',
      text: '#f8fafc',
      textSecondary: '#94a3b8',
      textMuted: '#6b7280',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444'
    }
  },
  light: {
    id: 'light',
    name: '白天模式',
    icon: '☀️',
    theme: {
      primary: '#2563eb',
      primaryHover: '#1d4ed8',
      accent: '#059669',
      background: '#f8fafc',
      surface: '#ffffff',
      surfaceHover: '#f1f5f9',
      border: '#e2e8f0',
      text: '#1e293b',
      textSecondary: '#64748b',
      textMuted: '#94a3b8',
      success: '#059669',
      warning: '#d97706',
      error: '#dc2626'
    }
  }
};

export const DEFAULT_THEME = 'dark';

// Cookie 操作函数
export function getCookieScript(): string {
  return `
// Cookie 操作
function setCookie(name, value, days = 365) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = name + '=' + encodeURIComponent(value) + '; expires=' + expires + '; path=/; SameSite=Lax';
}

function getCookie(name) {
  const value = document.cookie.split('; ').find(row => row.startsWith(name + '='));
  return value ? decodeURIComponent(value.split('=')[1]) : null;
}

// 获取当前主题
function getCurrentTheme() {
  const saved = getCookie('app_theme');
  return saved && THEMES[saved] ? saved : '${DEFAULT_THEME}';
}

// 应用主题
function applyTheme(themeId) {
  const profile = THEMES[themeId];
  if (!profile) return;

  const root = document.documentElement;
  const t = profile.theme;

  root.style.setProperty('--primary', t.primary);
  root.style.setProperty('--primary-hover', t.primaryHover);
  root.style.setProperty('--accent', t.accent);
  root.style.setProperty('--bg-primary', t.background);
  root.style.setProperty('--bg-secondary', t.surface);
  root.style.setProperty('--bg-tertiary', t.surfaceHover);
  root.style.setProperty('--bg-card', t.surface);
  root.style.setProperty('--border-color', t.border);
  root.style.setProperty('--border-hover', t.primary);
  root.style.setProperty('--text-primary', t.text);
  root.style.setProperty('--text-secondary', t.textSecondary);
  root.style.setProperty('--text-muted', t.textMuted);
  root.style.setProperty('--deep-navy', t.surface);
  root.style.setProperty('--electric-blue', t.primary);
  root.style.setProperty('--mint-green', t.success);
  root.style.setProperty('--warm-amber', t.warning);
  root.style.setProperty('--soft-red', t.error);

  // 更新主题按钮图标
  const themeBtn = document.getElementById('themeToggleBtn');
  if (themeBtn) {
    themeBtn.innerHTML = '<span class="theme-icon">' + profile.icon + '</span>';
    themeBtn.title = profile.name;
  }

  // 保存到 Cookie
  setCookie('app_theme', themeId);

  // 更新 body class
  document.body.classList.remove('theme-dark', 'theme-light');
  document.body.classList.add('theme-' + themeId);
}
`;
}

// 主题切换脚本
export function getThemeToggleScript(): string {
  return `
// 切换主题
function toggleTheme() {
  const current = getCurrentTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
}
`;
}

// 获取主题配置数据（供前端使用）
export function getThemesScript(): string {
  return `
const THEMES = ${JSON.stringify(THEMES, null, 2)};
`;
}