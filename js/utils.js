// ============================================================
// js/utils.js
// Fungsi-fungsi helper yang dipakai di BANYAK file lain
//
// PRINSIP: DRY = Don't Repeat Yourself
// Kalau satu fungsi dipakai di 2+ tempat → taruh di sini
// ============================================================


// ------------------------------------------------------------
// FORMAT DURASI
// Mengubah angka menit menjadi teks "2j 22m"
//
// Math.floor(142 / 60) = 2      ← jam (buang desimal)
// 142 % 60             = 22     ← sisa menit (modulo)
// ------------------------------------------------------------
function formatDurasi(menit) {
  var jam = Math.floor(menit / 60);
  var sisaMenit = menit % 60;
  return jam + "j " + sisaMenit + "m";
}


// ------------------------------------------------------------
// FORMAT HARGA
// Mengubah angka 55000 menjadi "Rp 55.000"
//
// .toLocaleString("id-ID") → format angka gaya Indonesia
// (titik sebagai pemisah ribuan, bukan koma seperti di US)
// ------------------------------------------------------------
function formatHarga(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}


// ------------------------------------------------------------
// BUAT BINTANG DARI RATING
// Rating 1–10 dikonversi ke tampilan 5 bintang
//
// Rating 8.7 → Math.round(8.7 / 2) = 4 → "★★★★☆"
// "★".repeat(4)  → "★★★★"
// "☆".repeat(1)  → "☆"
// ------------------------------------------------------------
function buatBintang(rating) {
  var bintangPenuh = Math.round(rating / 2);
  var bintangKosong = 5 - bintangPenuh;
  return "★".repeat(bintangPenuh) + "☆".repeat(bintangKosong);
}


// ------------------------------------------------------------
// AMBIL QUERY PARAMETER DARI URL
// Memudahkan baca ?id=3 dari URL di mana saja
//
// Contoh URL: movie-detail.html?id=3
// getParam("id") → "3"
//
// URLSearchParams → class bawaan browser untuk parse URL
// window.location.search → bagian URL setelah tanda ?
// ------------------------------------------------------------
function getParam(key) {
  var params = new URLSearchParams(window.location.search);
  return params.get(key);
}


// ------------------------------------------------------------
// DEBOUNCE — batasi frekuensi pemanggilan fungsi
// Berguna untuk search: tidak query setiap ketukan keyboard
// tapi tunggu user berhenti mengetik 300ms baru eksekusi
//
// Cara kerja:
// 1. Setiap kali dipanggil → cancel timer sebelumnya
// 2. Set timer baru (delay ms)
// 3. Kalau dalam delay tidak dipanggil lagi → eksekusi fn()
// ------------------------------------------------------------
function debounce(fn, delay) {
  var timer;
  return function () {
    clearTimeout(timer);
    var args = arguments;
    var ctx = this;
    timer = setTimeout(function () {
      fn.apply(ctx, args);
    }, delay);
  };
}


// ------------------------------------------------------------
// SCROLL REVEAL — animasi elemen muncul saat discroll ke sana
//
// IntersectionObserver → browser API yang deteksi kapan
// suatu elemen masuk ke area yang terlihat di layar
//
// Cara pakai di HTML: <div class="reveal">...</div>
// Cara pakai di CSS:
//   .reveal { opacity: 0; transform: translateY(20px); transition: 0.5s; }
//   .reveal.visible { opacity: 1; transform: translateY(0); }
// ------------------------------------------------------------
function initScrollReveal() {
  // Buat satu observer yang akan memantau semua elemen .reveal
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          // Elemen terlihat → tambah class "visible"
          entry.target.classList.add("visible");
          // Berhenti pantau elemen ini (animasinya cukup sekali)
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 } // trigger saat 15% elemen terlihat
  );

  // Daftarkan semua elemen dengan class "reveal"
  var elems = document.querySelectorAll(".reveal");
  elems.forEach(function (el) {
    observer.observe(el);
  });
}


// ------------------------------------------------------------
// SET ACTIVE NAV LINK
// Tandai link navbar yang sesuai halaman aktif
//
// window.location.pathname → path URL saat ini
// .split("/").pop() → ambil bagian terakhir, misal "movies.html"
// ------------------------------------------------------------
function setActiveNavLink() {
  var halaman = window.location.pathname.split("/").pop() || "index.html";
  var links = document.querySelectorAll(".nav-links a");

  links.forEach(function (link) {
    // Hapus class active dari semua link dulu
    link.classList.remove("active");

    // Tambah active ke link yang href-nya cocok dengan halaman ini
    var href = link.getAttribute("href");
    if (href === halaman) {
      link.classList.add("active");
    }
  });
}
