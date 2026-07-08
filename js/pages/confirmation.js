// ============================================================
// js/pages/confirmation.js
// Logic untuk halaman confirmation.html — E-Ticket
//
// PERUBAHAN (v2 — Backend):
//   - Baca bookingId dari localStorage (disimpan oleh booking.js v2)
//   - Fetch data booking dari API: GET /api/bookings/:id
//   - Fallback ke localStorage jika API gagal
//
// FILE INI BUTUH:
//   <script src="js/api.js"></script>
//   <script src="js/utils.js"></script>
//   <script src="js/components/navbar.js"></script>
//   <script src="js/pages/confirmation.js"></script>
// ============================================================

document.addEventListener("DOMContentLoaded", async function () {

  // ── NAVBAR ────────────────────────────────────────────────
  initNavbar();
  setActiveNavLink();

  // ── BACA BOOKING ID DARI LOCALSTORAGE ─────────────────────
  var bookingId = localStorage.getItem("neo_booking_id");

  if (!bookingId) {
    // Coba fallback dari format lama (booking.js v1)
    var legacyJSON = localStorage.getItem("neo_booking");
    if (legacyJSON) {
      try {
        var legacy = JSON.parse(legacyJSON);
        isiTicket(legacy);
        return;
      } catch (e) { /* ignore */ }
    }

    // Benar-benar tidak ada data
    tampilkanTidakAdaBooking();
    return;
  }

  // ── FETCH DATA BOOKING DARI API ───────────────────────────
  var booking;
  try {
    booking = await API.getBooking(bookingId);
  } catch (err) {
    console.warn("confirmation.js: Gagal fetch dari API:", err.message);

    // Fallback: coba dari localStorage
    var fallbackJSON = localStorage.getItem("neo_booking");
    if (fallbackJSON) {
      try {
        booking = JSON.parse(fallbackJSON);
        console.log("confirmation.js: Menggunakan data dari localStorage sebagai fallback.");
      } catch (e) {
        tampilkanTidakAdaBooking();
        return;
      }
    } else {
      tampilkanTidakAdaBooking();
      return;
    }
  }

  // ── ISI DATA KE E-TICKET ──────────────────────────────────
  isiTicket(booking);

});


// ============================================================
// FUNGSI: isiTicket(booking)
// Isi semua elemen di ticket card dengan data booking
// ============================================================
function isiTicket(booking) {

  function isi(id, nilai) {
    var el = document.getElementById(id);
    if (el) el.textContent = nilai;
  }

  // Booking ID
  isi("ticket-booking-id", booking.bookingId || "—");

  // Nama film
  isi("ticket-movie-title", booking.filmTitle || "—");

  // Tanggal
  isi("ticket-date", booking.date || "—");

  // Jam
  isi("ticket-time", booking.time || "—");

  // Kursi — bisa berupa array atau string
  var seatsDisplay = Array.isArray(booking.seats)
    ? booking.seats.join(", ")
    : (booking.seats || "—");
  isi("ticket-seats", seatsDisplay);

  // Jumlah tiket
  var count = booking.seatCount || (Array.isArray(booking.seats) ? booking.seats.length : null);
  isi("ticket-count", count ? count + " tiket" : "—");

  // Total harga
  isi("ticket-total", booking.total ? formatHarga(booking.total) : "—");

  // Update judul halaman
  document.title = "Tiket " + (booking.filmTitle || "") + " | Neo Cinema";
}


// ============================================================
// FUNGSI: tampilkanTidakAdaBooking()
// Tampilkan pesan saat tidak ada data booking
// ============================================================
function tampilkanTidakAdaBooking() {
  var container = document.querySelector(".confirmation-container");
  if (!container) return;

  container.innerHTML =
    '<div style="text-align:center;padding:80px 20px;">' +
      '<p style="font-size:3rem;margin-bottom:20px;">🎟️</p>' +
      '<h2 style="color:var(--text-primary);font-family:var(--font-display);margin-bottom:12px;font-size:1.4rem;">Tidak Ada Pemesanan</h2>' +
      '<p style="color:var(--text-secondary);margin-bottom:32px;">Kamu belum memesan tiket apa pun.<br>Silakan pilih film dan pesan tiket terlebih dahulu.</p>' +
      '<a href="movies.html" class="btn btn-primary">Lihat Film →</a>' +
    '</div>';
}
