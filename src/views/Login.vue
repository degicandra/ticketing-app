
<template>
  <div class="card" style="max-width: 720px; margin: 0 auto;">
    <h2>Login</h2>
    <p class="help">Pilih peran login: User (pembuat ticket) atau IT (penyelesai ticket).</p>

    <div style="display:flex; gap:12px; margin-top:12px;">
      <label class="label">Role:</label>
      <label><input type="radio" value="user" v-model="role" /> User</label>
      <label><input type="radio" value="agent" v-model="role" /> IT</label>
    </div>

    <div v-if="role === 'user'" style="margin-top: 16px;">
      <h3>Login User</h3>
      <div class="form-row">
        <div>
          <label class="label" for="emp">Nomor Karyawan</label>
          <input id="emp" class="input" v-model.trim="empNo" placeholder="Contoh: 123456" />
        </div>
        <div>
          <label class="label" for="name">Nama</label>
          <input id="name" class="input" v-model.trim="empName" placeholder="Contoh: Degi Chandra" />
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top: 12px;">
        <button class="btn" :disabled="!empNo" @click="loginAsUser">Login</button>
        <RouterLink to="/" class="btn btn-secondary" style="text-align:center; line-height:36px;">Batal</RouterLink>
      </div>
      <p v-if="errorUser" style="color: var(--danger); margin-top: 8px;">{{ errorUser }}</p>
    </div>

    <div v-else style="margin-top: 16px;">
      <h3>Login IT</h3>
      <div class="form-row">
        <div>
          <label class="label" for="user">Username</label>
          <input id="user" class="input" v-model.trim="username" placeholder="helpdesk" />
        </div>
        <div>
          <label class="label" for="pass">Password</label>
          <input id="pass" type="password" class="input" v-model.trim="password" placeholder="admin123" />
        </div>
      </div>
      <div style="display:flex; gap:10px; margin-top: 12px;">
        <button class="btn" :disabled="!username || !password" @click="loginAsAgent">Login</button>
        <RouterLink to="/" class="btn btn-secondary" style="text-align:center; line-height:36px;">Batal</RouterLink>
      </div>
      <p v-if="errorAgent" style="color: var(--danger); margin-top: 8px;">{{ errorAgent }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuth } from '../services/auth';

const route = useRoute();
const router = useRouter();
const { loginUser, loginAgent, state } = useAuth();

const role = ref('agent'); // default IT
const empNo = ref('');
const empName = ref('');
const username = ref('');
const password = ref('');
const errorUser = ref('');
const errorAgent = ref('');

onMounted(() => {
  const qRole = String(route.query.role || '');
  if (qRole === 'agent') role.value = 'agent';
  else if (qRole === 'user') role.value = 'user';

  // Auto-redirect jika sudah login sesuai role
  const redirect = String(route.query.redirect || '');
  if (role.value === 'user' && state.currentUser) {
    router.replace(redirect || '/create-ticket');
  } else if (role.value === 'agent' && state.currentAgent) {
    router.replace(redirect || '/agent/tickets');
  }
});

function loginAsUser() {
  errorUser.value = '';
  if (!empNo.value) { errorUser.value = 'Nomor Karyawan wajib diisi.'; return; }
  loginUser(empNo.value, empName.value);
  const redirect = route.query.redirect || '/create-ticket';
  router.push(String(redirect));
}

function loginAsAgent() {
  errorAgent.value = '';
  const agent = loginAgent(username.value, password.value);
  if (!agent) { errorAgent.value = 'Username/password salah.'; return; }
  const redirect = route.query.redirect || '/agent/tickets';
  router.push(String(redirect));
}
</script>
