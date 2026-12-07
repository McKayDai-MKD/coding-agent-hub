/**
 * WebSocket 相关函数
 */

export function getWebSocketCode(): string {
  return `// 当前任务状态
let currentTaskId=null;
let canRetryTask=false;

// Initialize WebSocket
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
      currentTaskId=msg.taskId||null;
      canRetryTask=false;
      showTaskStatus('running','Executing...');
      break;
    case'stream':
      handleStream(msg.content,msg.isThinking);
      break;
    case'done':
      finalizeMessage();
      hideTaskStatus();
      if(msg.exitCode!==0){
        showTaskStatus('warning','Task completed with warnings');
      }
      break;
    case'error':
      addMessage('error',msg.error);
      canRetryTask=msg.canRetry||false;
      if(canRetryTask){
        showRetryButton(msg.error);
      }
      hideTaskStatus();
      break;
    case'task_incomplete':
      canRetryTask=msg.canRetry||false;
      if(canRetryTask){
        showRetryButton(msg.message);
      }
      break;
    case'timeout':
      addMessage('error','Task timed out: '+(msg.message||''));
      canRetryTask=msg.canRetry||false;
      if(canRetryTask){
        showRetryButton('Task timed out. Click to retry.');
      }
      hideTaskStatus();
      break;
    case'warning':
      addMessage('warning',msg.message||msg.content||'Warning');
      break;
    case'permission_request':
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
    case'retry_start':
      showTaskStatus('running',msg.message||'Retrying...');
      break;
    case'pong':
      break;
  }
}

// Show Task Status Indicator
function showTaskStatus(status,message){
  const indicator=document.getElementById('taskStatusIndicator');
  if(!indicator){
    const el=document.createElement('div');
    el.id='taskStatusIndicator';
    el.className='task-status-indicator task-status-'+status;
    el.innerHTML='<span class="task-status-spinner"></span><span class="task-status-text">'+message+'</span>';
    document.querySelector('.main-content')?.appendChild(el);
  }else{
    indicator.className='task-status-indicator task-status-'+status;
    indicator.querySelector('.task-status-text').textContent=message;
    indicator.style.display='flex';
  }
}

// Hide Task Status Indicator
function hideTaskStatus(){
  const indicator=document.getElementById('taskStatusIndicator');
  if(indicator){
    indicator.style.display='none';
  }
}

// Show Retry Button
function showRetryButton(message){
  const existing=document.getElementById('retryButton');
  if(existing)existing.remove();

  const btn=document.createElement('button');
  btn.id='retryButton';
  btn.className='retry-button';
  btn.innerHTML='🔄 '+message;
  btn.onclick=()=>retryTask();
  chatArea.appendChild(btn);
  chatArea.scrollTop=chatArea.scrollHeight;
}

// Retry Failed Task
function retryTask(){
  if(!currentTaskId||!currentSession)return;
  document.getElementById('retryButton')?.remove();
  ws.send(JSON.stringify({
    type:'retry',
    sessionId:currentSession.id,
    taskId:currentTaskId
  }));
}`;
}