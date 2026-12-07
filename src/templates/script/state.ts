/**
 * 状态管理和 DOM 元素引用
 */

export function getStateDeclaration(): string {
  return `// State
let ws=null;
let projectsData=[];
let sessionsData=[];
let currentProject=null;
let currentSession=null;
let currentAgent=null;
let currentScheduleTaskId=null;
let selectedAgentId=null;
let thinkingEl=null;
let contentEl=null;
let thinkingTextEl=null;`;
}

export function getDomElements(): string {
  return `// DOM Elements
const sidebar=document.getElementById('sidebar');
const overlay=document.getElementById('overlay');
const statusDot=document.getElementById('statusDot');
const statusText=document.getElementById('statusText');
const projectsParent=document.getElementById('projectsParent');
const tasksParent=document.getElementById('tasksParent');
const projectList=document.getElementById('projectList');
const scheduledTaskList=document.getElementById('scheduledTaskList');
const chatArea=document.getElementById('chatArea');
const welcomeView=document.getElementById('welcomeView');
const inputArea=document.getElementById('inputArea');
const inputField=document.getElementById('inputField');
const sendBtn=document.getElementById('sendBtn');
const currentProjectEl=document.getElementById('currentProject');
const currentSessionEl=document.getElementById('currentSession');
const currentAgentEl=document.getElementById('currentAgent');
const breadcrumbDivider1=document.getElementById('breadcrumbDivider1');
const breadcrumbDivider2=document.getElementById('breadcrumbDivider2');
const newSessionModal=document.getElementById('newSessionModal');
const agentSelectList=document.getElementById('agentSelectList');`;
}