<template>
  <div class='form-container'>
    <h2>Create Ticket</h2>
    <form @submit.prevent='submitTicket'>
      <input v-model='ticket.nomorKaryawan' placeholder='Nomor Karyawan' required />
      <input v-model='ticket.namaKaryawan' placeholder='Nama Karyawan' required />
      <input v-model='ticket.lokasiLantai' placeholder='Lokasi Lantai' required />
      <input v-model='ticket.lokasiKeluhan' placeholder='Lokasi Tempat Keluhan' required />
      <select v-model='ticket.kategori' required>
        <option disabled value=''>Pilih Kategori</option>
        <option>Hardware</option>
        <option>Software</option>
        <option>Internet</option>
        <option>Telepon</option>
      </select>
      <input v-model='ticket.nomorExt' placeholder='Nomor Extension' />
      <input type='file' @change='handleFileUpload' />
      <button type='submit'>Submit</button>
    </form>
  </div>
</template>

<script>
export default {
  data() {
    return {
      ticket: {
        nomorKaryawan: '',
        namaKaryawan: '',
        lokasiLantai: '',
        lokasiKeluhan: '',
        kategori: '',
        nomorExt: '',
        foto: null
      }
    };
  },
  methods: {
    handleFileUpload(event) {
      this.ticket.foto = event.target.files[0];
    },
    submitTicket() {
      console.log('Ticket submitted:', this.ticket);
      alert('Ticket berhasil dibuat (dummy)');
    }
  }
};
</script>

<style>
.form-container { max-width: 400px; margin: auto; }
form input, form select { display: block; width: 100%; margin-bottom: 10px; padding: 8px; }
</style>
