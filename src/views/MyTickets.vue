
<template>
  <div class="card">
    <h2>My Tickets</h2>
    <p class="help">Daftar tiket yang Anda buat.</p>
    <table class="table" style="margin-top:12px;">
      <thead><tr><th>#</th><th>Nomor Ticket</th><th>Kategori</th><th>Lokasi</th><th>Tanggal</th><th>Status</th></tr></thead>
      <tbody>
        <tr v-if="tickets.length===0"><td colspan="6" class="help">Belum ada tiket.</td></tr>
        <tr v-for="(t, idx) in tickets" :key="t.id">
          <td>{{ idx+1 }}</td>
          <td><RouterLink :to="{ name:'ticket-detail', params:{ id: t.id } }">{{ t.ticketNo }}</RouterLink></td>
          <td>{{ t.kategoriKeluhan }}</td>
          <td>{{ t.lokasiLantai }} / {{ t.lokasiTempatKeluhan }}</td>
          <td>{{ formatDate(t.createdAt) }}</td>
          <td><span class="badge">{{ t.status }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { computed } from 'vue';
import { useAuth } from '../services/auth';
import { getTicketsByEmployee } from '../services/ticketService';
const { state } = useAuth();
const tickets = computed(()=> state.currentUser ? getTicketsByEmployee(state.currentUser.employeeNumber) : []);
function formatDate(iso){ try{ return new Date(iso).toLocaleString(); }catch{return iso;} }
</script>
