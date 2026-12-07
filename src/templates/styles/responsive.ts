/**
 * 响应式样式和工具类
 */

export function getResponsiveStyles(): string {
  return `/* Responsive */
@media(max-width:1024px){
  .agent-bar{display:none}
}
@media(max-width:768px){
  .sidebar{
    position:fixed;
    left:calc(-1 * var(--sidebar-width));
    top:0;
    bottom:0;
    z-index:100;
    box-shadow:4px 0 24px rgba(0,0,0,0.3);
  }
  .sidebar.open{left:0}
  .sidebar-overlay{
    display:none;
    position:fixed;
    inset:0;
    background:rgba(0,0,0,0.5);
    z-index:99;
  }
  .sidebar-overlay.open{display:block}
  .main-header-breadcrumb{font-size:12px}
  .chat-message{padding:12px;font-size:13px}
  .input-area{padding:12px}
  .mobile-menu-btn{display:flex!important}
}
@media(min-width:769px){
  .mobile-menu-btn{display:none!important}
}

/* Scrollbar */
::-webkit-scrollbar{width:6px;height:6px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:var(--border-color);border-radius:3px}
::-webkit-scrollbar-thumb:hover{background:var(--text-muted)}

/* Utilities */
.hidden{display:none!important}
.text-center{text-align:center}
.text-muted{color:var(--text-muted)}
.mt-2{margin-top:8px}
.mb-2{margin-bottom:8px}
.p-2{padding:8px}`;
}