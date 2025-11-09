
import { reactive, readonly } from 'vue';
const state = reactive({ currentUser: JSON.parse(localStorage.getItem('currentUser')||'null'), currentAgent: JSON.parse(localStorage.getItem('currentAgent')||'null') });
function setCurrentUser(user){ state.currentUser=user; if(user) localStorage.setItem('currentUser', JSON.stringify(user)); else localStorage.removeItem('currentUser'); }
function setCurrentAgent(agent){ state.currentAgent=agent; if(agent) localStorage.setItem('currentAgent', JSON.stringify(agent)); else localStorage.removeItem('currentAgent'); }
const UA_KEY='userAccounts';
function _getUserAccounts(){ let list=[]; try{ list=JSON.parse(localStorage.getItem(UA_KEY)||'[]'); }catch{ list=[]; } if(!Array.isArray(list)||list.length===0){ list=[ {employeeNumber:'123456', password:'user123', name:'Degi Chandra'}, {employeeNumber:'789012', password:'user123', name:'User Dua'} ]; localStorage.setItem(UA_KEY, JSON.stringify(list)); } return list; }
function _saveUserAccounts(list){ localStorage.setItem(UA_KEY, JSON.stringify(list)); }
const IA_KEY='itAccounts';
function _getItAccounts(){ let list=[]; try{ list=JSON.parse(localStorage.getItem(IA_KEY)||'[]'); }catch{ list=[]; } if(!Array.isArray(list)||list.length===0){ list=[ {username:'helpdesk', password:'admin123', name:'Helpdesk Team', role:'agent'}, {username:'network', password:'netpass', name:'Network Team', role:'agent'} ]; localStorage.setItem(IA_KEY, JSON.stringify(list)); } return list; }
function _saveItAccounts(list){ localStorage.setItem(IA_KEY, JSON.stringify(list)); }
export function useAuth(){
  const loginUser=(employeeNumber,password)=>{ const acc=_getUserAccounts().find(u=>u.employeeNumber===String(employeeNumber)&&u.password===String(password)); if(!acc) return null; const user={employeeNumber:acc.employeeNumber,name:acc.name||''}; setCurrentUser(user); return user; };
  const logoutUser=()=>setCurrentUser(null); const getCurrentUser=()=>state.currentUser;
  const loginAgent=(username,password)=>{ const acc=_getItAccounts().find(a=>a.username===String(username)&&a.password===String(password)); if(!acc) return null; const agent={username:acc.username,name:acc.name,role:acc.role||'agent'}; setCurrentAgent(agent); return agent; };
  const logoutAgent=()=>setCurrentAgent(null); const getCurrentAgent=()=>state.currentAgent;
  const logoutAll=()=>{ logoutUser(); logoutAgent(); };
  const createUserAccount=({employeeNumber,name,password})=>{ const arr=_getUserAccounts(); if(!employeeNumber||!password) throw new Error('Nomor karyawan & password wajib.'); if(arr.some(u=>u.employeeNumber===String(employeeNumber))) throw new Error('Nomor karyawan sudah terdaftar.'); const rec={employeeNumber:String(employeeNumber),name:String(name||''),password:String(password)}; arr.push(rec); _saveUserAccounts(arr); return rec; };
  const updateUserAccount=(employeeNumber,patch)=>{ const arr=_getUserAccounts(); const i=arr.findIndex(u=>u.employeeNumber===String(employeeNumber)); if(i===-1) throw new Error('User tidak ditemukan'); arr[i]={...arr[i],...patch}; _saveUserAccounts(arr); return arr[i]; };
  const deleteUserAccount=(employeeNumber)=>{ const arr=_getUserAccounts(); const next=arr.filter(u=>u.employeeNumber!==String(employeeNumber)); _saveUserAccounts(next); return true; };
  const getAllUserAccounts=()=>_getUserAccounts();
  const createItAccount=({username,name,password,role='agent'})=>{ const arr=_getItAccounts(); if(!username||!password) throw new Error('Username & password wajib.'); if(arr.some(a=>a.username===String(username))) throw new Error('Username sudah terdaftar.'); const rec={username:String(username),name:String(name||''),password:String(password),role:String(role||'agent')}; arr.push(rec); _saveItAccounts(arr); return rec; };
  const updateItAccount=(username,patch)=>{ const arr=_getItAccounts(); const i=arr.findIndex(a=>a.username===String(username)); if(i===-1) throw new Error('Akun IT tidak ditemukan'); const me=state.currentAgent; if(me && me.username===arr[i].username && patch?.username && patch.username!==arr[i].username) throw new Error('Tidak dapat mengubah username akun yang sedang login'); arr[i]={...arr[i],...patch}; _saveItAccounts(arr); return arr[i]; };
  const deleteItAccount=(username)=>{ const arr=_getItAccounts(); const me=state.currentAgent; if(me && me.username===String(username)) throw new Error('Tidak dapat menghapus akun yang sedang login'); if(arr.length<=1) throw new Error('Tidak dapat menghapus akun IT terakhir'); const next=arr.filter(a=>a.username!==String(username)); if(next.length===arr.length) throw new Error('Akun tidak ditemukan'); _saveItAccounts(next); return true; };
  const getAllItAccounts=()=>_getItAccounts();
  return { state:readonly(state), loginUser, logoutUser, getCurrentUser, loginAgent, logoutAgent, getCurrentAgent, logoutAll, createUserAccount, updateUserAccount, deleteUserAccount, getAllUserAccounts, createItAccount, updateItAccount, deleteItAccount, getAllItAccounts };
}
