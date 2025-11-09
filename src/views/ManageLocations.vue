
<template>
  <div class="card"><h2>Manage Locations (per Lantai)</h2>
    <form class="form" @submit.prevent="save">
      <div class="form-row">
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.name" required /><label>Nama Lokasi *</label></div>
        <div class="field">
          <label class="label" style="display:block;color:var(--muted);">Lantai *</label>
          <select class="control" v-model="form.floor" required>
            <option disabled value="">-- Pilih Lantai --</option>
            <option v-for="f in floors" :key="f" :value="f">{{ f }}</option>
          </select>
        </div>
      </div>
      <div class="toolbar"><button class="btn">{{ editMode?'Update':'Tambah' }} Lokasi</button><button type="button" class="btn btn-secondary" @click="resetForm">Reset</button></div>
      <p v-if="message" class="help">{{ message }}</p><p v-if="error" class="msg-error">{{ error }}</p>
    </form>

    <h3 style="margin-top:12px;">Daftar Lokasi</h3>
    <table class="table" style="margin-top:8px;">
      <thead><tr><th>#</th><th>Nama</th><th>Lantai</th><th>Aksi</th></tr></thead>
      <tbody>
        <tr v-if="locations.length===0"><td colspan="4" class="help">Belum ada.</td></tr>
        <tr v-for="(l, idx) in locations" :key="l.name+'@'+l.floor">
          <td>{{ idx+1 }}</td>
          <td>{{ l.name }}</td>
          <td><span class="badge">{{ l.floor }}</span></td>
          <td class="toolbar"><button class="btn btn-secondary" @click="edit(l)">Edit</button><button class="btn btn-secondary" @click="remove(l)">Delete</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getFloors, getLocations, createLocation, updateLocation, deleteLocation } from '../services/settingsService';
const floors = ref([]);
const locations = ref([]);
const form = reactive({ name:'', floor:'' });
const editMode = ref(false); const message=ref(''); const error=ref('');
function refresh(){ floors.value=getFloors(); locations.value=getLocations(); }
function resetForm(){ form.name=''; form.floor=''; editMode.value=false; message.value=''; error.value=''; }
onMounted(()=> refresh());
function save(){ try{ message.value=''; error.value=''; if(editMode.value){ updateLocation(prev.name, prev.floor, { name: form.name, floor: form.floor }); message.value='Lokasi diperbarui.'; } else { createLocation(form.name, form.floor); message.value='Lokasi ditambahkan.'; } refresh(); resetForm(); }catch(e){ error.value=e?.message||'Gagal menyimpan.'; } }
let prev={ name:'', floor:'' };
function edit(l){ prev={ name:l.name, floor:l.floor }; form.name=l.name; form.floor=l.floor; editMode.value=true; }
function remove(l){ if(!confirm('Hapus lokasi ini?')) return; try{ deleteLocation(l.name, l.floor); refresh(); }catch(e){ alert(e?.message||'Gagal menghapus'); } }
</script>
