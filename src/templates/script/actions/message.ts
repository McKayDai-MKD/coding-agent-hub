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

// Stream buffer for typewriter effect
let streamBuffer={thinking:'',content:''};
let streamTimer=null;

// Handle Stream with typewriter effect
function handleStream(content,isThinking){
  if(!thinkingEl){
    thinkingEl=createMessageElement();
    chatArea.appendChild(thinkingEl);
  }

  // Add to buffer
  if(isThinking){
    streamBuffer.thinking+=content;
  }else{
    streamBuffer.content+=content;
  }

  // Start typewriter if not running
  if(!streamTimer){
    streamTimer=setInterval(()=>{
      let didOutput=false;

      // Output thinking content
      if(streamBuffer.thinking.length>0){
        if(!thinkingTextEl){
          const block=thinkingEl.querySelector('.thinking-content');
          thinkingTextEl=block.querySelector('.thinking-text');
          block.classList.add('expanded');
        }
        const char=streamBuffer.thinking[0];
        streamBuffer.thinking=streamBuffer.thinking.slice(1);
        thinkingTextEl.textContent+=char;
        didOutput=true;
      }

      // Output regular content
      if(streamBuffer.content.length>0){
        if(!contentEl)contentEl=thinkingEl.querySelector('.chat-message-content');
        const char=streamBuffer.content[0];
        streamBuffer.content=streamBuffer.content.slice(1);
        contentEl.textContent+=char;
        didOutput=true;
      }

      // Stop if both buffers empty
      if(!didOutput){
        clearInterval(streamTimer);
        streamTimer=null;
      }

      chatArea.scrollTop=chatArea.scrollHeight;
    },15); // 15ms per character
  }
}

// Finalize Message
function finalizeMessage(){
  // Flush remaining buffer
  if(streamBuffer.thinking.length>0&&thinkingTextEl){
    thinkingTextEl.textContent+=streamBuffer.thinking;
    streamBuffer.thinking='';
  }
  if(streamBuffer.content.length>0&&contentEl){
    contentEl.textContent+=streamBuffer.content;
    streamBuffer.content='';
  }
  if(streamTimer){
    clearInterval(streamTimer);
    streamTimer=null;
  }
  thinkingEl=null;contentEl=null;thinkingTextEl=null;
}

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