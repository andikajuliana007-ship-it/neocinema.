// ============================================================
// js/pages/movies.js
// Logic untuk halaman movies.html
//
// PERUBAHAN (v2 — Backend):
//   - Film di-fetch dari API: GET /api/movies?q=&genre=
//   - Search dan filter genre sekarang dikirim ke server
//   - Hasil pencarian realtime dengan debounce
//
// FILE INI BUTUH:
//   <script src="js/api.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/pages/movies.js"></script>
// ============================================================

document.addEventListener("DOMContentLoaded", async function () {

  // ── NAVBAR ────────────────────────────────────────────────
  initNavbar();
  setActiveNavLink();

  // ── AMBIL REFERENSI ELEMEN HTML ───────────────────────────
  var searchInput = document.getElementById("search-movie");
  var genreFilter = document.getElementById("genre-filter");
  var movieListEl = document.getElementById("movie-list");
  var resultCount = document.getElementById("result-count");

  if (!searchInput || !movieListEl) {
    console.error("movies.js: Elemen yang dibutuhkan tidak ditemukan di HTML");
    return;
  }

  // ── TAMPILKAN SEMUA FILM SAAT PERTAMA BUKA ────────────────
  tampilkanLoading();
  var semuaFilm = [];
  try {
    semuaFilm = await API.getMovies();
  } catch (err) {
    console.error("movies.js: Gagal fetch film:", err.message);
    tampilkanError(movieListEl, err.message);
    return;
  }

  renderFilm(semuaFilm);

  // ── POPULATE GENRE DROPDOWN SECARA DINAMIS ────────────────
  if (genreFilter) {
    populateGenreDropdown(genreFilter, semuaFilm);
  }

  // ── EVENT LISTENER: SEARCH (debounce 300ms) ───────────────
  searchInput.addEventListener("input", debounce(async function () {
    await terapkanFilter();
  }, 300));

  // ── EVENT LISTENER: GENRE FILTER ──────────────────────────
  if (genreFilter) {
    genreFilter.addEventListener("change", async function () {
      await terapkanFilter();
    });
  }

  // ── SCROLL REVEAL ─────────────────────────────────────────
  initScrollReveal();


  // ==========================================================
  // FUNGSI INTERNAL
  // ==========================================================

  // ── TERAPKAN SEMUA FILTER → FETCH KE API ─────────────────
  async function terapkanFilter() {
    var keyword = searchInput.value.trim();
    var genre   = genreFilter ? genreFilter.value : "all";

    tampilkanLoading();
    try {
      var hasil = await API.getMovies({ q: keyword, genre: genre });
      renderFilm(hasil);
    } catch (err) {
      console.error("movies.js: Filter error:", err.message);
      tampilkanError(movieListEl, err.message);
    }
  }


  // ── RENDER FILM KE GRID ───────────────────────────────────
  function renderFilm(arrayFilm) {
    if (resultCount) {
      resultCount.textContent = arrayFilm.length + " film ditemukan";
    }

    if (arrayFilm.length === 0) {
      movieListEl.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-icon">🎬</span>' +
          '<p>Tidak ada film yang cocok.<br>Coba kata kunci atau genre lain.</p>' +
        '</div>';
      return;
    }

    movieListEl.innerHTML = arrayFilm.map(buatKartuFilm).join("");
    initScrollReveal();
  }


  // ── LOADING STATE ─────────────────────────────────────────
  function tampilkanLoading() {
    movieListEl.innerHTML =
      '<div style="text-align:center;padding:60px 20px;grid-column:1/-1;">' +
        '<p style="font-size:2.5rem;margin-bottom:12px;animation:pulse 1s infinite;">🎬</p>' +
        '<p style="color:var(--text-secondary);">Memuat film...</p>' +
      '</div>';
  }


  // ── BUAT HTML SATU KARTU FILM ─────────────────────────────
  function buatKartuFilm(film) {
    return (
      '<article class="movie-card reveal">' +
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
            '<span class="duration-text">' + formatDurasi(film.duration) + '</span>' +
          '</div>' +
          '<span class="badge">' + film.genre[0] + '</span>' +
          '<a href="movie-detail.html?id=' + film.id + '" class="btn btn-sm">Detail &amp; Jadwal →</a>' +
        '</div>' +
      '</article>'
    );
  }


  // ── ISI DROPDOWN GENRE DARI DATA ─────────────────────────
  function populateGenreDropdown(selectEl, films) {
    var genreSet = new Set();
    films.forEach(function (film) {
      film.genre.forEach(function (g) { genreSet.add(g); });
    });

    Array.from(genreSet).sort().forEach(function (genre) {
      var option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      selectEl.appendChild(option);
    });
  }


  // ── TAMPILKAN ERROR ───────────────────────────────────────
  function tampilkanError(container, pesan) {
    container.innerHTML =
      '<div style="text-align:center;padding:60px 20px;grid-column:1/-1;">' +
        '<p style="font-size:2.5rem;margin-bottom:12px;">⚠️</p>' +
        '<h3 style="color:var(--text-primary);font-family:var(--font-display);margin-bottom:8px;">Gagal Memuat Film</h3>' +
        '<p style="color:var(--text-secondary);">' + pesan + '</p>' +
      '</div>';
  }

});
