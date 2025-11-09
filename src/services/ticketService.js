
const STORAGE_KEY = 'tickets';
function _getAll(){ try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } }
function _saveAll(t){ localStorage.setItem(STORAGE_KEY, JSON.stringify(t)); }
function _genId(){ if (crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID(); return 't_' + Date.now().toString(36) + Math.random().toString(36).slice(2,8); }
function _todayKey(){ const d=new Date(); const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0'); return `${y}${m}${day}`; }
export function generateTicketNo(){ const list=_getAll(); const key=_todayKey(); const count=list.filter(t=> String(t.ticketNo||'').startsWith('#'+key)).length + 1; const seq=String(count).padStart(4,'0'); return `#${key}${seq}`; }
export function createTicket(payload){ const arr=_getAll(); const now=new Date(); const ticket={ id:_genId(), ticketNo: payload.ticketNo || generateTicketNo(), createdAt: now.toISOString(), status:'Open', replies:[], firstResponseAt:null, closedAt:null, handledBy:'', ...payload }; arr.push(ticket); _saveAll(arr); return ticket; }
export function getTickets(){ return _getAll(); }
export function getTicketById(id){ return _getAll().find(t=> t.id===id); }
export function getTicketsByEmployee(n){ return _getAll().filter(t => String(t.nomorKaryawan) === String(n)); }
export function addReply(ticketId, { by, message, imageDataUrl='', agentUsername='' }){ const arr=_getAll(); const i=arr.findIndex(t=>t.id===ticketId); if(i===-1) return null; const now=new Date().toISOString(); const reply={ by, at: now, message:String(message||''), imageDataUrl:String(imageDataUrl||'') }; arr[i].replies = arr[i].replies || []; arr[i].replies.push(reply); if(by==='IT' && !arr[i].firstResponseAt){ arr[i].firstResponseAt = now; arr[i].handledBy = agentUsername || arr[i].handledBy || ''; } _saveAll(arr); return reply; }
export function setStatus(ticketId, status){ const arr=_getAll(); const i=arr.findIndex(t=>t.id===ticketId); if(i===-1) return null; arr[i].status=status; if(status==='Closed'){ arr[i].closedAt=new Date().toISOString(); } _saveAll(arr); return arr[i]; }
export function exportTicketsToXLSX(tickets){ const rows = tickets.map(t=>({ TicketNo:t.ticketNo, Status:t.status, EmployeeNo:t.nomorKaryawan, EmployeeName:t.namaKaryawan, Floor:t.lokasiLantai, Location:t.lokasiTempatKeluhan, Category:t.kategoriKeluhan, Extension:t.nomorExt||'', Detail:t.detailKeluhan||'', CreatedAt:t.createdAt, FirstResponseAt:t.firstResponseAt||'', ClosedAt:t.closedAt||'', HandledBy:t.handledBy||'' })); return rows; }
