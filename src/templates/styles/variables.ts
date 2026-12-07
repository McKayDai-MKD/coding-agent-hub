/**
 * CSS 变量定义
 * 企业级专业主题 - 简洁现代
 */

export function getCssVariables(): string {
  return `:root{
  /* 主题色 - 专业蓝 */
  --primary:#2563eb;
  --primary-hover:#1d4ed8;
  --primary-light:#3b82f6;
  --accent:#0ea5e9;

  /* 品牌色 */
  --brand-primary:#0f172a;
  --brand-accent:#0ea5e9;

  /* 基础色 */
  --deep-navy:#0f172a;
  --electric-blue:#0ea5e9;
  --cool-gray:#64748b;

  /* 辅助色 */
  --soft-white:#f8fafc;
  --mint-green:#22c55e;
  --warm-amber:#f59e0b;
  --soft-red:#ef4444;

  /* Thinking 专用 */
  --thought-purple:#8b5cf6;
  --insight-gold:#fbbf24;

  /* 背景色 - 层次分明 */
  --bg-primary:#0f172a;
  --bg-secondary:#1e293b;
  --bg-tertiary:#334155;
  --bg-card:#1e293b;
  --bg-hover:#334155;

  /* 边框 - 清晰边界 */
  --border-color:#1e293b;
  --border-hover:#334155;
  --border-active:#0ea5e9;

  /* 文字 - 高对比度 */
  --text-primary:#f8fafc;
  --text-secondary:#94a3b8;
  --text-muted:#64748b;

  /* 字体 - 专业清晰 */
  --font-primary:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  --font-mono:'JetBrains Mono','Fira Code','Consolas',monospace;

  /* 尺寸 */
  --sidebar-width:260px;
  --agentbar-width:220px;
  --header-height:60px;
  --input-height:80px;

  /* 圆角 */
  --radius-sm:4px;
  --radius-md:6px;
  --radius-lg:8px;
  --radius-xl:12px;

  /* 阴影 */
  --shadow-sm:0 1px 2px rgba(0,0,0,0.3);
  --shadow-md:0 4px 6px rgba(0,0,0,0.4);
  --shadow-lg:0 10px 15px rgba(0,0,0,0.5);

  /* 动画 */
  --transition-fast:150ms ease-out;
  --transition-normal:250ms ease-in-out;
  --transition-slow:350ms ease-out;
}`;
}