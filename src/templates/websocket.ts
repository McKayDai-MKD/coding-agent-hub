/**
 * WebSocket 相关函数
 */

export function getWebSocketCode(): string {
  return `// Initialize WebSocket
function initWebSocket(){
  ws=new WebSocket(location.protocol.replace('http','ws')+'//'+location.host+'/ws');
  ws.onopen=()=>{
    statusDot.className='status-dot status-online';
    statusText.textContent='Connected';
  };
  ws.onclose=()=>{
    statusDot.className='status-dot status-offline';
    statusText.textContent='Disconnected';
    setTimeout(initWebSocket,3000);
  };
  ws.onmessage=(e)=>handleMessage(JSON.parse(e.data));
}

// Handle WebSocket Message
function handleMessage(msg){
  switch(msg.type){
    case'start':
      thinkingEl=null;
      contentEl=null;
      thinkingTextEl=null;
      break;
    case'stream':
      handleStream(msg.content,msg.isThinking);
      break;
    case'done':
      finalizeMessage();
      break;
    case'error':
      addMessage('error',msg.error);
      break;
    case'permission_request':
      // 显示权限请求弹窗
      showPermissionModal(msg.permissionId,msg.toolName,msg.toolInput,msg.sessionId);
      break;
    case'permission_denied':
      showNotification('Permission denied: '+msg.toolName,'warning');
      break;
    case'git_commit':
      showNotification('Git commit: '+msg.commitHash?.substring(0,7),'success');
      break;
    case'git_conflict':
      showNotification('Git conflict detected!','error');
      break;
    case'pong':
      break;
  }
}`;
}