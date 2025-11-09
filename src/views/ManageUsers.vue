
<template>
  <div class="card">
    <h2>Manage Users (Karyawan)</h2>
    <form class="form" @submit.prevent="save">
      <div class="form-row">
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.employeeNumber" :disabled="editMode" required /><label>Nomor Karyawan *</label></div>
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.name" /><label>Nama</label></div>
      </div>
      <div class="form-row">
        <div class="field floating"><input :type="showPass ? 'text':'password'" class="control" placeholder=" " v-model.trim="form.password" :required="!editMode" /><label>Password {{ editMode? '(kosongkan jika tidak diubah)':'' }}</label></div>
        <div class="field"><button type="button" class="btn btn-secondary" @click="showPass=!showPass">{{ showPass ? 'Hide' : 'Show' }}</button></div>
      </div>
      <div class="toolbar"><button class="btn">{{ editMode?'Update':'Tambah' }} User</button><button type="button" class="btn btn-secondary" @click="resetForm">Reset</button></div>
      <p v-if="message" class="help">{{ message }}</p><p v-if="error" class="msg-error">{{ error }}</p>
    </form>

    <h3 style="margin-top:14px;">Daftar User</h3>
    <table class="table" style="margin-top:8px;">
      <thead><tr><th>#</th><th>Nomor</th><th>Nama</th><th>Aksi</th></tr></thead>
      <tbody>
        <tr v-if="users.length===0"><td colspan="4" class="help">Belum ada user.</td></tr>
        <tr v-for="(u, idx) in users" :key="u.employeeNumber">
          <td>{{ idx+1 }}</td><td>{{ u.employeeNumber }}</td><td>{{ u.name||'-' }}</td>
          <td class="toolbar"><button class="btn btn-secondary" @click="edit(u)">Edit</button><button class="btn btn-secondary" @click="remove(u.employeeNumber)">Delete</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { reactive, ref, onMounted } from 'vue';
import { useAuth } from '../services/auth';
const { createUserAccount, updateUserAccount, deleteUserAccount, getAllUserAccounts } = useAuth();
const users = ref([]);
const form = reactive({ employeeNumber:'', name:'', password:'' });
const editMode = ref(false); const showPass=ref(false); const message=ref(''); const error=ref('');
function refresh(){ users.value = getAllUserAccounts(); }
function resetForm(){ form.employeeNumber=''; form.name=''; form.password=''; editMode.value=false; message.value=''; error.value=''; }
onMounted(()=> refresh());
function save(){ try{ message.value=''; error.value=''; if(editMode.value){ const patch={ name:form.name }; if(form.password) patch.password=form.password; updateUserAccount(form.employeeNumber, patch); message.value='User diperbarui.'; } else { if(!form.password){ error.value='Password wajib.'; return; } createUserAccount({ employeeNumber:form.employeeNumber, name:form.name, password:form.password }); message.value='User dibuat.'; } refresh(); }catch(e){ error.value=e?.message||'Gagal menyimpan.'; } }
function edit(u){ form.employeeNumber=u.employeeNumber; form.name=u.name||''; form.password=''; editMode.value=true; }
function remove(n){ if(!confirm('Hapus user ini?')) return; deleteUserAccount(n); refresh(); }
</script>
