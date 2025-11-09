
<template>
  <div class="card">
    <h2>Agent Tickets</h2>
    <div class="toolbar" style="margin-top:8px;">
      <div>
        <label class="label">Tanggal Mulai</label>
        <input type="date" v-model="startDate" class="control input-inline" />
      </div>
      <div>
        <label class="label">Tanggal Akhir</label>
        <input type="date" v-model="endDate" class="control input-inline" />
      </div>
      <div>
        <label class="label">Status</label>
        <select class="control input-inline" v-model="statusFilter">
          <option value="ALL">Semua</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Closed</option>
        </select>
      </div>
      <div>
        <label class="label">Kategori</label>
        <select class="control input-inline" v-model="categoryFilter">
          <option value="ALL">Semua</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
      </div>
      <div>
        <label class="label">Handled By</label>
        <select class="control input-inline" v-model="handledByFilter">
          <option value="ALL">Semua</option>
          <option v-for="a in itAccounts" :key="a.username" :value="a.username">{{ a.name || a.username }}</option>
        </select>
      </div>
      <button class="btn" @click="downloadXLSX">Download XLSX</button>
    </div>

    <table class="table" style="margin-top:12px;">
      <thead>
        <tr>
          <th>#</th>
          <th>Nomor Ticket</th>
          <th>User</th>
          <th>Kategori</th>
          <th>Lokasi</th>
          <th>Tanggal</th>
          <th>Status</th>
          <th>Resp. Time</th>
          <th>Close Time</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="sorted.length===0"><td colspan="9" class="help">Tidak ada tiket sesuai filter.</td></tr>
        <tr v-for="(t, idx) in sorted" :key="t.id">
          <td>{{ idx+1 }}</td>
          <td><RouterLink :to="{ name:'ticket-detail', params:{ id: t.id } }">{{ t.ticketNo }}</RouterLink></td>
          <td>{{ t.namaKaryawan }} (#{{ t.nomorKaryawan }})</td>
          <td>{{ t.kategoriKeluhan }}</td>
          <td>{{ t.lokasiLantai }} / {{ t.lokasiTempatKeluhan }}</td>
          <td>{{ formatDate(t.createdAt) }}</td>
          <td><span class="badge">{{ t.status }}</span></td>
          <td>{{ formatHM(diffMs(t.createdAt, t.firstResponseAt)) }}</td>
          <td>{{ formatHM(diffMs(t.createdAt, t.closedAt)) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { getTickets, exportTicketsToXLSX } from '../services/ticketService';
import { getCategories } from '../services/settingsService';
import { useAuth } from '../services/auth';
import * as XLSX from 'xlsx';

const { getAllItAccounts } = useAuth();
const itAccounts = getAllItAccounts();
const categories = getCategories();

const startDate = ref('');
const endDate = ref('');
const statusFilter = ref('ALL');
const categoryFilter = ref('ALL');
const handledByFilter = ref('ALL');

const all = ref(getTickets());

function inRange(t){ const time = new Date(t.createdAt).getTime(); const s = startDate.value ? new Date(startDate.value).getTime() : -Infinity; const e = endDate.value ? new Date(endDate.value).getTime()+ 86400000 - 1 : Infinity; return time>=s && time<=e; }
function matchStatus(t){ return statusFilter.value==='ALL' ? true : (t.status===statusFilter.value); }
function matchCategory(t){ return categoryFilter.value==='ALL' ? true : (t.kategoriKeluhan===categoryFilter.value); }
function matchHandledBy(t){ return handledByFilter.value==='ALL' ? true : (t.handledBy===handledByFilter.value); }

const filtered = computed(()=> all.value.filter(inRange).filter(matchStatus).filter(matchCategory).filter(matchHandledBy));

const sorted = computed(()=> [...filtered.value].sort((a,b)=> new Date(b.createdAt)-new Date(a.createdAt)) );

function formatDate(iso){ try{ return new Date(iso).toLocaleString(); }catch{return iso;} }
function diffMs(a,b){ if(!a||!b) return 0; return Math.max(0, new Date(b).getTime() - new Date(a).getTime()); }
function formatHM(ms){ if(!ms) return '-'; const totalMin = Math.round(ms/60000); const h = Math.floor(totalMin/60); const m = totalMin%60; if(h>0) return `${h}h ${m}m`; return `${m}m`; }

function downloadXLSX(){ const rows = exportTicketsToXLSX(sorted.value); const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Tickets'); XLSX.writeFile(wb, 'tickets.xlsx'); }
</script>
