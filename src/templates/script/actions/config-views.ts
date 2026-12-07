/**
 * 配置视图组件 - MCP、技能、系统配置 (压缩版)
 */

export function getConfigViewsCode(): string {
  return `// Configuration Views
function showSkillsView(){showEmptyView('skillsView','⚡ AI技能','自定义AI技能和工具管理','⚡','AI技能管理')}
function showKnowledgeView(){showEmptyView('knowledgeView','📚 企业知识库','企业知识管理与检索','📚','知识库管理')}
function showIntegrationView(){showEmptyView('integrationView','🔗 业务系统集成','企业业务系统对接配置','🔗','系统集成')}
function showConfigView(){hideAllMainViews();currentProjectEl.textContent='配置中心';currentSessionEl.textContent='';currentAgentEl.textContent='';breadcrumbDivider1.classList.add('hidden');breadcrumbDivider2.classList.add('hidden')}

function showEmptyView(id,title,desc,icon,text){
  hideAllMainViews();currentProjectEl.textContent=title;currentSessionEl.textContent='';currentAgentEl.textContent='';breadcrumbDivider1.classList.add('hidden');breadcrumbDivider2.classList.add('hidden');
  let v=document.getElementById(id);
  if(!v){v=document.createElement('div');v.id=id;v.className='config-view';v.innerHTML='<div class="config-view-header"><h2>'+icon+' '+title+'</h2><p class="config-view-desc">'+desc+'</p></div><div class="config-view-content"><div class="config-empty-state"><div class="config-empty-icon">'+icon+'</div><div class="config-empty-text">'+text+'功能开发中...</div><div class="config-empty-hint">敬请期待</div></div></div>';document.querySelector('.main-content').appendChild(v)}
  v.classList.remove('hidden');closeSidebar();
}

async function showSystemPromptConfig(){
  hideAllMainViews();currentProjectEl.textContent='配置中心';currentSessionEl.textContent='定时任务默认提示词';currentAgentEl.textContent='';breadcrumbDivider1.classList.remove('hidden');breadcrumbDivider2.classList.add('hidden');
  document.querySelectorAll('.sidebar-config-item').forEach(i=>i.classList.remove('active'));event.target.closest('.sidebar-config-item')?.classList.add('active');
  let v=document.getElementById('systemPromptConfigView');
  if(!v){v=document.createElement('div');v.id='systemPromptConfigView';v.className='config-view';document.querySelector('.main-content').appendChild(v)}
  let p='';try{p=(await fetch('/api/config/system-prompt').then(r=>r.json())).prompt||''}catch{}
  v.innerHTML='<div class="config-view-header"><h2>📝 定时任务默认提示词</h2><p class="config-view-desc">创建定时任务时的默认系统提示词模板</p></div><div class="config-view-content"><div class="config-form"><div class="config-form-group"><label class="config-label">默认提示词</label><textarea id="systemPromptInput" class="config-textarea" rows="10">'+escapeHtml(p)+'</textarea><p class="config-hint">创建新定时任务时将自动填充此提示词，可在创建时修改</p></div><div class="config-form-actions"><button class="btn btn-primary" onclick="saveSystemPromptConfig()">💾 保存配置</button></div></div></div>';
  v.classList.remove('hidden');closeSidebar();
}

async function saveSystemPromptConfig(){
  try{
    const resp=await fetch('/api/config/system-prompt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:document.getElementById('systemPromptInput').value})});
    const text=await resp.text();
    let d;
    try{d=JSON.parse(text)}catch{return showNotification('保存失败: 服务器返回无效响应','error')}
    if(d.success){showNotification('系统提示词已保存','success')}else{showNotification('保存失败: '+(d.error||'未知错误'),'error')}
  }catch(e){showNotification('保存失败: '+e.message,'error')}
}

async function showAgentConfig(){
  hideAllMainViews();currentProjectEl.textContent='配置中心';currentSessionEl.textContent='Agent 配置';currentAgentEl.textContent='';breadcrumbDivider1.classList.remove('hidden');breadcrumbDivider2.classList.add('hidden');
  document.querySelectorAll('.sidebar-config-item').forEach(i=>i.classList.remove('active'));event.target.closest('.sidebar-config-item')?.classList.add('active');
  let v=document.getElementById('agentConfigView');if(!v){v=document.createElement('div');v.id='agentConfigView';v.className='config-view';document.querySelector('.main-content').appendChild(v)}
  let agents=[];try{agents=await fetch('/api/agents').then(r=>r.json())}catch{}
  const list=agents.length?agents.map(a=>'<div class="agent-config-card" onclick="editAgentConfig(\\''+a.id+'\\')"><div class="agent-config-header"><span class="agent-config-icon">🤖</span><span class="agent-config-name">'+escapeHtml(a.name||a.id)+'</span><span class="agent-config-id">'+escapeHtml(a.id)+'</span></div><div class="agent-config-meta"><span>模型: '+(a.model||'-')+'</span><span>类型: '+(a.type||'-')+'</span></div></div>').join(''):'<div class="text-muted" style="padding:20px;text-align:center">暂无 Agent 配置</div>';
  v.innerHTML='<div class="config-view-header"><h2>🤖 Agent 配置</h2><p class="config-view-desc">管理各个智能体的 JSON 配置</p></div><div class="config-view-content"><div class="agent-config-list">'+list+'</div><div class="config-form-actions" style="margin-top:16px"><button class="btn btn-ghost" onclick="showAddAgentModal()">+ 添加 Agent</button></div></div>';
  v.classList.remove('hidden');closeSidebar();
}

async function editAgentConfig(id){
  try{const a=await fetch('/api/agents/'+id).then(r=>r.json());if(!a)return showNotification('Agent 不存在','error');
  const m=document.createElement('div');m.className='modal-overlay';m.id='agentConfigModal';
  m.innerHTML='<div class="modal-content modal-large"><div class="modal-header"><h3>编辑 Agent: '+escapeHtml(a.name||a.id)+'</h3><button class="modal-close" onclick="closeAgentConfigModal()">×</button></div><div class="modal-body"><div class="config-form-group"><label class="config-label">Agent ID</label><input type="text" class="config-input" value="'+escapeHtml(a.id)+'" disabled></div><div class="config-form-group"><label class="config-label">名称</label><input type="text" id="agentConfigName" class="config-input" value="'+escapeHtml(a.name||'')+'"></div><div class="config-form-group"><label class="config-label">JSON 配置</label><textarea id="agentConfigJson" class="config-textarea config-json" rows="15">'+escapeHtml(JSON.stringify(a.config||{},null,2))+'</textarea></div></div><div class="modal-footer"><button class="btn btn-ghost" onclick="closeAgentConfigModal()">取消</button><button class="btn btn-primary" onclick="saveAgentConfig(\\''+id+'\\')">💾 保存</button></div></div>';
  document.body.appendChild(m)}catch(e){showNotification('加载 Agent 配置失败: '+e.message,'error')}
}

async function saveAgentConfig(id){
  let c={};try{c=JSON.parse(document.getElementById('agentConfigJson').value)}catch{return showNotification('JSON 格式错误','error')}
  try{const d=await fetch('/api/agents/'+id,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:document.getElementById('agentConfigName').value,config:c})}).then(r=>r.json());
  if(d.success){showNotification('Agent 配置已保存','success');closeAgentConfigModal();showAgentConfig()}else showNotification('保存失败: '+(d.error||'未知错误'),'error')}catch(e){showNotification('保存失败: '+e.message,'error')}
}

function closeAgentConfigModal(){document.getElementById('agentConfigModal')?.remove()}
function closeAddAgentModal(){document.getElementById('addAgentModal')?.remove()}

function showAddAgentModal(){
  const m=document.createElement('div');m.className='modal-overlay';m.id='addAgentModal';
  m.innerHTML='<div class="modal-content"><div class="modal-header"><h3>添加 Agent</h3><button class="modal-close" onclick="closeAddAgentModal()">×</button></div><div class="modal-body"><div class="config-form-group"><label class="config-label">Agent ID</label><input type="text" id="newAgentId" class="config-input" placeholder="唯一标识符"></div><div class="config-form-group"><label class="config-label">名称</label><input type="text" id="newAgentName" class="config-input" placeholder="显示名称"></div><div class="config-form-group"><label class="config-label">JSON 配置</label><textarea id="newAgentJson" class="config-textarea config-json" rows="10">{}</textarea></div></div><div class="modal-footer"><button class="btn btn-ghost" onclick="closeAddAgentModal()">取消</button><button class="btn btn-primary" onclick="createAgent()">✓ 创建</button></div></div>';
  document.body.appendChild(m);
}

async function createAgent(){
  const id=document.getElementById('newAgentId').value.trim(),name=document.getElementById('newAgentName').value.trim();
  if(!id)return showNotification('Agent ID 不能为空','error');
  let c={};try{c=JSON.parse(document.getElementById('newAgentJson').value)}catch{return showNotification('JSON 格式错误','error')}
  try{const d=await fetch('/api/agents',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,name,config:c})}).then(r=>r.json());
  if(d.success){showNotification('Agent 已创建','success');closeAddAgentModal();showAgentConfig()}else showNotification('创建失败: '+(d.error||'未知错误'),'error')}catch(e){showNotification('创建失败: '+e.message,'error')}
}

function hideAllMainViews(){
  welcomeView.classList.add('hidden');chatArea.classList.add('hidden');inputArea.classList.add('hidden');
  ['scheduleDetailView','skillsView','knowledgeView','integrationView','systemPromptConfigView','agentConfigView'].forEach(id=>document.getElementById(id)?.classList.add('hidden'));
}`;
}