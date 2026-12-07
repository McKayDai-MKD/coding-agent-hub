/**
 * 基础样式
 */

export function getBaseStyles(): string {
  return `/* CSS Reset */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

/* Base Styles */
html{font-size:16px}
body{
  font-family:var(--font-primary);
  background:var(--bg-primary);
  color:var(--text-primary);
  overflow:hidden;
  line-height:1.6;
}
.font-mono{font-family:var(--font-mono)}

/* Layout */
.app-container{
  display:flex;
  height:100vh;
  width:100vw;
  overflow:hidden;
}`;
}