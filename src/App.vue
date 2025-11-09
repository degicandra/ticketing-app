
<template>
  <div class="container">
    <header class="header">
      <h1>Helpdesk Ticketing</h1>
      <nav class="nav">
        <RouterLink v-if="!isAgent" to="/">Home</RouterLink>
        <RouterLink v-else to="/agent/dashboard">Dashboard</RouterLink>

        <template v-if="isUser">
          <RouterLink :to="{ name: 'user-login', query: { redirect: '/create-ticket' } }">Create Ticket</RouterLink>
          <RouterLink to="/my-tickets">My Tickets</RouterLink>
        </template>

        <template v-else-if="isAgent">
          <RouterLink to="/agent/tickets">Agent Tickets</RouterLink>
          <RouterLink to="/agent/users">Manage Users</RouterLink>
          <RouterLink to="/agent/it-users">Manage IT</RouterLink>
          <RouterLink to="/agent/floors">Manage Floors</RouterLink>
          <RouterLink to="/agent/categories">Manage Categories</RouterLink>
          <RouterLink to="/agent/locations">Manage Locations</RouterLink>
        </template>

        <template v-else>
          <RouterLink :to="{ name: 'user-login', query: { redirect: '/create-ticket' } }">Create Ticket</RouterLink>
          <RouterLink :to="{ name: 'agent-login', query: { redirect: '/agent/tickets' } }">Login IT</RouterLink>
        </template>

        <button v-if="isUser || isAgent" class="link-like" @click="logoutAndGoHome">Logout</button>
      </nav>
    </header>

    <main class="main">
      <RouterView />
    </main>

    <footer class="footer center" style="margin-top:18px; color: var(--muted);">
      <small>© {{ new Date().getFullYear() }} IT Helpdesk</small>
    </footer>
  </div>
</template>
<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from './services/auth';
const router = useRouter();
const auth = useAuth();
const isUser = computed(() => !!auth.state.currentUser && !auth.state.currentAgent);
const isAgent = computed(() => !!auth.state.currentAgent && !auth.state.currentUser);
function logoutAndGoHome(){ auth.logoutAll(); router.replace('/'); }
</script>
