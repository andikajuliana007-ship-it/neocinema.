// ============================================================
// js/main.js
// Entry point — file JS terakhir yang di-load di index.html
//
// TUGAS: inisialisasi semua komponen untuk halaman BERANDA
//
// URUTAN LOAD SCRIPT DI index.html:
//   <script src="js/data.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/components/toast.js"></script>
//   <script src="js/components/modal.js"></script>
//   <script src="js/components/carousel.js"></script>
//   <script src="js/pages/home.js"></script>
//   <script src="js/main.js"></script>   ← TERAKHIR
//
// Kenapa main.js di urutan terakhir?
// Karena main.js memanggil fungsi dari semua file di atas.
// Kalau load duluan → fungsi belum ada → error "is not defined"
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

  console.log("🎬 Neo Cinema — main.js loaded");
  console.log("📦 Total film tersedia:", MOVIES.length);

  // ── INISIALISASI KOMPONEN GLOBAL ──────────────────────────
  // Komponen yang aktif di semua halaman
  // Catatan: initNavbar() dan setActiveNavLink() sudah dipanggil 
  // di home.js, jadi tidak perlu dipanggil ulang di sini

  // Modal — inisialisasi jika ada modal di halaman
  if (typeof initModals === "function") {
    initModals();
  }

  // Scroll Reveal — sudah dipanggil di home.js juga
  // initScrollReveal();

  // ── LOG INFO UNTUK DEBUG ──────────────────────────────────
  // Hapus baris console.log ini saat project sudah production
  console.log("✅ Komponen berhasil diinisialisasi");
  console.log("📄 Halaman:", window.location.pathname);

});


// ============================================================
// CATATAN UNTUK MASA DEPAN:
//
// Kalau nanti ingin tambah fitur:
// 1. Search global     → tambah komponen components/search.js
// 2. Auth/login        → tambah components/auth.js
// 3. Dark/light mode   → tambah utils fungsi toggleTheme()
// 4. Favorit film      → simpan ke localStorage di utils.js
// 5. Koneksi ke API    → ganti isi data.js dengan fetch()
//
// Struktur folder sudah disiapkan, tinggal isi filenya
// ============================================================
