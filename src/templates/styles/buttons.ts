/**
 * 按钮和表单样式 - 现代清晰风格
 */

export function getButtonStyles(): string {
  return `/* Buttons */
.btn{
  padding:8px 14px;
  border-radius:6px;
  font-size:12px;
  font-weight:500;
  cursor:pointer;
  border:none;
  transition:all var(--transition-fast);
}
.btn-primary{
  background:var(--primary);
  color:var(--soft-white);
}
.btn-primary:hover{background:var(--primary-hover)}
.btn-ghost{
  background:transparent;
  color:var(--text-secondary);
  border:1px solid var(--border-color);
}
.btn-ghost:hover{background:var(--bg-tertiary)}
.btn-danger{
  background:var(--soft-red);
  color:var(--soft-white);
}
.btn-danger:hover{background:#dc2626}
.btn-success{
  background:var(--mint-green);
  color:#000;
}
.btn-success:hover{background:#3dc96c}
.btn-sm{padding:6px 10px;font-size:11px}

/* Mobile Menu Button */
.mobile-menu-btn{
  width:36px;
  height:36px;
  border-radius:8px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  align-items:center;
  justify-content:center;
  cursor:pointer;
  color:var(--text-secondary);
  font-size:18px;
}`;
}

export function getFormStyles(): string {
  return `/* Form */
.form-group{margin-bottom:16px}
.form-group:last-child{margin-bottom:0}
.form-group label{display:block;font-size:12px;color:var(--text-secondary);margin-bottom:8px}
.required{color:var(--soft-red)}
.form-input{
  width:100%;
  padding:10px 12px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:var(--text-primary);
  font-size:14px;
  outline:none;
  transition:border-color var(--transition-fast);
}
.form-input:focus{border-color:var(--primary)}
.form-input::placeholder{color:var(--text-muted)}
.form-input-sm{width:80px;padding:6px 8px}
.form-select-sm{width:100px;padding:6px 8px}
.form-select{
  width:100%;
  padding:10px 12px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:var(--text-primary);
  font-size:14px;
  outline:none;
  cursor:pointer;
}
.form-textarea{
  width:100%;
  min-height:80px;
  padding:10px 12px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:6px;
  color:var(--text-primary);
  font-size:14px;
  font-family:var(--font-mono);
  outline:none;
  resize:vertical;
  transition:border-color var(--transition-fast);
}
.form-textarea:focus{border-color:var(--primary)}
.form-hint{font-size:11px;color:var(--text-muted);margin-top:4px}
.form-preview{
  font-size:12px;
  margin-top:6px;
  padding:8px 10px;
  background:var(--bg-tertiary);
  border-radius:6px;
  font-family:var(--font-mono);
  color:var(--text-secondary);
}

/* Checkbox */
.checkbox-label{
  display:flex;
  align-items:center;
  gap:6px;
  cursor:pointer;
  font-size:13px;
  color:var(--text-secondary);
}
.checkbox-label input{margin:0}

/* Inline Form Group */
.form-group-inline{
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:8px;
  margin-bottom:8px;
}
.form-label-sm{
  font-size:12px;
  color:var(--text-secondary);
  white-space:nowrap;
}`;
}