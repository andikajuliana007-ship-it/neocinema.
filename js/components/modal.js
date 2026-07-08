// ============================================================
// js/components/modal.js
// Modal dialog yang bisa dipakai di semua halaman
//
// CARA PAKAI:
//   openModal("id-modal-kamu")    ← buka modal
//   closeModal("id-modal-kamu")   ← tutup modal
//
// STRUKTUR HTML YANG DIBUTUHKAN:
//   <div class="modal-backdrop" id="nama-modal">
//     <div class="modal-box">
//       <button class="modal-close" data-close="nama-modal">✕</button>
//       <div class="modal-body">
//         ... isi konten modal ...
//       </div>
//     </div>
//   </div>
//
// STRUKTUR CSS YANG DIBUTUHKAN:
//   .modal-backdrop {
//     position: fixed; inset: 0; background: rgba(0,0,0,.85);
//     display: flex; align-items: center; justify-content: center;
//     z-index: 2000;
//     opacity: 0; pointer-events: none; transition: opacity .3s;
//   }
//   .modal-backdrop.active { opacity: 1; pointer-events: all; }
//   .modal-box { background: var(--bg-elevated); border-radius: 16px; padding: 32px; ... }
// ============================================================

// BUKA MODAL
function openModal(modalId) {
  var backdrop = document.getElementById(modalId);
  if (!backdrop) {
    console.warn("openModal: elemen #" + modalId + " tidak ditemukan");
    return;
  }

  backdrop.classList.add("active");

  // Kunci scroll background saat modal terbuka
  document.body.style.overflow = "hidden";

  // Fokus ke tombol close agar aksesibel via keyboard
  var closeBtn = backdrop.querySelector(".modal-close");
  if (closeBtn) closeBtn.focus();
}


// TUTUP MODAL
function closeModal(modalId) {
  var backdrop = document.getElementById(modalId);
  if (!backdrop) return;

  backdrop.classList.remove("active");

  // Kembalikan scroll HANYA jika tidak ada modal lain yang masih terbuka
  var modalAktif = document.querySelectorAll(".modal-backdrop.active");
  if (modalAktif.length === 0) {
    document.body.style.overflow = "";
  }
}


// INISIALISASI SEMUA MODAL DI HALAMAN
// Panggil sekali saat DOMContentLoaded
function initModals() {

  // 1. Tombol dengan atribut [data-open="id-modal"] → buka modal
  var tombolBuka = document.querySelectorAll("[data-open]");
  tombolBuka.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-open");
      openModal(targetId);
    });
  });

  // 2. Tombol close di dalam modal → tutup modal parent-nya
  var tombolTutup = document.querySelectorAll(".modal-close");
  tombolTutup.forEach(function (btn) {
    btn.addEventListener("click", function () {
      // .closest() → naik ke atas DOM sampai ketemu elemen yang cocok
      var backdrop = btn.closest(".modal-backdrop");
      if (backdrop) closeModal(backdrop.id);
    });
  });

  // 3. Klik area gelap (backdrop) di luar kotak modal → tutup
  var semuaBackdrop = document.querySelectorAll(".modal-backdrop");
  semuaBackdrop.forEach(function (backdrop) {
    backdrop.addEventListener("click", function (e) {
      // e.target === backdrop → yang diklik persis element backdrop-nya
      // bukan anak-anaknya (isi modal)
      if (e.target === backdrop) {
        closeModal(backdrop.id);
      }
    });
  });

  // 4. Tekan Escape → tutup modal yang sedang aktif
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var aktif = document.querySelector(".modal-backdrop.active");
      if (aktif) closeModal(aktif.id);
    }
  });
}
