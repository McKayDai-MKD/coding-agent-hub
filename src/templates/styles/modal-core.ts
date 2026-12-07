/**
 * 弹窗基础样式
 */

export function getModalStyles(): string {
  return `/* Modal */
.modal{
  position:fixed;inset:0;
  background:rgba(0,0,0,0.6);
  display:flex;
  align-items:center;
  justify-content:center;
  z-index:1000;
}
.modal-content{
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:12px;
  width:100%;max-width:400px;
  margin:20px;
}
.modal-header{
  display:flex;
  justify-content:space-between;
  align-items:center;
  padding:16px 20px;
  border-bottom:1px solid var(--border-color);
}
.modal-header h3{font-size:16px;font-weight:500;margin:0}
.modal-close{
  background:none;
  border:none;
  color:var(--text-muted);
  font-size:20px;
  cursor:pointer;
  padding:0;
  line-height:1;
}
.modal-close:hover{color:var(--text-primary)}
.modal-body{padding:20px}
.modal-footer{
  display:flex;
  justify-content:flex-end;
  gap:8px;
  padding:16px 20px;
  border-top:1px solid var(--border-color);
}

/* Permission Modal */
.permission-modal{max-width:500px}
.permission-header{display:flex;align-items:center;gap:12px}
.permission-icon{font-size:24px}
.permission-tool{
  display:flex;
  gap:8px;
  padding:12px;
  background:var(--bg-card);
  border-radius:8px;
  margin-bottom:12px;
}
.permission-label{font-size:12px;color:var(--text-muted)}
.permission-value{
  font-size:14px;
  font-weight:500;
  color:var(--thought-purple);
  font-family:var(--font-mono);
}
.permission-details{
  background:var(--bg-card);
  border-radius:8px;
  padding:12px;
}
.permission-code{
  font-family:var(--font-mono);
  font-size:11px;
  color:var(--text-primary);
  margin:0;
  white-space:pre-wrap;
  word-break:break-all;
  max-height:200px;
  overflow-y:auto;
}
.permission-footer{display:flex;justify-content:center;gap:16px}`;
}