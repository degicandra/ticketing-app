
<template>
  <div class="card">
    <h2>Manage IT Accounts</h2>
    <form class="form" @submit.prevent="save">
      <div class="form-row">
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.username" :disabled="editMode" required /><label>Username *</label></div>
        <div class="field floating"><input class="control" placeholder=" " v-model.trim="form.name" /><label>Nama</label></div>
      </div>
      <div class="form-row">
        <div class="field floating"><input :type="showPass?'text':'password'" class="control" placeholder=" " v-model.trim="form.password" :required="!editMode" /><label>Password {{ editMode? '(kosongkan jika tidak diubah)':'' }}</label></div>
        <div class="field"><label class="label" style="display:block;color:var(--muted);">Role</label><select class="control" v-model="form.role"><option value="agent">Agent</option><option value="admin">Admin</option></select></div>
      </div>
      <div class="toolbar"><button class="btn">{{ editMode?'Update':'Tambah' }} IT</button><button type="button" class="btn btn-secondary" @click="resetForm">Reset</button><button type="button" class="btn btn-secondary" @click="showPass=!showPass">{{ showPass ? 'Hide' : 'Show' }}</button></div>
      <p v-if="message" class="help">{{ message }}</p><p v-if="error" class="msg-error">{{ error }}</p>
    </form>

    <h3 style="margin-top:14px;">Daftar IT</h3>
    <table class="table" style="margin-top:8px;">
      <thead><tr><th>#</th><th>Username</th><th>Nama</th><th>Role</th><th>Aksi</th></tr></thead>
      <tbody>
        <tr v-if="accounts.length===0"><td colspan="5" class="help">Belum ada akun IT.</td></tr>
        <tr v-for="(a, idx) in accounts" :key="a.username">
          <td>{{ idx+1 }}</td><td>{{ a.username }}</td><td>{{ a.name||'-' }}</td><td><span class="badge">{{ a.role||'agent' }}</span></td>
          <td class="toolbar"><button class="btn btn-secondary" @click="edit(a)">Edit</button><button class="btn btn-secondary" @click="remove(a.username)">Delete</button></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useAuth } from '../services/auth';
const { getAllItAccounts, createItAccount, updateItAccount, deleteItAccount, state } = useAuth();
const accounts=ref([]); const form=reactive({ username:'', name:'', password:'', role:'agent' }); const editMode=ref(false); const message=ref(''); const error=ref(''); const showPass=ref(false);
function refresh(){ accounts.value=getAllItAccounts(); }
function resetForm(){ form.username=''; form.name=''; form.password=''; form.role='agent'; editMode.value=false; message.value=''; error.value=''; }
onMounted(()=> refresh());
function save(){ try{ message.value=''; error.value=''; if(editMode.value){ const patch={ name:form.name, role:form.role }; if(form.password) patch.password=form.password; updateItAccount(form.username, patch); message.value='Akun IT diperbarui.'; } else { if(!form.password){ error.value='Password wajib.'; return; } createItAccount({ username:form.username, name:form.name, password:form.password, role:form.role }); message.value='Akun IT dibuat.'; } refresh(); }catch(e){ error.value=e?.message||'Gagal menyimpan.'; } }
function edit(a){ form.username=a.username; form.name=a.name||''; form.role=a.role||'agent'; form.password=''; editMode.value=true; }
function remove(u){ if(!confirm('Hapus akun IT ini?')) return; try{ deleteItAccount(u); if(state.currentAgent && state.currentAgent.username===u){ /* protected in service */ } refresh(); }catch(e){ alert(e?.message||'Gagal menghapus'); } }
</script>
