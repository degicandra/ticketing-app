
<template>
  <div class="card" style="max-width:560px;margin:0 auto;">
    <h2>Login IT</h2>
    <form class="form" @submit.prevent="onSubmit">
      <div class="field floating"><input class="control" placeholder=" " v-model.trim="username" required /><label>Username</label></div>
      <div class="field floating"><input :type="show?'text':'password'" class="control" placeholder=" " v-model.trim="password" required /><label>Password</label></div>
      <div class="toolbar"><button class="btn" :disabled="!username||!password">Login</button><RouterLink to="/" class="btn btn-secondary" style="text-decoration:none;">Batal</RouterLink></div>
      <p v-if="error" class="msg-error">{{ error }}</p>
    </form>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuth } from '../services/auth';
const router=useRouter(), route=useRoute(); const { loginAgent, state }=useAuth();
const username=ref(''), password=ref(''), error=ref(''), show=ref(false);
onMounted(()=>{ const r=String(route.query.redirect||'/agent/tickets'); if(state.currentAgent) router.replace(r); });
function onSubmit(){ error.value=''; const a=loginAgent(username.value,password.value); if(!a){ error.value='Username/password salah.'; return; } router.push(String(route.query.redirect||'/agent/tickets')); }
</script>
