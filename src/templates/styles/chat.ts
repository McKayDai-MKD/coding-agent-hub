/**
 * 聊天相关样式 - Chat, Input, Thinking
 */

export function getChatStyles(): string {
  return `/* Chat Area */
.chat-area{
  flex:1;
  overflow-y:auto;
  padding:20px;
  display:flex;
  flex-direction:column;
  gap:16px;
}
.chat-message{
  max-width:800px;
  width:100%;
  margin:0 auto;
  padding:16px;
  border-radius:12px;
  font-size:14px;
  line-height:1.6;
}
.chat-message-user{
  background:linear-gradient(135deg,rgba(59,130,246,0.15),rgba(59,130,246,0.08));
  border:1px solid rgba(59,130,246,0.25);
}
.chat-message-agent{background:var(--bg-card);border:1px solid var(--border-color)}
.chat-message-error{
  background:rgba(239,68,68,0.1);
  border:1px solid rgba(239,68,68,0.3);
  color:var(--soft-red);
}
.chat-message-header{
  display:flex;
  align-items:center;
  gap:8px;
  margin-bottom:8px;
  font-size:12px;
  color:var(--text-secondary);
}
.chat-message-content{font-family:var(--font-mono);white-space:pre-wrap;word-break:break-word}

/* Thinking Block */
.thinking-block{
  background:linear-gradient(135deg,rgba(139,92,246,0.08),rgba(59,130,246,0.04));
  border-left:3px solid var(--thought-purple);
  border-radius:0 8px 8px 0;
  padding:12px 16px;
  margin-bottom:12px;
}
.thinking-header{
  display:flex;
  align-items:center;
  justify-content:space-between;
  cursor:pointer;
  color:var(--thought-purple);
  font-size:13px;
  font-family:var(--font-mono);
}
.thinking-toggle{font-size:11px;color:var(--text-muted)}
.thinking-content{max-height:0;overflow:hidden;transition:max-height var(--transition-slow)}
.thinking-content.expanded{max-height:1000px}
.thinking-text{
  margin-top:12px;
  font-size:13px;
  font-family:var(--font-mono);
  color:var(--text-secondary);
  white-space:pre-wrap;
  line-height:1.7;
}
.thinking-indicator{
  display:inline-flex;
  align-items:center;
  gap:6px;
  animation:thinking-pulse 1.5s ease-in-out infinite;
}
@keyframes thinking-pulse{0%,100%{opacity:0.6}50%{opacity:1}}

/* Input Area */
.input-area{
  min-height:var(--input-height);
  padding:16px 20px;
  background:var(--bg-secondary);
  border-top:1px solid var(--border-color);
}
.input-container{
  max-width:800px;
  margin:0 auto;
  background:var(--bg-card);
  border:1px solid var(--border-color);
  border-radius:12px;
  padding:12px 16px;
  transition:border-color var(--transition-fast);
}
.input-container:focus-within{border-color:var(--electric-blue)}
.input-textarea{
  width:100%;
  min-height:24px;
  max-height:120px;
  background:transparent;
  border:none;
  outline:none;
  resize:none;
  color:var(--text-primary);
  font-family:var(--font-mono);
  font-size:14px;
  line-height:1.5;
}
.input-textarea::placeholder{color:var(--text-muted)}
.input-footer{
  display:flex;
  justify-content:space-between;
  align-items:center;
  margin-top:8px;
  padding-top:8px;
  border-top:1px solid var(--border-color);
}
.input-hint{font-size:11px;color:var(--text-muted)}
.input-send{
  padding:8px 16px;
  border-radius:8px;
  background:linear-gradient(90deg,var(--electric-blue),var(--thought-purple));
  color:var(--soft-white);
  border:none;
  font-size:13px;
  font-weight:500;
  cursor:pointer;
  transition:opacity var(--transition-fast);
}
.input-send:hover{opacity:0.9}
.input-send:disabled{opacity:0.5;cursor:not-allowed}

/* Task Status Indicator */
.task-status-indicator{
  position:fixed;
  bottom:100px;
  right:20px;
  display:flex;
  align-items:center;
  gap:8px;
  padding:10px 16px;
  background:var(--bg-secondary);
  border:1px solid var(--border-color);
  border-radius:8px;
  box-shadow:0 4px 12px rgba(0,0,0,0.2);
  z-index:100;
  font-size:13px;
}
.task-status-running{
  border-color:var(--electric-blue);
}
.task-status-warning{
  border-color:var(--soft-orange);
}
.task-status-error{
  border-color:var(--soft-red);
}
.task-status-spinner{
  width:16px;
  height:16px;
  border:2px solid var(--border-color);
  border-top-color:var(--electric-blue);
  border-radius:50%;
  animation:spin 1s linear infinite;
}
@keyframes spin{
  to{transform:rotate(360deg)}
}
.task-status-text{
  color:var(--text-secondary);
}

/* Retry Button */
.retry-button{
  display:block;
  width:100%;
  padding:12px 16px;
  margin-top:12px;
  background:linear-gradient(135deg,rgba(251,146,60,0.15),rgba(251,146,60,0.05));
  border:1px solid var(--soft-orange);
  border-radius:8px;
  color:var(--soft-orange);
  font-size:13px;
  cursor:pointer;
  transition:all var(--transition-fast);
}
.retry-button:hover{
  background:linear-gradient(135deg,rgba(251,146,60,0.25),rgba(251,146,60,0.1));
}`;
}