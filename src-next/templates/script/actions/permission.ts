/**
 * 权限操作函数
 */

export function getPermissionActions(): string {
  return `// Permission State
let currentPermissionRequest=null;
const permissionModal=document.getElementById('permissionModal');

// Show Permission Modal
function showPermissionModal(permissionId,toolName,toolInput,sessionId){
  currentPermissionRequest={permissionId,toolName,toolInput,sessionId};

  document.getElementById('permissionToolName').textContent=toolName;
  document.getElementById('permissionDetails').textContent=JSON.stringify(toolInput,null,2);

  permissionModal.classList.remove('hidden');
}

// Hide Permission Modal
function hidePermissionModal(){
  permissionModal.classList.add('hidden');
  currentPermissionRequest=null;
}

// Approve Permission
async function approvePermission(){
  if(!currentPermissionRequest)return;

  const{permissionId,sessionId}=currentPermissionRequest;

  try{
    await fetch('/api/permission/response',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        permissionId,
        sessionId,
        approved:true
      })
    });

    hidePermissionModal();
    showNotification('Permission approved','success');
  }catch(err){
    console.error('Failed to approve permission:',err);
    showNotification('Failed to send approval','error');
  }
}

// Deny Permission
async function denyPermission(){
  if(!currentPermissionRequest)return;

  const{permissionId,sessionId}=currentPermissionRequest;

  try{
    await fetch('/api/permission/response',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        permissionId,
        sessionId,
        approved:false
      })
    });

    hidePermissionModal();
    showNotification('Permission denied','warning');
  }catch(err){
    console.error('Failed to deny permission:',err);
    showNotification('Failed to send denial','error');
  }
}`;
}