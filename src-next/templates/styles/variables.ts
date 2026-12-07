/**
 * CSS 变量定义
 * 支持动态主题切换（MBTI 人格类型）+ 金属质感风格
 */

export function getCssVariables(): string {
  return `:root{
  /* 动态主题色（由 JavaScript 根据MBTI类型动态设置） */
  --primary:var(--electric-blue);
  --primary-dark:var(--cool-gray);
  --accent:var(--mint-green);
  /* 主色调 */
  --deep-navy:#1a1f36;
  --electric-blue:#3b82f6;
  --cool-gray:#6b7280;
  /* 辅助色 */
  --soft-white:#f8fafc;
  --mint-green:#10b981;
  --warm-amber:#f59e0b;
  --soft-red:#ef4444;
  --soft-orange:#fb923c;
  /* Thinking 专用 */
  --thought-purple:#8b5cf6;
  --insight-gold:#fbbf24;
  /* 背景色（金属质感） */
  --bg-primary:linear-gradient(135deg,#0d1117 0%,#161b22 50%,#0d1117 100%);
  --bg-secondary:rgba(22,27,34,0.95);
  --bg-tertiary:rgba(33,38,45,0.8);
  --bg-card:linear-gradient(145deg,#1a1f2e,#21262f);
  /* 金属光泽效果 */
  --metallic-shine:linear-gradient(135deg,rgba(255,255,255,0.08) 0%,rgba(255,255,255,0.02) 50%,rgba(255,255,255,0.08) 100%);
  --metallic-border:1px solid rgba(100,116,139,0.25);
  --metallic-glow:0 0 15px rgba(59,130,246,0.15);
  /* 强调金属色 */
  --accent-cyan:#22d3ee;
  --accent-purple:#a78bfa;
  --accent-pink:#f472b6;
  /* 边框 */
  --border-color:rgba(100,116,139,0.25);
  --border-hover:var(--primary);
  /* 文字 */
  --text-primary:#e2e8f0;
  --text-secondary:#94a3b8;
  --text-muted:#64748b;
  /* 字体 */
  --font-primary:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
  --font-mono:'JetBrains Mono','Fira Code','Consolas',monospace;
  /* 尺寸 */
  --sidebar-width:240px;
  --agentbar-width:200px;
  --header-height:56px;
  --input-height:80px;
  /* 动画 */
  --transition-fast:100ms ease-out;
  --transition-normal:200ms ease-in-out;
  --transition-slow:300ms ease-out;
}`;
}