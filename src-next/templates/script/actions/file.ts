/**
 * 文件浏览器操作函数
 */

export function getFileActions(): string {
  return `// File Browser State
let currentFilePath='/';
let currentBrowseMode='session';
let currentBrowseId=null;

// Show Project File Panel
async function showProjectFilePanel(projectId){
  const project=projectsData.find(p=>p.id===projectId);
  if(!project)return;

  currentBrowseMode='project';
  currentBrowseId=projectId;
  currentFilePath='/';

  const filePanel=document.getElementById('filePanel');
  filePanel.classList.remove('hidden');
  await loadProjectFileList(projectId);
}

// Load Project File List
async function loadProjectFileList(projectId){
  const project=projectsData.find(p=>p.id===projectId);
  if(!project)return;

  const workspace=project.workspace||'/workspaces/'+project.name;

  try{
    const data=await fetch('/api/projects/'+projectId+'/browse?path='+encodeURIComponent(currentFilePath)).then(r=>r.json());
    document.getElementById('filePath').textContent=(currentFilePath||'/')+' ('+workspace+')';
    const list=document.getElementById('fileList');
    if(data.items&&data.items.length>0){
      list.innerHTML=data.items.map(item=>\`
        <div class="file-item" onclick="\${item.type==='directory'?'navigateProjectFolder(\\''+item.path+'\\')':'viewProjectFile(\\''+item.path+'\\')'}">
          <span class="file-icon \${item.type==='directory'?'file-icon-folder':'file-icon-file'}">\${item.type==='directory'?'📁':'📄'}</span>
          <span class="file-name">\${escapeHtml(item.name)}</span>
          \${item.size?\`<span class="file-size">\${formatFileSize(item.size)}</span>\`:''}
        </div>
      \`).join('');
    }else{
      list.innerHTML='<div class="text-muted" style="padding:16px;text-align:center">Empty directory</div>';
    }
  }catch(err){
    console.error('Failed to load file list:',err);
    showNotification('Failed to load files','error');
  }
}

// Navigate Project Folder
async function navigateProjectFolder(path){
  currentFilePath='/'+path;
  await loadProjectFileList(currentBrowseId);
}

// View Project File
async function viewProjectFile(path){
  const fileViewer=document.getElementById('fileViewer');
  try{
    const data=await fetch('/api/projects/'+currentBrowseId+'/browse/content?path='+encodeURIComponent(path)).then(r=>r.json());
    if(data.error){
      showNotification(data.error,'error');
      return;
    }
    document.getElementById('fileViewerTitle').textContent=path;
    document.getElementById('fileViewerCode').textContent=data.content;
    fileViewer.classList.remove('hidden');
  }catch(err){
    console.error('Failed to view file:',err);
    showNotification('Failed to load file','error');
  }
}

// Show Session File Panel
async function showFilePanel(sessionId){
  if(!currentSession)return;

  currentBrowseMode='session';
  currentBrowseId=sessionId;
  currentFilePath='/';

  const filePanel=document.getElementById('filePanel');
  filePanel.classList.remove('hidden');
  await loadFileList(sessionId);
}

// Hide File Panel
function hideFilePanel(){
  const filePanel=document.getElementById('filePanel');
  filePanel.classList.add('hidden');
}

// Load File List
async function loadFileList(sessionId){
  if(!currentSession)return;
  try{
    const data=await fetch('/api/sessions/'+sessionId+'/browse?path='+encodeURIComponent(currentFilePath)).then(r=>r.json());
    document.getElementById('filePath').textContent=currentFilePath||'/';
    const list=document.getElementById('fileList');
    if(data.items&&data.items.length>0){
      list.innerHTML=data.items.map(item=>\`
        <div class="file-item" onclick="\${item.type==='directory'?'navigateToFolder(\\''+item.path+'\\')':'viewFile(\\''+item.path+'\\')'}">
          <span class="file-icon \${item.type==='directory'?'file-icon-folder':'file-icon-file'}">\${item.type==='directory'?'📁':'📄'}</span>
          <span class="file-name">\${escapeHtml(item.name)}</span>
          \${item.size?\`<span class="file-size">\${formatFileSize(item.size)}</span>\`:''}
        </div>
      \`).join('');
    }else{
      list.innerHTML='<div class="text-muted" style="padding:16px;text-align:center">Empty directory</div>';
    }
  }catch(err){
    console.error('Failed to load file list:',err);
    showNotification('Failed to load files','error');
  }
}

// Navigate to Folder
async function navigateToFolder(path){
  currentFilePath='/'+path;
  await loadFileList(currentSession.id);
}

// Go to Parent Folder
async function goToParentFolder(){
  if(currentFilePath==='/'||!currentFilePath)return;
  const parts=currentFilePath.split('/').filter(p=>p);
  parts.pop();
  currentFilePath=parts.length>0?'/'+parts.join('/'):'/';

  if(currentBrowseMode==='project'){
    await loadProjectFileList(currentBrowseId);
  }else{
    await loadFileList(currentBrowseId);
  }
}

// Refresh File List
async function refreshFileList(){
  if(currentBrowseMode==='project'){
    await loadProjectFileList(currentBrowseId);
  }else if(currentBrowseId){
    await loadFileList(currentBrowseId);
  }
}

// View File Content
async function viewFile(path){
  if(!currentSession)return;
  try{
    const data=await fetch('/api/sessions/'+currentSession.id+'/browse/content?path='+encodeURIComponent(path)).then(r=>r.json());
    if(data.error){
      showNotification(data.error,'error');
      return;
    }
    document.getElementById('fileViewerTitle').textContent=path;
    document.getElementById('fileViewerCode').textContent=data.content;
    fileViewer.classList.remove('hidden');
  }catch(err){
    console.error('Failed to view file:',err);
    showNotification('Failed to load file','error');
  }
}

// Hide File Viewer
function hideFileViewer(){
  fileViewer.classList.add('hidden');
}

// Format File Size
function formatFileSize(bytes){
  if(bytes<1024)return bytes+' B';
  if(bytes<1024*1024)return (bytes/1024).toFixed(1)+' KB';
  if(bytes<1024*1024*1024)return (bytes/1024/1024).toFixed(1)+' MB';
  return (bytes/1024/1024/1024).toFixed(1)+' GB';
}`;
}