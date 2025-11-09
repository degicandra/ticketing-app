
<template>
  <section class="fade-in hero-wrap">
    <div class="hero-grid" style="padding:24px;">
      <div>
        <h2 class="hero-title">Selamat Datang di IT Helpdesk</h2>
        <p class="hero-sub">Solusi cepat untuk keluhan IT Anda—buat tiket atau masuk sebagai IT untuk mengelola.</p>
        <div class="hero-actions">
          <RouterLink :to="{ name: 'user-login', query: { redirect: '/create-ticket' } }"><button class="btn">Create Ticket</button></RouterLink>
          <RouterLink :to="{ name: 'agent-login', query: { redirect: '/agent/tickets' } }"><button class="btn btn-secondary">Login IT</button></RouterLink>
        </div>
      </div>
      <div class="center">
        <img :src="visual" alt="IT Helpdesk Visual" class="hero-img" />
      </div>
    </div>
    <div class="hero-accent" aria-hidden="true"></div>
  </section>
</template>
<script setup>
import visual from '../assets/ticketing-visual.png';
</script>
