
<template>
  <div class="card" style="max-width:560px;margin:0 auto;">
    <h2>Login User</h2>
    <p class="help">Masuk dengan Nomor Karyawan & Password.</p>
    <form class="form" @submit.prevent="onSubmit">
      <div class="field floating"><input id="emp" class="control" placeholder=" " v-model.trim="empNo" required /><label for="emp">Nomor Karyawan</label></div>
      <div class="field floating"><input :type="show?'text':'password'" id="pass" class="control" placeholder=" " v-model.trim="password" required /><label for="pass">Password</label></div>
      <div class="toolbar"><button class="btn" :disabled="!empNo||!password">Login</button><RouterLink to="/" class="btn btn-secondary" style="text-decoration:none;">Batal</RouterLink></div>
      <p v-if="error" class="msg-error">{{ error }}</p>
    </form>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '../services/auth';
const router=useRouter(), route=useRoute(); const { loginUser, state }=useAuth();
const empNo=ref(''), password=ref(''), error=ref(''), show=ref(false);
onMounted(()=>{ const r=String(route.query.redirect||'/create-ticket'); if(state.currentUser) router.replace(r); });
function onSubmit(){ error.value=''; const u=loginUser(empNo.value,password.value); if(!u){ error.value='Nomor Karyawan atau Password salah.'; return; } router.push(String(route.query.redirect||'/create-ticket')); }
</script>
