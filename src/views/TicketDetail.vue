
<template>
  <div class="card">
    <h2>Detail Ticket</h2>
    <div style="margin-top:8px;">
      <div><strong>{{ ticket.ticketNo }}</strong> — <span class="badge">{{ ticket.status }}</span></div>
      <div class="help">Dibuat: {{ formatDate(ticket.createdAt) }} | User: {{ ticket.namaKaryawan }} (#{{ ticket.nomorKaryawan }})</div>
      <div class="help">Floor: {{ ticket.lokasiLantai }} | Location: {{ ticket.lokasiTempatKeluhan }} | Kategori: {{ ticket.kategoriKeluhan }}</div>
      <div class="help" v-if="ticket.firstResponseAt">First response: {{ formatDate(ticket.firstResponseAt) }} ({{ formatHM(diffMs(ticket.createdAt, ticket.firstResponseAt)) }}) oleh {{ ticket.handledBy || '-' }}</div>
      <div class="help" v-if="ticket.closedAt">Closed at: {{ formatDate(ticket.closedAt) }} ({{ formatHM(diffMs(ticket.createdAt, ticket.closedAt)) }})</div>
      <div style="margin-top:8px;">Detail: <pre style="white-space:pre-wrap;">{{ ticket.detailKeluhan }}</pre></div>
      <div v-if="ticket.fotoDataUrl" style="margin-top:8px;">Gambar: <img :src="ticket.fotoDataUrl" style="max-width:200px;border-radius:8px;border:1px solid var(--border);"/></div>
    </div>

    <h3 style="margin-top:16px;">Balasan</h3>
    <div v-if="ticket.replies?.length===0" class="help">Belum ada balasan.</div>
    <div v-for="(r, i) in ticket.replies" :key="i" style="margin:8px 0;padding:10px;border:1px solid var(--border);border-radius:10px;background:#ffffff;">
      <div><strong>{{ r.by }}</strong> • {{ formatDate(r.at) }}</div>
      <div style="margin-top:6px;white-space:pre-wrap;">{{ r.message }}</div>
      <div v-if="r.imageDataUrl" style="margin-top:6px;"><img :src="r.imageDataUrl" style="max-width:180px;border-radius:8px;border:1px solid var(--border);"/></div>
    </div>

    <div v-if="isAgent" style="margin-top:16px;">
      <h3>Aksi IT</h3>
      <div class="form">
        <div class="form-row">
          <div class="field"><label class="label">Status</label>
            <select class="control" v-model="status">
              <option>Open</option><option>In Progress</option><option>Resolved</option><option>Closed</option>
            </select>
          </div>
          <div class="field"><label class="label">Upload Gambar (opsional)</label><input type="file" accept="image/*" @change="onReplyFile" /></div>
        </div>
        <div class="field"><label class="label">Reply</label><textarea class="control" rows="3" v-model.trim="replyText" placeholder="Tulis balasan ke user..."></textarea></div>
        <div class="toolbar"><button class="btn" @click="saveActions">Simpan / Kirim</button></div>
        <p v-if="actionMessage" class="help">{{ actionMessage }}</p>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useAuth } from '../services/auth';
import { getTicketById, addReply, setStatus } from '../services/ticketService';
const route = useRoute();
const { state } = useAuth();
const isAgent = computed(()=> !!state.currentAgent && !state.currentUser);
const ticket = ref({ replies: [] });
const status = ref('Open');
const replyText = ref('');
const replyImage = ref('');
const actionMessage = ref('');

onMounted(()=>{ const t=getTicketById(String(route.params.id)); ticket.value = t || { replies: [] }; status.value = ticket.value.status || 'Open'; });
function formatDate(iso){ try{ return new Date(iso).toLocaleString(); }catch{return iso;} }
function diffMs(a,b){ if(!a||!b) return 0; return Math.max(0, new Date(b).getTime() - new Date(a).getTime()); }
function formatHM(ms){ if(!ms) return '-'; const totalMin=Math.round(ms/60000); const h=Math.floor(totalMin/60); const m=totalMin%60; if(h>0) return `${h}h ${m}m`; return `${m}m`; }
function onReplyFile(e){ const f=e.target.files?.[0]; if(!f){ replyImage.value=''; return; } const rd=new FileReader(); rd.onload=(ev)=>{ replyImage.value=String(ev.target.result); }; rd.readAsDataURL(f); }
function saveActions(){ if(isAgent.value){ setStatus(ticket.value.id, status.value); if(replyText.value || replyImage.value){ const byName = state.currentAgent?.name || state.currentAgent?.username || 'IT'; addReply(ticket.value.id, { by: byName, message: replyText.value, imageDataUrl: replyImage.value, agentUsername: state.currentAgent?.username||'' }); replyText.value=''; replyImage.value=''; } const t = getTicketById(ticket.value.id); ticket.value = t; actionMessage.value='Perubahan disimpan.'; } }
</script>
