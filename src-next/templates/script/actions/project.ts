/**
 * 项目操作函数
 */

export function getProjectActions(): string {
  return `// Show New Project Modal
function showNewProjectModal(){
  const name=prompt('Project name:');
  if(name&&name.trim())createProject(name.trim());
}

// Create Project
async function createProject(name){
  try{
    const project=await fetch('/api/projects',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:name,workspace:'/workspaces/'+name})
    }).then(r=>r.json());
    projectsData.unshift(project);
    renderProjects(projectsData);
    selectProject(project.id);
  }catch(err){console.error('Failed to create project:',err)}
}

// Delete Project
async function deleteProject(projectId){
  if(!confirm('Delete this project and all its sessions?'))return;
  try{
    const res=await fetch('/api/projects/'+projectId,{method:'DELETE'});
    if(!res.ok)throw new Error('Delete failed');
    await loadData();
    if(currentProject&&currentProject.id===projectId){
      currentProject=null;
      currentSession=null;
      showProjectsList();
      updateUIState();
      currentProjectEl.textContent='Select project';
      currentSessionEl.textContent='Select session';
      currentAgentEl.textContent='';
    }
  }catch(err){
    console.error('Failed to delete project:',err);
    showNotification('Failed to delete project','error');
  }
}

// Rename Project
async function renameProject(projectId){
  const project=projectsData.find(p=>p.id===projectId);
  if(!project)return;
  const newName=prompt('Enter new project name:',project.name);
  if(!newName||!newName.trim()||newName.trim()===project.name)return;
  try{
    await fetch('/api/projects/'+projectId,{
      method:'PUT',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:newName.trim()})
    });
    await loadData();
    if(currentProject&&currentProject.id===projectId){
      currentProject.name=newName.trim();
      currentProjectEl.textContent=newName.trim();
    }
    showNotification('Project renamed','success');
  }catch(err){
    console.error('Failed to rename project:',err);
    showNotification('Failed to rename project','error');
  }
}`;
}