<template>
  <div class="landing">
    <h1>Welcome to IT Ticketing System</h1>
    <div class="buttons">
      <router-link to="/create-ticket">
        <button>Create Ticket</button>
      </router-link>
      <router-link to="/login">
        <button>Login</button>
      </router-link>
    </div>
  </div>
</template>

<style>
.landing {
  text-align: center;
  margin-top: 50px;
}
.buttons button {
  margin: 10px;
  padding: 10px 20px;
}
</style>
