// ============================================================
// js/pages/detail.js
// Logic untuk halaman movie-detail.html
//
// PERUBAHAN (v2 — Backend):
//   - Detail film di-fetch dari API: GET /api/movies/:id
//   - Jadwal tayang tetap simulasi statis (bisa dikembangkan)
//
// FILE INI BUTUH:
//   <script src="js/api.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/components/toast.js"></script>
//   <script src="js/pages/detail.js"></script>
// ============================================================

document.addEventListener("DOMContentLoaded", async function () {

  // ── NAVBAR ────────────────────────────────────────────────
  initNavbar();
  setActiveNavLink();

  // ── BACA ID DARI URL ──────────────────────────────────────
  var filmId = getParam("id");

  if (!filmId) {
    console.warn("detail.js: Tidak ada ?id= di URL");
    window.location.href = "movies.html";
    return;
  }

  // ── FETCH DETAIL FILM DARI API ────────────────────────────
  var film;
  try {
    film = await API.getMovieById(filmId);
  } catch (err) {
    console.error("detail.js: Gagal fetch detail film:", err.message);
    if (err.message.includes("tidak ditemukan")) {
      tampilkanErrorTidakDitemukan(filmId);
    } else {
      tampilkanErrorKoneksi();
    }
    return;
  }

  // ── ISI SEMUA ELEMEN HTML ─────────────────────────────────
  isiKontenHalaman(film);

  // ── RENDER JADWAL TAYANG ──────────────────────────────────
  renderJadwal(film);

});


// ============================================================
// FUNGSI: isiKontenHalaman(film)
// Update semua elemen di HTML dengan data dari object film
// ============================================================
function isiKontenHalaman(film) {

  // Update judul tab browser
  document.title = film.title + " | Neo Cinema";

  function isi(id, nilai) {
    var el = document.getElementById(id);
    if (el) el.textContent = nilai;
  }

  function isiHTML(id, nilai) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = nilai;
  }

  function isiSrc(id, src, alt) {
    var el = document.getElementById(id);
    if (el) { el.src = src; el.alt = alt || ""; }
  }

  function isiHref(id, href) {
    var el = document.getElementById(id);
    if (el) el.href = href;
  }

  // ── ISI SETIAP ELEMEN ─────────────────────────────────────

  // Poster
  isiSrc("detail-poster", film.poster, "Poster " + film.title);

  // Background banner
  isiSrc("detail-banner", film.banner, film.title);

  // Judul
  isi("detail-title", film.title);

  // Rating
  isiHTML("detail-rating", "⭐ " + film.rating + "/10 &nbsp; <span style='color:#ffaa00;'>" + buatBintang(film.rating) + "</span>");

  // Durasi
  isi("detail-duration", "⏱ " + formatDurasi(film.duration));

  // Tahun
  isi("detail-year", "📅 " + film.year);

  // Genre Badges
  var genreBadgesEl = document.getElementById("detail-genre-badges");
  if (genreBadgesEl) {
    genreBadgesEl.innerHTML = film.genre.map(function (g, i) {
      var badgeClass = i % 2 === 0 ? "badge" : "badge badge-cyan";
      return '<span class="' + badgeClass + '">' + g + '</span>';
    }).join("");
  }

  // Sinopsis
  isi("detail-synopsis", film.synopsis);

  // Info tambahan
  isi("detail-director",    film.director);
  isi("detail-language",    film.language);
  isi("detail-age",         film.ageRating);
  isi("detail-ratingcount", film.ratingCount.toLocaleString("id-ID") + " review");

  // Harga
  if (film.price) {
    isi("detail-price-regular", formatHarga(film.price.regular));
    isi("detail-price-vip",     formatHarga(film.price.vip));
  }

  // Link tombol booking
  isiHref("booking-btn", "booking.html?id=" + film.id);
}


// ============================================================
// FUNGSI: renderJadwal(film)
// Render jadwal tayang simulasi untuk hari ini
// ============================================================
function renderJadwal(film) {
  var jadwalGrid = document.getElementById("jadwal-grid");
  if (!jadwalGrid) return;

  var jadwalList = ["10:00", "12:30", "15:00", "17:30", "19:45", "21:30"];

  jadwalGrid.innerHTML = jadwalList.map(function (jam) {
    return (
      '<button class="jadwal-btn" onclick="pilihJadwal(this, \'' + jam + '\', ' + film.id + ')">' +
        jam +
      '</button>'
    );
  }).join("");
}


// ============================================================
// FUNGSI: pilihJadwal(el, jam, filmId)
// Highlight jadwal yang dipilih & simpan ke localStorage
// ============================================================
function pilihJadwal(el, jam, filmId) {
  // Hapus active dari semua
  var semuaBtn = document.querySelectorAll(".jadwal-btn");
  semuaBtn.forEach(function (btn) {
    btn.classList.remove("active");
  });

  // Tandai yang dipilih
  el.classList.add("active");

  // Simpan jadwal terpilih ke localStorage
  localStorage.setItem("neo_selected_time", jam);

  // Update link booking
  var bookingBtn = document.getElementById("booking-btn");
  if (bookingBtn) {
    bookingBtn.href = "booking.html?id=" + filmId + "&time=" + encodeURIComponent(jam);
  }

  // Feedback toast
  if (typeof showToast === "function") {
    showToast("Jadwal " + jam + " dipilih!", "success");
  }
}


// ============================================================
// FUNGSI: tampilkanErrorTidakDitemukan(id)
// ============================================================
function tampilkanErrorTidakDitemukan(id) {
  var container = document.querySelector("main") ||
                  document.querySelector(".movie-detail-container") ||
                  document.body;

  container.innerHTML =
    '<div style="text-align:center;padding:120px 20px;">' +
      '<p style="font-size:3rem;margin-bottom:20px;">🎬</p>' +
      '<h2 style="color:var(--text-primary);font-family:var(--font-display);margin-bottom:12px;">Film Tidak Ditemukan</h2>' +
      '<p style="color:var(--text-secondary);margin-bottom:32px;">Film dengan ID ' + id + ' tidak ada dalam database kami.</p>' +
      '<a href="movies.html" style="display:inline-block;padding:12px 28px;background:var(--neon-primary);color:#fff;border-radius:10px;font-weight:600;box-shadow:0 0 15px rgba(123,47,255,.5);">← Kembali ke Daftar Film</a>' +
    '</div>';
}


// ============================================================
// FUNGSI: tampilkanErrorKoneksi()
// ============================================================
function tampilkanErrorKoneksi() {
  var container = document.querySelector(".movie-detail-container") || document.body;
  container.innerHTML =
    '<div style="text-align:center;padding:120px 20px;">' +
      '<p style="font-size:3rem;margin-bottom:16px;">⚠️</p>' +
      '<h2 style="color:var(--text-primary);font-family:var(--font-display);margin-bottom:8px;">Server Tidak Terhubung</h2>' +
      '<p style="color:var(--text-secondary);margin-bottom:32px;">Pastikan server Neo Cinema berjalan.<br><code style="background:rgba(255,255,255,.1);padding:2px 8px;border-radius:4px;">npm start</code></p>' +
      '<a href="movies.html" style="display:inline-block;padding:12px 28px;background:var(--neon-primary);color:#fff;border-radius:10px;font-weight:600;">← Kembali</a>' +
    '</div>';
}
