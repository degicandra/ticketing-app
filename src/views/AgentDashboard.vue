
<template>
  <div class="card">
    <h2>Dashboard Kinerja IT (Interaktif)</h2>

    <div class="toolbar" style="margin-top:8px;">
      <div>
        <label class="label" style="display:block;color:var(--muted);">Filter IT</label>
        <select class="control input-inline" v-model="filterIT">
          <option value="ALL">All IT</option>
          <option v-for="it in itList" :key="it.username" :value="it.username">{{ it.name }} ({{ it.username }})</option>
        </select>
      </div>
      <div>
        <label class="label" style="display:block;color:var(--muted);">Rentang Waktu</label>
        <select class="control input-inline" v-model="range">
          <option value="7d">7 Hari</option>
          <option value="30d">30 Hari</option>
          <option value="12m">12 Bulan</option>
          <option value="ytd">Year-to-date</option>
        </select>
      </div>
      <div>
        <label class="label" style="display:block;color:var(--muted);">Status</label>
        <select class="control input-inline" v-model="statusFilter">
          <option value="ALL">Semua</option>
          <option>Open</option>
          <option>In Progress</option>
          <option>Resolved</option>
          <option>Closed</option>
        </select>
      </div>
      <button class="btn" @click="downloadPNG">Download PNG</button>
    </div>

    <div class="grid grid-3" style="margin-top:12px;">
      <div class="card" style="display:grid;gap:6px;">
        <strong>Total Tiket</strong>
        <div style="font-size:28px; color: var(--primary-2);">{{ kpi.total }}</div>
        <small class="muted">Sesuai filter</small>
      </div>
      <div class="card" style="display:grid;gap:6px;">
        <strong>Avg Response Time</strong>
        <div style="font-size:28px; color: var(--primary-2);">{{ kpi.avgResponse }} min</div>
        <small class="muted">Dari dibuat ke respons IT pertama</small>
      </div>
      <div class="card" style="display:grid;gap:6px;">
        <strong>Avg Close Time</strong>
        <div style="font-size:28px; color: var(--primary-2);">{{ kpi.avgClose }} min</div>
        <small class="muted">Dari dibuat ke closed</small>
      </div>
    </div>

    <div class="grid grid-2" style="margin-top:12px;">
      <div class="card">
        <h3>Tiket per Hari/Bulan</h3>
        <div class="chart-box"><canvas ref="chartMain"></canvas></div>
      </div>
      <div class="card">
        <h3>Distribusi Status</h3>
        <div class="chart-box"><canvas ref="chartStatus"></canvas></div>
      </div>
      <div class="card">
        <h3>Top Kategori</h3>
        <div class="chart-box"><canvas ref="chartCategory"></canvas></div>
      </div>
      <div class="card">
        <h3>Handled by IT</h3>
        <div class="chart-box"><canvas ref="chartHandled"></canvas></div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { getTickets } from '../services/ticketService';
import { useAuth } from '../services/auth';
import Chart from 'chart.js/auto';

const { getAllItAccounts } = useAuth();
const itList = getAllItAccounts();
const filterIT = ref('ALL');
const range = ref('12m');
const statusFilter = ref('ALL');
const all = ref(getTickets());

function inRange(t){
  const now = new Date();
  const ts = new Date(t.createdAt);
  if(range.value==='ytd'){
    return ts.getFullYear()===now.getFullYear() && ts<=now;
  }
  if(range.value==='7d'){
    const from = new Date(now); from.setDate(now.getDate()-6); from.setHours(0,0,0,0);
    return ts>=from && ts<=now;
  }
  if(range.value==='30d'){
    const from = new Date(now); from.setDate(now.getDate()-29); from.setHours(0,0,0,0);
    return ts>=from && ts<=now;
  }
  const from = new Date(now.getFullYear(), now.getMonth()-11, 1);
  return ts>=from && ts<=now;
}
function matchIT(t){ return filterIT.value==='ALL' ? true : (t.handledBy===filterIT.value); }
function matchStatus(t){ return statusFilter.value==='ALL' ? true : (t.status===statusFilter.value); }

const base = computed(()=> all.value.filter(inRange).filter(matchIT).filter(matchStatus));

function avgMinutes(ms){ return Math.round(ms/60000); }
function avgDays(ms){ return Math.round(ms/86400000*10)/10; }
const kpi = computed(()=>{
  const list = base.value;
  const total = list.length;
  let respSum=0, respCount=0, closeSum=0, closeCount=0;
  list.forEach(t=>{
    const created = new Date(t.createdAt).getTime();
    if(t.firstResponseAt){ respSum += (new Date(t.firstResponseAt).getTime()-created); respCount++; }
    if(t.closedAt){ closeSum += (new Date(t.closedAt).getTime()-created); closeCount++; }
  });
  return {
    total,
    avgResponse: respCount? avgMinutes(respSum/respCount): 0,
    avgClose: closeCount? avgMinutes(closeSum/closeCount): 0,
  };
});

function groupByDay(list){
  const map = new Map();
  list.forEach(t=>{
    const d = new Date(t.createdAt); d.setHours(0,0,0,0);
    const key = d.toISOString().slice(0,10);
    map.set(key, (map.get(key)||0)+1);
  });
  const rows = Array.from(map.entries()).sort((a,b)=> a[0].localeCompare(b[0]));
  return { labels: rows.map(r=>r[0]), data: rows.map(r=>r[1]) };
}
function groupByMonth(list){
  const map = new Map();
  list.forEach(t=>{
    const d=new Date(t.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    map.set(key, (map.get(key)||0)+1);
  });
  const rows = Array.from(map.entries()).sort((a,b)=> a[0].localeCompare(b[0]));
  return { labels: rows.map(r=>r[0]), data: rows.map(r=>r[1]) };
}

function groupCount(list, keyFn){ const m=new Map(); list.forEach(t=>{ const k=keyFn(t); m.set(k,(m.get(k)||0)+1); }); return Array.from(m.entries()).sort((a,b)=> b[1]-a[1]); }

const chartMain = ref(null), chartStatus = ref(null), chartCategory = ref(null), chartHandled = ref(null);
let cMain, cStatus, cCategory, cHandled;

function makeBar(ctx, labels, data, title){
  return new Chart(ctx, { type:'bar', data:{ labels, datasets:[{ label:title, data, backgroundColor:'rgba(0,158,61,0.4)', borderColor:'#009e3d', borderWidth:1 }] }, options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:true } }, plugins:{ legend:{ position:'bottom', labels:{ boxWidth:12, font:{ size:11 } } }, tooltip:{ mode:'index', intersect:false } } } });
}
function makePie(ctx, labels, data, colors){
  return new Chart(ctx, { type:'pie', data:{ labels, datasets:[{ data, backgroundColor: colors }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom', labels:{ boxWidth:12, font:{ size:11 } } } } } });
}
function makeDoughnut(ctx, labels, data, colors){
  return new Chart(ctx, { type:'doughnut', data:{ labels, datasets:[{ data, backgroundColor: colors }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{ position:'bottom', labels:{ boxWidth:12, font:{ size:11 } } } } } });
}

function renderCharts(){
  [cMain,cStatus,cCategory,cHandled].forEach(c=>{ if(c) c.destroy(); });
  const list = base.value;
  const useDaily = (range.value==='7d' || range.value==='30d');
  const main = useDaily ? groupByDay(list) : groupByMonth(list);
  cMain = makeBar(chartMain.value.getContext('2d'), main.labels, main.data, useDaily?'Tiket per Hari':'Tiket per Bulan');
  const statusRows = groupCount(list, t=>t.status);
  cStatus = makePie(chartStatus.value.getContext('2d'), statusRows.map(r=>r[0]), statusRows.map(r=>r[1]), ['#1f2937','#009e3d','#00b84d','#9ca3af']);
  const catRows = groupCount(list, t=>t.kategoriKeluhan).slice(0,6);
  cCategory = makeDoughnut(chartCategory.value.getContext('2d'), catRows.map(r=>r[0]), catRows.map(r=>r[1]), ['#009e3d','#34d399','#a7f3d0','#10b981','#065f46','#1e40af']);
  const hRows = groupCount(list.filter(t=>t.handledBy), t=>t.handledBy);
  cHandled = makeBar(chartHandled.value.getContext('2d'), hRows.map(r=>r[0]), hRows.map(r=>r[1]), 'Tiket Ditangani');
}

function downloadPNG(){ if(!cMain) return; const url = cMain.toBase64Image(); const a=document.createElement('a'); a.href=url; a.download='dashboard-main.png'; a.click(); }

onMounted(()=>{ renderCharts(); });
watch([filterIT, range, statusFilter, base], ()=>{ renderCharts(); });
</script>
