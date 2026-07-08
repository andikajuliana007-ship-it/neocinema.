// ============================================================
// server/routes/movies.js
// Route handler untuk semua endpoint yang berkaitan dengan film
//
// Endpoints:
//   GET  /api/movies              → semua film (support ?q= & ?genre=)
//   GET  /api/movies/:id          → detail satu film
//   GET  /api/movies/:id/seats    → kursi terisi (support ?time=)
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


// ============================================================
// GET /api/movies
// Query params opsional:
//   ?q=keyword    → filter berdasarkan judul atau genre
//   ?genre=Sci-Fi → filter berdasarkan genre tertentu
// ============================================================
router.get("/", function (req, res) {
  try {
    const db      = readDB();
    let   movies  = db.movies;

    // Filter: keyword pencarian
    const keyword = (req.query.q || "").toLowerCase().trim();
    if (keyword) {
      movies = movies.filter(function (m) {
        return (
          m.title.toLowerCase().includes(keyword) ||
          m.genre.join(" ").toLowerCase().includes(keyword)
        );
      });
    }

    // Filter: genre
    const genre = (req.query.genre || "all").trim();
    if (genre && genre !== "all") {
      movies = movies.filter(function (m) {
        return m.genre.includes(genre);
      });
    }

    res.json({ success: true, count: movies.length, data: movies });

  } catch (err) {
    console.error("[movies] GET / error:", err.message);
    res.status(500).json({ success: false, message: "Gagal membaca data film." });
  }
});


// ============================================================
// GET /api/movies/:id
// Ambil satu film berdasarkan id
// ============================================================
router.get("/:id", function (req, res) {
  try {
    const db    = readDB();
    const id    = parseInt(req.params.id);
    const movie = db.movies.find(function (m) { return m.id === id; });

    if (!movie) {
      return res.status(404).json({ success: false, message: "Film tidak ditemukan." });
    }

    res.json({ success: true, data: movie });

  } catch (err) {
    console.error("[movies] GET /:id error:", err.message);
    res.status(500).json({ success: false, message: "Gagal membaca data film." });
  }
});


// ============================================================
// GET /api/movies/:id/seats?time=19:45
// Ambil daftar kursi yang sudah terisi untuk sesi tertentu.
//
// Kursi tersimpan di db.seats dengan key: "{movieId}_{time}"
// Contoh: { "1_19:45": ["A1", "B3", "C5"] }
//
// Selain itu kita selalu tambahkan "kursi terisi bawaan"
// sebagai simulasi bioskop yang sudah setengah penuh.
// ============================================================
router.get("/:id/seats", function (req, res) {
  try {
    const db      = readDB();
    const movieId = parseInt(req.params.id);
    const time    = req.query.time || "19:45";
    const key     = movieId + "_" + time;

    // Kursi bawaan (simulasi) — tetap ada di setiap sesi
    const defaultTaken = ["A1","A5","A8","B2","B6","C3","C7","C9","D1","D4","D8","E2","E5","F3","F6","F9"];

    // Kursi dari booking nyata (dari db.seats)
    const bookedSeats = db.seats[key] || [];

    // Gabungkan dan hapus duplikat
    const allTaken = Array.from(new Set([...defaultTaken, ...bookedSeats]));

    res.json({
      success: true,
      movieId: movieId,
      time: time,
      takenSeats: allTaken
    });

  } catch (err) {
    console.error("[movies] GET /:id/seats error:", err.message);
    res.status(500).json({ success: false, message: "Gagal membaca data kursi." });
  }
});


module.exports = router;
