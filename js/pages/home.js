// ============================================================
// js/pages/home.js
// Logic khusus halaman index.html (Beranda)
//
// PERUBAHAN (v2 — Backend):
//   Data film sekarang di-fetch dari API (GET /api/movies)
//   bukan dari variabel global MOVIES di data.js.
//
// FILE INI BUTUH (load duluan di HTML, urut dari atas):
//   <script src="js/api.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/components/carousel.js"></script>
//   <script src="js/pages/home.js"></script>
// ============================================================

document.addEventListener("DOMContentLoaded", async function () {

  // ── 1. NAVBAR ─────────────────────────────────────────────
  initNavbar();
  setActiveNavLink();

  // ── 2. AMBIL DATA FILM DARI API ───────────────────────────
  var movies = [];
  try {
    movies = await API.getMovies();
  } catch (err) {
    console.error("home.js: Gagal fetch film dari API:", err.message);
    tampilkanErrorKoneksi();
    return;
  }

  // ── 3. HERO CAROUSEL ──────────────────────────────────────
  var filmCarousel = movies.slice(0, 3);
  initCarousel("hero-carousel", filmCarousel);

  // ── 4. RENDER FEATURED GRID ───────────────────────────────
  renderFeaturedGrid(movies);

  // ── 5. SCROLL REVEAL ──────────────────────────────────────
  initScrollReveal();

});


// ============================================================
// FUNGSI: renderFeaturedGrid(movies)
// Render semua film ke dalam grid di halaman beranda
// ============================================================
function renderFeaturedGrid(movies) {
  var container = document.getElementById("featured-grid");

  if (!container) {
    console.warn("home.js: #featured-grid tidak ditemukan di HTML");
    return;
  }

  if (!movies || movies.length === 0) {
    container.innerHTML = '<p class="text-secondary" style="text-align:center;padding:40px;">Tidak ada film tersedia saat ini.</p>';
    return;
  }

  container.innerHTML = "";

  movies.forEach(function (film) {
    var kartu = buatKartuFilm(film);
    container.insertAdjacentHTML("beforeend", kartu);
  });

  initScrollReveal();
}


// ============================================================
// FUNGSI: buatKartuFilm(film)
// Terima satu object film, kembalikan string HTML kartu
// ============================================================
function buatKartuFilm(film) {
  var genrePertama = film.genre[0];
  var durasiText   = formatDurasi(film.duration);

  return (
    '<article class="movie-card reveal" onclick="lihatDetailFilm(' + film.id + ')">' +
      '<img ' +
        'src="' + film.poster + '" ' +
        'alt="Poster ' + film.title + '" ' +
        'loading="lazy" ' +
        'onerror="this.src=\'https://picsum.photos/seed/err/400/600\'"' +
      '/>' +
      '<div class="card-body">' +
        '<h3>' + film.title + '</h3>' +
        '<div class="card-meta">' +
          '<span class="rating">⭐ ' + film.rating + '</span>' +
          '<span class="duration-text">' + durasiText + '</span>' +
        '</div>' +
        '<span class="badge">' + genrePertama + '</span>' +
        '<a href="movie-detail.html?id=' + film.id + '" class="btn btn-sm">' +
          'Detail →' +
        '</a>' +
      '</div>' +
    '</article>'
  );
}


// ============================================================
// FUNGSI: lihatDetailFilm(id)
// Navigasi ke halaman detail dengan id film di URL
// ============================================================
function lihatDetailFilm(id) {
  window.location.href = "movie-detail.html?id=" + id;
}


// ============================================================
// FUNGSI: tampilkanErrorKoneksi()
// Tampilkan pesan saat tidak bisa konek ke backend
// ============================================================
function tampilkanErrorKoneksi() {
  var container = document.getElementById("featured-grid");
  if (container) {
    container.innerHTML =
      '<div style="text-align:center;padding:60px 20px;grid-column:1/-1;">' +
        '<p style="font-size:3rem;margin-bottom:16px;">⚠️</p>' +
        '<h3 style="color:var(--text-primary);font-family:var(--font-display);margin-bottom:8px;">Server Tidak Terhubung</h3>' +
        '<p style="color:var(--text-secondary);">Pastikan server Neo Cinema sudah berjalan.<br>Jalankan: <code style="background:rgba(255,255,255,.1);padding:2px 8px;border-radius:4px;">npm start</code></p>' +
      '</div>';
  }
}
