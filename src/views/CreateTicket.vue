
<template>
  <div class="card">
    <h2 style="margin:0 0 6px;">Buat Ticket Baru</h2>
    <p class="help">Nomor ticket otomatis dengan format <code>#YYYYMMDDNNNN</code>.</p>

    <form class="form" @submit.prevent="submit" novalidate>
      <div class="field floating">
        <input class="control" placeholder=" " :value="previewTicketNo" disabled />
        <label>Nomor Ticket (preview)</label>
      </div>

      <div class="form-row">
        <div class="field floating"><input class="control" placeholder=" " v-model="form.nomorKaryawan" disabled /><label>Nomor Karyawan *</label></div>
        <div class="field floating"><input class="control" placeholder=" " v-model="form.namaKaryawan" disabled /><label>Nama Karyawan *</label></div>
      </div>

      <div class="form-row">
        <div class="field">
          <label class="label">Lokasi Lantai *</label>
          <select class="control" v-model="form.lokasiLantai" @change="onFloorChanged">
            <option disabled value="">-- Pilih Lantai --</option>
            <option v-for="f in floors" :key="f" :value="f">{{ f }}</option>
          </select>
        </div>
        <div class="field">
          <label class="label">Lokasi Tempat *</label>
          <select class="control" v-model="form.lokasiTempatKeluhan" :disabled="!form.lokasiLantai">
            <option disabled value="">-- Pilih Lokasi --</option>
            <option v-for="l in filteredLocations" :key="l.name+'@'+l.floor" :value="l.name">{{ l.name }}</option>
          </select>
          <small class="hint" v-if="!form.lokasiLantai">Pilih lantai dulu untuk melihat lokasi.</small>
        </div>
      </div>

      <div class="form-row">
        <div class="field"><label class="label">Kategori Keluhan *</label><select class="control" v-model="form.kategoriKeluhan"><option disabled value="">-- Pilih Kategori --</option><option v-for="c in categories" :key="c" :value="c">{{ c }}</option></select></div>
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.nomorExt" /><label>Nomor Extension</label></div>
      </div>

      <div class="field"><label class="label">Detail Keluhan *</label><textarea class="control" rows="4" v-model.trim="form.detailKeluhan" placeholder="Jelaskan detail masalah..."></textarea></div>

      <div class="field"><label class="label">Upload Gambar (opsional)</label><input type="file" accept="image/*" @change="onFileChange" />
        <div v-if="preview" style="margin-top:10px;"><span class="badge">Preview</span><div style="margin-top:6px;"><img :src="preview" style="max-width:280px;border-radius:12px;border:1px solid var(--border);"/></div></div>
      </div>

      <div class="toolbar" style="margin-top:6px;"><button class="btn" :disabled="submitting">Submit Ticket</button><RouterLink to="/" class="btn btn-secondary" style="text-decoration:none;">Kembali</RouterLink><span v-if="message" class="hint">{{ message }}</span></div>
      <p v-if="error" class="msg-error">{{ error }}</p>
    </form>
  </div>
</template>
<script setup>
import { reactive, ref, onMounted, computed } from 'vue';
import { useAuth } from '../services/auth';
import { getFloors, getCategories, getLocationsByFloor } from '../services/settingsService';
import { createTicket, generateTicketNo } from '../services/ticketService';

const { state } = useAuth();
const floors = ref([]); const categories = ref([]);
const form = reactive({ ticketNo:'', nomorKaryawan:'', namaKaryawan:'', lokasiLantai:'', lokasiTempatKeluhan:'', kategoriKeluhan:'', nomorExt:'', detailKeluhan:'', fotoDataUrl:'', createdByUser:'' });
const preview = ref(''); const message = ref(''); const error = ref(''); const submitting = ref(false);
const filteredLocations = computed(()=> form.lokasiLantai ? getLocationsByFloor(form.lokasiLantai) : []);
const previewTicketNo = computed(()=> generateTicketNo());

onMounted(()=>{ floors.value=getFloors(); categories.value=getCategories(); if(state.currentUser){ form.nomorKaryawan=state.currentUser.employeeNumber||''; form.namaKaryawan=state.currentUser.name||''; form.createdByUser=state.currentUser.employeeNumber||''; } });
function onFloorChanged(){ if(!filteredLocations.value.some(l=> l.name===form.lokasiTempatKeluhan)){ form.lokasiTempatKeluhan=''; } }
function onFileChange(e){ const file=e.target.files?.[0]; if(!file){ preview.value=''; form.fotoDataUrl=''; return; } if(!file.type.startsWith('image/')){ error.value='File harus berupa gambar.'; return; } if(file.size>2*1024*1024){ error.value='Ukuran gambar terlalu besar (maks 2MB).'; return; } const reader=new FileReader(); reader.onload=(ev)=>{ preview.value=ev.target.result; form.fotoDataUrl=String(ev.target.result); }; reader.readAsDataURL(file); }
function validate(){ if(!form.nomorKaryawan||!form.namaKaryawan||!form.lokasiLantai||!form.lokasiTempatKeluhan||!form.kategoriKeluhan) return 'Mohon lengkapi semua field bertanda *'; if(!form.detailKeluhan) return 'Detail keluhan wajib diisi.'; return ''; }
async function submit(){ error.value=''; message.value=''; submitting.value=true; const v=validate(); if(v){ error.value=v; submitting.value=false; return; }
  try{ const payload={...form}; payload.ticketNo=generateTicketNo(); const t=createTicket(payload); message.value=`Ticket ${t.ticketNo} berhasil dibuat.`; setTimeout(()=>{ window.location.href='/my-tickets'; }, 800);
    form.lokasiLantai=''; form.lokasiTempatKeluhan=''; form.kategoriKeluhan=''; form.nomorExt=''; form.detailKeluhan=''; form.fotoDataUrl=''; preview.value='';
  }catch(e){ error.value='Gagal membuat ticket. Coba lagi.'; } finally{ submitting.value=false; }
}
</script>
