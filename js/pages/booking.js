// ============================================================
// js/pages/booking.js
// Logic untuk halaman booking.html — pemilihan kursi bioskop
//
// PERUBAHAN (v2 — Backend):
//   - Kursi terisi di-fetch dari API: GET /api/movies/:id/seats?time=
//   - Kursi yang sudah dipesan orang lain otomatis ter-update
//   - Checkout di-POST ke API: POST /api/bookings
//   - Data booking disimpan di server (db.json), bukan hanya localStorage
//
// FILE INI BUTUH:
//   <script src="js/api.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/components/toast.js"></script>
//   <script src="js/pages/booking.js"></script>
// ============================================================

document.addEventListener("DOMContentLoaded", async function () {

  // ── NAVBAR ────────────────────────────────────────────────
  initNavbar();

  // ── KONFIGURASI BIOSKOP ───────────────────────────────────
  var CONFIG = {
    baris:         ["A", "B", "C", "D", "E", "F"],
    kursiPerBaris: 10,
    barisVIP:      ["A", "B"],
    hargaRegular:  55000,
    hargaVIP:      85000,
    maxPilihan:    6,
    kursiTerisi:   []  // diisi dari API
  };

  // ── STATE ─────────────────────────────────────────────────
  var kursiTerpilih = [];
  var sedangCheckout = false;

  // ── BACA ID FILM DAN JADWAL DARI URL ──────────────────────
  var filmId       = getParam("id");
  var selectedTime = getParam("time") || localStorage.getItem("neo_selected_time") || "19:45";
  var film         = null;

  if (!filmId) {
    console.warn("booking.js: Tidak ada ?id= di URL, redirect ke movies");
    window.location.href = "movies.html";
    return;
  }

  // ── TAMPILKAN LOADING STATE ───────────────────────────────
  var seatGrid = document.getElementById("seat-grid");
  if (seatGrid) {
    seatGrid.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:40px 0;">Memuat denah kursi...</p>';
  }

  // ── FETCH DATA FILM & KURSI DARI API ──────────────────────
  try {
    // Fetch film dan kursi secara bersamaan (Promise.all)
    var results = await Promise.all([
      API.getMovieById(filmId),
      API.getSeats(filmId, selectedTime)
    ]);

    film                = results[0];
    CONFIG.kursiTerisi  = results[1];

    // Update harga dari data film
    if (film && film.price) {
      CONFIG.hargaRegular = film.price.regular;
      CONFIG.hargaVIP     = film.price.vip;
    }

  } catch (err) {
    console.error("booking.js: Gagal fetch data:", err.message);
    if (seatGrid) {
      seatGrid.innerHTML =
        '<div style="text-align:center;padding:40px 20px;">' +
          '<p style="font-size:2rem;margin-bottom:12px;">⚠️</p>' +
          '<p style="color:var(--text-secondary);">Gagal memuat data: ' + err.message + '</p>' +
        '</div>';
    }
    return;
  }

  // ── TAMPILKAN INFO FILM DI HEADER ─────────────────────────
  if (film) {
    var elJudul = document.getElementById("booking-movie-title");
    var elMeta  = document.getElementById("booking-movie-meta");
    if (elJudul) elJudul.textContent = "Pilih Kursi — " + film.title;
    if (elMeta)  elMeta.textContent  = film.year + " · " + film.genre.join(", ") + " · Jadwal: " + selectedTime;

    var elSummaryFilm = document.getElementById("summary-film");
    if (elSummaryFilm) elSummaryFilm.textContent = film.title;
  }

  // ── GENERATE DENAH KURSI ──────────────────────────────────
  generateDenah();

  // ── UPDATE RINGKASAN AWAL ─────────────────────────────────
  updateRingkasan();


  // ==========================================================
  // FUNGSI: generateDenah()
  // ==========================================================
  function generateDenah() {
    if (!seatGrid) {
      console.warn("booking.js: #seat-grid tidak ditemukan di HTML");
      return;
    }

    seatGrid.innerHTML = "";

    CONFIG.baris.forEach(function (labelBaris) {

      var barisEl = document.createElement("div");
      barisEl.className = "seat-row";

      // Label baris kiri
      var labelEl = document.createElement("span");
      labelEl.className = "row-label";
      labelEl.textContent = labelBaris;
      barisEl.appendChild(labelEl);

      // Kursi per baris
      for (var nomor = 1; nomor <= CONFIG.kursiPerBaris; nomor++) {

        // Lorong di tengah
        if (nomor === 6) {
          var lorongEl = document.createElement("div");
          lorongEl.className = "aisle";
          barisEl.appendChild(lorongEl);
        }

        var seatId   = labelBaris + nomor;
        var isVIP    = CONFIG.barisVIP.includes(labelBaris);
        var isTerisi = CONFIG.kursiTerisi.includes(seatId);

        var kursiEl = document.createElement("div");

        var classes = ["seat"];
        if (isVIP)    classes.push("vip");
        if (isTerisi) classes.push("taken");
        kursiEl.className = classes.join(" ");

        kursiEl.setAttribute("data-id",  seatId);
        kursiEl.setAttribute("data-vip", isVIP);

        var harga = isVIP ? formatHarga(CONFIG.hargaVIP) : formatHarga(CONFIG.hargaRegular);
        kursiEl.title = seatId + " · " + harga + (isTerisi ? " · Terisi" : "");

        if (!isTerisi) {
          (function (id, vip, el) {
            el.addEventListener("click", function () {
              handleKlikKursi(id, vip, el);
            });
          })(seatId, isVIP, kursiEl);
        }

        barisEl.appendChild(kursiEl);
      }

      // Label baris kanan
      var labelElRight = document.createElement("span");
      labelElRight.className = "row-label";
      labelElRight.textContent = labelBaris;
      barisEl.appendChild(labelElRight);

      seatGrid.appendChild(barisEl);
    });
  }


  // ==========================================================
  // FUNGSI: handleKlikKursi(seatId, isVIP, elemenKursi)
  // ==========================================================
  function handleKlikKursi(seatId, isVIP, elemenKursi) {

    var sudahDipilih = kursiTerpilih.indexOf(seatId) !== -1;

    if (sudahDipilih) {
      kursiTerpilih = kursiTerpilih.filter(function (id) { return id !== seatId; });
      elemenKursi.classList.remove("selected");
    } else {
      if (kursiTerpilih.length >= CONFIG.maxPilihan) {
        showToast("Maksimal " + CONFIG.maxPilihan + " kursi per transaksi.", "danger");
        return;
      }
      kursiTerpilih.push(seatId);
      elemenKursi.classList.add("selected");
    }

    updateRingkasan();
  }


  // ==========================================================
  // FUNGSI: updateRingkasan()
  // ==========================================================
  function updateRingkasan() {
    var totalHarga = 0;
    kursiTerpilih.forEach(function (seatId) {
      var baris = seatId.charAt(0);
      var isVIP = CONFIG.barisVIP.includes(baris);
      totalHarga += isVIP ? CONFIG.hargaVIP : CONFIG.hargaRegular;
    });

    var elCount = document.getElementById("selected-count");
    var elSeats = document.getElementById("selected-seats-display");
    var elTotal = document.getElementById("total-price");
    var elBtn   = document.getElementById("checkout-btn");

    if (elCount) elCount.textContent = kursiTerpilih.length;
    if (elTotal) elTotal.textContent = formatHarga(totalHarga);

    if (elSeats) {
      elSeats.textContent = kursiTerpilih.length > 0
        ? kursiTerpilih.join(", ")
        : "-";
    }

    if (elBtn) {
      elBtn.disabled = kursiTerpilih.length === 0;

      if (kursiTerpilih.length > 0) {
        elBtn.textContent = "🎟️ Bayar " + kursiTerpilih.length + " Tiket · " + formatHarga(totalHarga);
      } else {
        elBtn.textContent = "Bayar Tiket";
      }
    }
  }


  // ==========================================================
  // EVENT: Tombol Checkout diklik
  // ==========================================================
  var checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", async function () {

      if (kursiTerpilih.length === 0 || sedangCheckout) return;

      sedangCheckout = true;
      checkoutBtn.disabled  = true;
      checkoutBtn.textContent = "⏳ Memproses...";

      // Hitung total
      var total = 0;
      kursiTerpilih.forEach(function (seatId) {
        var baris = seatId.charAt(0);
        var isVIP = CONFIG.barisVIP.includes(baris);
        total += isVIP ? CONFIG.hargaVIP : CONFIG.hargaRegular;
      });

      var namaFilm = film ? film.title : "Film";

      try {
        // POST ke API — simpan booking ke server
        var booking = await API.createBooking({
          movieId:   parseInt(filmId),
          filmTitle: namaFilm,
          time:      selectedTime,
          seats:     kursiTerpilih,
          total:     total
        });

        // Simpan bookingId ke localStorage agar confirmation.html bisa baca
        localStorage.setItem("neo_booking_id", booking.bookingId);
        // Simpan juga data lengkap sebagai fallback
        localStorage.setItem("neo_booking", JSON.stringify(booking));

        showToast("🎉 Tiket berhasil dipesan!", "success", 2000);

        setTimeout(function () {
          window.location.href = "confirmation.html";
        }, 800);

      } catch (err) {
        console.error("booking.js: Gagal checkout:", err.message);
        showToast("❌ " + err.message, "danger", 4000);

        // Reset tombol jika gagal
        sedangCheckout = false;
        updateRingkasan();

        // Jika konflik kursi → refresh denah
        if (err.message.includes("sudah terisi")) {
          showToast("🔄 Memuat ulang denah kursi...", "info", 1500);
          setTimeout(async function () {
            try {
              CONFIG.kursiTerisi = await API.getSeats(filmId, selectedTime);
              kursiTerpilih = [];
              generateDenah();
              updateRingkasan();
            } catch (e) { /* ignore */ }
          }, 1500);
        }
      }
    });
  }

}); // akhir DOMContentLoaded
