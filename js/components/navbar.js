// ============================================================
// js/components/navbar.js
// Komponen navbar: scroll effect + hamburger mobile
//
// CARA PAKAI: panggil initNavbar() di setiap halaman
// setelah DOM siap (di dalam DOMContentLoaded)
// ============================================================

function initNavbar() {
  var navbar = document.getElementById("main-nav");

  // Guard: kalau navbar tidak ada di halaman ini, keluar
  if (!navbar) return;

  // ----------------------------------------------------------
  // SCROLL EFFECT
  // Saat halaman discroll > 60px, navbar jadi lebih gelap
  // dengan class "scrolled" yang kamu definisikan di CSS:
  //   .navbar.scrolled { background: rgba(...); box-shadow: ...; }
  // ----------------------------------------------------------
  function handleScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  // { passive: true } → hint ke browser bahwa kita tidak
  // akan memanggil preventDefault() → scroll lebih smooth
  window.addEventListener("scroll", handleScroll, { passive: true });

  // Panggil sekali saat load (kalau halaman dimuat sudah di tengah)
  handleScroll();

  // ----------------------------------------------------------
  // HAMBURGER MENU (mobile)
  // Butuh elemen di HTML:
  //   <button id="hamburger" class="hamburger">
  //     <span></span><span></span><span></span>
  //   </button>
  //   <div id="mobile-menu" class="mobile-menu">...</div>
  // ----------------------------------------------------------
  var hamburger = document.getElementById("hamburger");
  var mobileMenu = document.getElementById("mobile-menu");

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", function () {
      // toggle() → kalau ada hapus, kalau tidak ada tambahkan
      var isOpen = hamburger.classList.toggle("open");
      mobileMenu.classList.toggle("open", isOpen);

      // Accessibility: update aria-expanded
      hamburger.setAttribute("aria-expanded", isOpen);

      // Kunci scroll body saat menu terbuka
      document.body.style.overflow = isOpen ? "hidden" : "";
    });

    // Tutup menu saat klik salah satu link di dalamnya
    var menuLinks = mobileMenu.querySelectorAll("a");
    menuLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        hamburger.classList.remove("open");
        mobileMenu.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    // Tutup menu saat klik di luar area navbar
    document.addEventListener("click", function (e) {
      var klikDiLuarNavbar = !navbar.contains(e.target);
      var klikDiLuarMenu = !mobileMenu.contains(e.target);
      if (klikDiLuarNavbar && klikDiLuarMenu) {
        hamburger.classList.remove("open");
        mobileMenu.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      }
    });
  }
}
