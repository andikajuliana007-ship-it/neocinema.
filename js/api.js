// ============================================================
// js/api.js
// Modul helper terpusat untuk berkomunikasi dengan backend API
//
// KONSEP:
//   Semua request ke server dikumpulkan di satu file ini.
//   Halaman-halaman lain cukup panggil fungsi API.*
//   tanpa perlu tahu URL atau format request yang dibutuhkan.
//
// CARA PAKAI:
//   var films = await API.getMovies();
//   var film  = await API.getMovieById(3);
//   var kursi = await API.getSeats(3, "19:45");
//   var tiket = await API.createBooking({ movieId, filmTitle, time, seats, total });
//   var tiket = await API.getBooking("NC-ABC123");
// ============================================================

var API = (function () {

  // Base URL — otomatis pakai origin yang sama dengan halaman
  // Jadi: http://localhost:3000/api
  var BASE = window.location.origin + "/api";


  // ── HELPER: fetch + parse JSON ────────────────────────────
  // Semua request diproses di sini.
  // Kalau server return error → lempar exception dengan pesan dari server.
  async function request(url, options) {
    try {
      var response = await fetch(url, options);
      var json     = await response.json();

      if (!response.ok) {
        // Server mengembalikan error (4xx/5xx)
        var pesan = json.message || ("Server error: " + response.status);
        throw new Error(pesan);
      }

      return json;

    } catch (err) {
      // Network error atau JSON parse error
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        throw new Error("Tidak bisa terhubung ke server. Pastikan server Neo Cinema berjalan (npm start).");
      }
      throw err;
    }
  }


  // ============================================================
  // getMovies(options)
  // Ambil semua film, dengan filter opsional
  //
  // @param  {Object} opts   - { q: "keyword", genre: "Sci-Fi" }
  // @return {Array}  films  - array of movie objects
  // ============================================================
  async function getMovies(opts) {
    opts = opts || {};
    var params = new URLSearchParams();
    if (opts.q)     params.set("q",     opts.q);
    if (opts.genre && opts.genre !== "all") params.set("genre", opts.genre);

    var url  = BASE + "/movies";
    var qs   = params.toString();
    if (qs) url += "?" + qs;

    var res = await request(url);
    return res.data;
  }


  // ============================================================
  // getMovieById(id)
  // Ambil satu film berdasarkan id
  //
  // @param  {number|string} id
  // @return {Object} film
  // ============================================================
  async function getMovieById(id) {
    var res = await request(BASE + "/movies/" + id);
    return res.data;
  }


  // ============================================================
  // getSeats(movieId, time)
  // Ambil daftar kursi yang terisi untuk sesi tertentu
  //
  // @param  {number|string} movieId
  // @param  {string}        time    - contoh: "19:45"
  // @return {Array<string>} takenSeats - contoh: ["A1","B3","C5"]
  // ============================================================
  async function getSeats(movieId, time) {
    var params = new URLSearchParams({ time: time });
    var res    = await request(BASE + "/movies/" + movieId + "/seats?" + params.toString());
    return res.takenSeats;
  }


  // ============================================================
  // createBooking(data)
  // Buat booking baru dan simpan ke server
  //
  // @param  {Object} data - { movieId, filmTitle, time, seats[], total }
  // @return {Object} booking - data lengkap booking yang disimpan
  // ============================================================
  async function createBooking(data) {
    var res = await request(BASE + "/bookings", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(data)
    });
    return res.data;
  }


  // ============================================================
  // getBooking(bookingId)
  // Ambil detail booking berdasarkan bookingId
  //
  // @param  {string} bookingId - contoh: "NC-ABC123"
  // @return {Object} booking
  // ============================================================
  async function getBooking(bookingId) {
    var res = await request(BASE + "/bookings/" + bookingId);
    return res.data;
  }


  // ── Expose fungsi-fungsi publik ───────────────────────────
  return {
    getMovies:     getMovies,
    getMovieById:  getMovieById,
    getSeats:      getSeats,
    createBooking: createBooking,
    getBooking:    getBooking
  };

})();
