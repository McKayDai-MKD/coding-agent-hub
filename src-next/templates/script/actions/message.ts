/**
 * 消息和UI操作函数
 */

export function getMessageActions(): string {
  return `// Send Message
function sendMessage(){
  const message=inputField.value.trim();
  if(!message||!currentSession)return;
  addMessage('user',message);
  inputField.value='';
  inputField.style.height='auto';
  updateSendButton();
  ws.send(JSON.stringify({type:'execute',sessionId:currentSession.id,prompt:message}));
}

// Handle Stream
function handleStream(content,isThinking){
  if(!thinkingEl){
    thinkingEl=createMessageElement();
    chatArea.appendChild(thinkingEl);
  }
  if(isThinking){
    if(!thinkingTextEl){
      const block=thinkingEl.querySelector('.thinking-content');
      thinkingTextEl=block.querySelector('.thinking-text');
      block.classList.add('expanded');
    }
    thinkingTextEl.textContent+=content;
  }else{
    if(!contentEl)contentEl=thinkingEl.querySelector('.chat-message-content');
    contentEl.textContent+=content;
  }
  chatArea.scrollTop=chatArea.scrollHeight;
}

// Finalize Message
function finalizeMessage(){thinkingEl=null;contentEl=null;thinkingTextEl=null}

// Update UI State
function updateUIState(){
  const hasSession=!!currentSession;
  welcomeView.classList.toggle('hidden',hasSession);
  chatArea.classList.toggle('hidden',!hasSession);
  inputArea.classList.toggle('hidden',!hasSession);
  breadcrumbDivider1.classList.toggle('hidden',!currentProject);
  breadcrumbDivider2.classList.toggle('hidden',!hasSession);
  updateSendButton();
}

// Update Send Button
function updateSendButton(){sendBtn.disabled=!currentSession||!inputField.value.trim()}

// Toggle Sidebar (Mobile)
function toggleSidebar(){sidebar.classList.toggle('open');overlay.classList.toggle('open')}
function closeSidebar(){sidebar.classList.remove('open');overlay.classList.remove('open')}

// Event Listeners
inputField.addEventListener('input',()=>{
  updateSendButton();
  inputField.style.height='auto';
  inputField.style.height=Math.min(inputField.scrollHeight,120)+'px';
});
inputField.addEventListener('keydown',(e)=>{
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendMessage()}
});`;
}