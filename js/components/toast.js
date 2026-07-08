// ============================================================
// js/components/toast.js
// Notifikasi kecil yang muncul di pojok layar
//
// CARA PAKAI:
//   showToast("Booking berhasil!", "success")
//   showToast("Kursi penuh.", "danger")
//   showToast("Sedang memuat...", "info")
//
// BUTUH DI HTML: <div id="toast-area"></div> (di dalam body)
// BUTUH DI CSS:
//   #toast-area { position: fixed; bottom: 20px; right: 20px; z-index: 999; display: flex; flex-direction: column; gap: 10px; }
//   .toast { padding: 12px 18px; background: var(--bg-elevated); border-radius: 10px; ... }
//   .toast.success { border-left: 3px solid #00e87a; }
//   .toast.danger  { border-left: 3px solid #ff3358; }
//   .toast.info    { border-left: 3px solid #00d4ff; }
// ============================================================

function showToast(pesan, tipe, durasi) {
  // Default nilai parameter
  tipe   = tipe   || "info";
  durasi = durasi || 3000; // milidetik

  // Cari container toast, kalau tidak ada buat baru
  var area = document.getElementById("toast-area");
  if (!area) {
    area = document.createElement("div");
    area.id = "toast-area";
    // Inline style fallback kalau CSS toast-area belum ada
    area.style.cssText = "position:fixed;bottom:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;";
    document.body.appendChild(area);
  }

  // Ikon berdasarkan tipe
  var ikon = { success: "✓", danger: "✕", info: "ℹ" };

  // Buat elemen toast
  // innerHTML menggunakan template literal untuk kemudahan
  var toast = document.createElement("div");
  toast.className = "toast " + tipe;
  toast.style.cssText = "display:flex;align-items:center;gap:10px;padding:12px 18px;background:var(--bg-elevated,#1a1a28);border:1px solid rgba(123,47,255,.3);border-radius:10px;font-size:.88rem;color:var(--text-primary,#f0f0ff);pointer-events:all;animation:slideInToast .3s ease;min-width:220px;";
  toast.innerHTML = "<span>" + (ikon[tipe] || ikon.info) + "</span><span>" + pesan + "</span>";

  // Warna border kiri sesuai tipe
  var borderColors = { success: "#00e87a", danger: "#ff3358", info: "#00d4ff" };
  toast.style.borderLeft = "3px solid " + (borderColors[tipe] || borderColors.info);

  area.appendChild(toast);

  // Tambahkan keyframe animasi ke <style> jika belum ada
  if (!document.getElementById("toast-style")) {
    var styleEl = document.createElement("style");
    styleEl.id = "toast-style";
    styleEl.textContent = "@keyframes slideInToast{from{opacity:0;transform:translateX(100%)}to{opacity:1;transform:translateX(0)}}";
    document.head.appendChild(styleEl);
  }

  // Hapus toast setelah durasi habis
  // setTimeout(fungsi, milidetik) → jalankan fungsi setelah delay
  setTimeout(function () {
    // Fade out dulu (transisi CSS)
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";

    // Hapus dari DOM setelah animasi fade out selesai
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, durasi);
}
