// ============================================================
// server/routes/bookings.js
// Route handler untuk semua endpoint booking tiket
//
// Endpoints:
//   POST  /api/bookings       → buat booking baru
//   GET   /api/bookings/:id   → ambil detail booking berdasarkan bookingId
//   GET   /api/bookings       → semua booking (opsional, untuk admin)
// ============================================================

const express = require("express");
const fs      = require("fs");
const path    = require("path");

const router  = express.Router();
const DB_PATH = path.join(__dirname, "../db.json");

// ── HELPER: Baca database ───────────────────────────────────
function readDB() {
  const raw = fs.readFileSync(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

// ── HELPER: Tulis database ──────────────────────────────────
function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// ── HELPER: Generate ID unik ────────────────────────────────
function generateBookingId() {
  return "NC-" + Date.now().toString(36).toUpperCase();
}


// ============================================================
// POST /api/bookings
// Buat booking baru.
//
// Body (JSON) yang diharapkan:
// {
//   "movieId": 1,
//   "filmTitle": "Void Protocol",
//   "time": "19:45",
//   "seats": ["A3", "B5"],    // array kursi yang dipilih
//   "total": 110000
// }
//
// Proses:
// 1. Validasi input
// 2. Cek apakah kursi sudah terisi
// 3. Simpan booking ke db.bookings
// 4. Update db.seats agar kursi tersebut terisi
// 5. Return data booking dengan bookingId
// ============================================================
router.post("/", function (req, res) {
  try {
    const { movieId, filmTitle, time, seats, total } = req.body;

    // ── Validasi input ───────────────────────────────────────
    if (!movieId || !filmTitle || !time || !seats || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Data booking tidak lengkap. Wajib: movieId, filmTitle, time, seats (array)."
      });
    }

    if (typeof total !== "number" || total <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total harga tidak valid."
      });
    }

    const db  = readDB();
    const key = movieId + "_" + time;

    // ── Cek konflik kursi ────────────────────────────────────
    const defaultTaken  = ["A1","A5","A8","B2","B6","C3","C7","C9","D1","D4","D8","E2","E5","F3","F6","F9"];
    const bookedSeats   = db.seats[key] || [];
    const allTakenNow   = new Set([...defaultTaken, ...bookedSeats]);

    const konflik = seats.filter(function (s) { return allTakenNow.has(s); });
    if (konflik.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Kursi " + konflik.join(", ") + " sudah terisi. Silakan pilih kursi lain.",
        conflictSeats: konflik
      });
    }

    // ── Buat data booking ────────────────────────────────────
    const bookingId = generateBookingId();
    const hari      = new Date();
    const tanggal   = hari.toLocaleDateString("id-ID", {
      weekday: "long",
      year:    "numeric",
      month:   "long",
      day:     "numeric"
    });

    const newBooking = {
      bookingId:  bookingId,
      movieId:    parseInt(movieId),
      filmTitle:  filmTitle,
      time:       time,
      seats:      seats,
      seatCount:  seats.length,
      total:      total,
      date:       tanggal,
      createdAt:  new Date().toISOString()
    };

    // ── Simpan ke database ───────────────────────────────────
    db.bookings.push(newBooking);

    // Update kursi terisi
    if (!db.seats[key]) db.seats[key] = [];
    seats.forEach(function (s) { db.seats[key].push(s); });

    writeDB(db);

    // ── Kirim response ───────────────────────────────────────
    res.status(201).json({
      success:  true,
      message:  "Booking berhasil!",
      data:     newBooking
    });

  } catch (err) {
    console.error("[bookings] POST / error:", err.message);
    res.status(500).json({ success: false, message: "Gagal menyimpan booking." });
  }
});


// ============================================================
// GET /api/bookings/:id
// Ambil detail booking berdasarkan bookingId (contoh: NC-ABC123)
// ============================================================
router.get("/:id", function (req, res) {
  try {
    const db        = readDB();
    const bookingId = req.params.id;

    const booking = db.bookings.find(function (b) {
      return b.bookingId === bookingId;
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking dengan ID " + bookingId + " tidak ditemukan."
      });
    }

    res.json({ success: true, data: booking });

  } catch (err) {
    console.error("[bookings] GET /:id error:", err.message);
    res.status(500).json({ success: false, message: "Gagal membaca data booking." });
  }
});


// ============================================================
// GET /api/bookings
// Semua booking — berguna untuk panel admin / debug
// ============================================================
router.get("/", function (req, res) {
  try {
    const db = readDB();
    res.json({
      success: true,
      count:   db.bookings.length,
      data:    db.bookings
    });
  } catch (err) {
    console.error("[bookings] GET / error:", err.message);
    res.status(500).json({ success: false, message: "Gagal membaca data booking." });
  }
});


module.exports = router;
