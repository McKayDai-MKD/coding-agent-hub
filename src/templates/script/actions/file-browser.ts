/**
 * 可复用文件浏览器组件 (压缩版)
 */

export function getFileBrowserComponent(): string {
  return `// File Browser Component
let fileBrowserState={mode:null,targetId:null,currentPath:'/',workspace:null,taskData:null};

async function openFileBrowser(mode,id,opt={}){
  fileBrowserState={mode,targetId:id,currentPath:opt.initialPath||'/',workspace:opt.workspace||null,taskData:opt.taskData||null};
  const p=getOrCreateFilePanel();p.classList.remove('hidden');
  document.getElementById('filePath').textContent=(opt.workspace||'加载中...')+' /';
  document.getElementById('fileList').innerHTML='<div class="text-muted" style="padding:20px;text-align:center">加载中...</div>';
  await refreshFileBrowser();
}

function closeFileBrowser(){
  document.getElementById('filePanel')?.classList.add('hidden');
  fileBrowserState={mode:null,targetId:null,currentPath:'/',workspace:null,taskData:null};
}

async function showProjectFilePanel(id){
  const p=projectsData.find(x=>x.id===id);if(!p)return;
  await openFileBrowser('project',id,{workspace:p.workspace||'/workspaces/'+p.name});
}

async function showFilePanel(id){if(currentSession)await openFileBrowser('session',id)}

async function showScheduleWorkspace(id){
  try{const t=await fetch('/api/scheduled-tasks/'+id).then(r=>r.json());
  if(!t.workspace)return showNotification('该任务没有设置工作空间','warning');
  await openFileBrowser('scheduled-task',id,{workspace:t.workspace,taskData:t})}catch{showNotification('加载工作空间失败','error')}
}

function hideFilePanel(){closeFileBrowser()}

function getOrCreateFilePanel(){
  let p=document.getElementById('filePanel');
  if(!p){p=document.createElement('div');p.id='filePanel';p.className='file-panel';
  p.innerHTML='<div class="file-panel-header"><span class="file-panel-title">📁 文件浏览器</span><button class="file-panel-close" onclick="closeFileBrowser()">×</button></div><div id="filePath" class="file-panel-path">/</div><div id="fileList" class="file-panel-content"></div><div class="file-actions"><button class="btn btn-sm" onclick="refreshFileBrowser()">🔄 刷新</button><button class="btn btn-sm" onclick="navigateFileBrowserUp()">📁 上级</button></div>';
  document.body.appendChild(p)}return p;
}

async function refreshFileBrowser(){
  const{mode,targetId,currentPath,workspace}=fileBrowserState;
  const urls={'project':'/api/projects/'+targetId+'/browse?path=','session':'/api/sessions/'+targetId+'/browse?path=','scheduled-task':'/api/scheduled-tasks/'+targetId+'/workspace/browse?path='};
  if(!urls[mode])return;
  document.getElementById('fileList').innerHTML='<div class="text-muted" style="padding:20px;text-align:center">加载中...</div>';
  try{const d=await fetch(urls[mode]+encodeURIComponent(currentPath)).then(r=>r.json());
  if(d.error)return document.getElementById('fileList').innerHTML='<div class="text-muted" style="padding:20px;text-align:center;color:var(--soft-red)">'+escapeHtml(d.error)+'</div>';
  document.getElementById('filePath').textContent=(d.workspace||workspace||'')+' '+(currentPath||'/');
  renderFileList(d.items||[],mode,targetId)}catch{document.getElementById('fileList').innerHTML='<div class="text-muted" style="padding:20px;text-align:center;color:var(--soft-red)">加载失败</div>'}
}

function renderFileList(items,mode,id){
  const l=document.getElementById('fileList');
  if(!items.length)return l.innerHTML='<div class="text-muted" style="padding:40px;text-align:center">空目录</div>';
  items.sort((a,b)=>a.type!==b.type?(a.type==='directory'?-1:1):a.name.localeCompare(b.name));
  l.innerHTML=items.map(i=>'<div class="file-item" onclick="handleFileItemClick(\\''+i.type+'\\',\\''+escapeHtml(i.path)+'\\',\\''+escapeHtml(i.name)+'\\')"><span class="file-icon '+(i.type==='directory'?'file-icon-folder':'file-icon-file')+'">'+(i.type==='directory'?'📁':'📄')+'</span><span class="file-name">'+escapeHtml(i.name)+'</span>'+(i.size?'<span class="file-size">'+formatFileSize(i.size)+'</span>':'')+'</div>').join('');
}

async function handleFileItemClick(type,path,name){
  if(type==='directory'){fileBrowserState.currentPath='/'+path;await refreshFileBrowser()}else await viewFileContent(path,name);
}

async function navigateFileBrowserUp(){
  const{currentPath}=fileBrowserState;if(currentPath==='/'||!currentPath)return;
  const p=currentPath.split('/').filter(x=>x);p.pop();
  fileBrowserState.currentPath=p.length?'/'+p.join('/'):'/';
  await refreshFileBrowser();
}

async function viewFileContent(path,name){
  const{mode,targetId}=fileBrowserState;
  const urls={'project':'/api/projects/'+targetId+'/browse/content?path=','session':'/api/sessions/'+targetId+'/browse/content?path=','scheduled-task':'/api/scheduled-tasks/'+targetId+'/workspace/browse/content?path='};
  if(!urls[mode])return;
  try{const d=await fetch(urls[mode]+encodeURIComponent(path)).then(r=>r.json());
  if(d.error)return showNotification(d.error,'error');
  const v=getOrCreateFileViewer();document.getElementById('fileViewerTitle').textContent=name;document.getElementById('fileViewerCode').textContent=d.content;v.classList.remove('hidden')}catch{showNotification('加载文件失败','error')}
}

function getOrCreateFileViewer(){
  let v=document.getElementById('fileViewer');
  if(!v){v=document.createElement('div');v.id='fileViewer';v.className='file-viewer';
  v.innerHTML='<div class="file-viewer-header"><span id="fileViewerTitle" class="file-viewer-title">-</span><button class="file-viewer-close" onclick="hideFileViewer()">×</button></div><div class="file-viewer-content"><pre id="fileViewerCode" class="file-viewer-code"></pre></div>';
  document.body.appendChild(v)}return v;
}

function hideFileViewer(){document.getElementById('fileViewer')?.classList.add('hidden')}

function formatFileSize(b){
  if(b<1024)return b+' B';if(b<1024*1024)return(b/1024).toFixed(1)+' KB';
  if(b<1024*1024*1024)return(b/1024/1024).toFixed(1)+' MB';return(b/1024/1024/1024).toFixed(1)+' GB';
}

// Legacy API compatibility
async function loadProjectFileList(id){fileBrowserState={mode:'project',targetId:id,currentPath:'/',workspace:null,taskData:null};await refreshFileBrowser()}
async function loadFileList(id){fileBrowserState={mode:'session',targetId:id,currentPath:'/',workspace:null,taskData:null};await refreshFileBrowser()}
async function navigateProjectFolder(p){fileBrowserState.currentPath='/'+p;await refreshFileBrowser()}
async function navigateToFolder(p){fileBrowserState.currentPath='/'+p;await refreshFileBrowser()}
async function goToParentFolder(){await navigateFileBrowserUp()}
async function refreshFileList(){await refreshFileBrowser()}
async function viewProjectFile(p){await viewFileContent(p,p.split('/').pop())}
async function viewFile(p){await viewFileContent(p,p.split('/').pop())}`;
}