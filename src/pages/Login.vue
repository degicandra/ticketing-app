<template>
  <div class='login-container'>
    <h2>Login</h2>
    <form @submit.prevent='login'>
      <input v-model='username' placeholder='Username' required />
      <input type='password' v-model='password' placeholder='Password' required />
      <button type='submit'>Login</button>
    </form>
  </div>
</template>

<script>
export default {
  data() {
    return { username: '', password: '' };
  },
  methods: {
    login() {
      alert(`Login dummy: ${this.username}`);
      this.$router.push('/dashboard');
    }
  }
};
</script>

<style>
.login-container { max-width: 300px; margin: auto; }
form input { display: block; width: 100%; margin-bottom: 10px; padding: 8px; }
</style>
