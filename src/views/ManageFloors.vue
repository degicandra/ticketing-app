
<template>
  <div class="card"><h2>Manage Floors</h2>
    <form class="form" @submit.prevent="save"><div class="field floating"><input class="control" placeholder=" " v-model.trim="name" required /><label>Nama Lantai *</label></div><div class="toolbar"><button class="btn">{{ editIndex>-1?'Update':'Tambah' }}</button><button type="button" class="btn btn-secondary" @click="resetForm">Reset</button></div><p v-if="message" class="help">{{ message }}</p><p v-if="error" class="msg-error">{{ error }}</p></form>
    <h3 style="margin-top:12px;">Daftar Lantai</h3>
    <table class="table" style="margin-top:8px;"><thead><tr><th>#</th><th>Nama</th><th>Aksi</th></tr></thead><tbody><tr v-if="floors.length===0"><td colspan="3" class="help">Belum ada.</td></tr><tr v-for="(f, idx) in floors" :key="f"><td>{{ idx+1 }}</td><td>{{ f }}</td><td class="toolbar"><button class="btn btn-secondary" @click="onEdit(idx)">Edit</button><button class="btn btn-secondary" @click="onDelete(f)">Delete</button></td></tr></tbody></table>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { getFloors, createFloor, updateFloor, deleteFloor } from '../services/settingsService';
const floors=ref([]); const name=ref(''); const editIndex=ref(-1); const message=ref(''); const error=ref('');
function refresh(){ floors.value=getFloors(); }
function resetForm(){ name.value=''; editIndex.value=-1; message.value=''; error.value=''; }
onMounted(()=> refresh());
function save(){ try{ message.value=''; error.value=''; if(editIndex.value>-1){ const old=floors.value[editIndex.value]; updateFloor(old,name.value); message.value='Lantai diperbarui.'; } else { createFloor(name.value); message.value='Lantai ditambahkan.'; } refresh(); resetForm(); }catch(e){ error.value=e?.message||'Gagal menyimpan.'; } }
function onEdit(i){ editIndex.value=i; name.value=floors.value[i]; }
function onDelete(n){ if(!confirm('Hapus lantai ini?')) return; try{ deleteFloor(n); refresh(); }catch(e){ alert(e?.message||'Gagal menghapus'); } }
</script>
