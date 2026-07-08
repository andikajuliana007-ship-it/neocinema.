// ============================================================
// server/server.js
// Entry point — Express server untuk Neo Cinema
//
// Cara jalankan:
//   node server/server.js
//   atau: npm start
//
// Setelah berjalan, buka browser ke: http://localhost:3000
// ============================================================

const express = require("express");
const cors    = require("cors");
const path    = require("path");

// ── Import route handlers ───────────────────────────────────
const moviesRouter   = require("./routes/movies");
const bookingsRouter = require("./routes/bookings");

// ── Buat aplikasi Express ───────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ──────────────────────────────────────────────

// CORS — izinkan request dari browser (semua origin)
app.use(cors());

// Body parser — agar req.body bisa dibaca sebagai JSON
app.use(express.json());

// Static file serving — serve seluruh folder root project
// sebagai file statis (HTML, CSS, JS, font, asset)
//
// __dirname = folder server/
// ".."      = naik satu level ke folder neocinema/
app.use(express.static(path.join(__dirname, "..")));


// ── API ROUTES ──────────────────────────────────────────────
app.use("/api/movies",   moviesRouter);
app.use("/api/bookings", bookingsRouter);


// ── FALLBACK: Halaman tidak ditemukan ──────────────────────
// Kalau request bukan ke /api/* dan file tidak ada
app.use(function (req, res) {
  // Cek apakah ini request ke API
  if (req.path.startsWith("/api/")) {
    return res.status(404).json({
      success: false,
      message: "Endpoint tidak ditemukan: " + req.method + " " + req.path
    });
  }
  // Untuk request non-API → kirim index.html (SPA fallback)
  res.sendFile(path.join(__dirname, "../index.html"));
});


// ── GLOBAL ERROR HANDLER ────────────────────────────────────
app.use(function (err, req, res, next) {
  console.error("❌ Server Error:", err.message);
  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});


// ── START SERVER ────────────────────────────────────────────
app.listen(PORT, function () {
  console.log("╔══════════════════════════════════════════╗");
  console.log("║     🎬  NEO CINEMA SERVER RUNNING        ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log("║  URL    : http://localhost:" + PORT + "           ║");
  console.log("║  API    : http://localhost:" + PORT + "/api       ║");
  console.log("╠══════════════════════════════════════════╣");
  console.log("║  Endpoints tersedia:                     ║");
  console.log("║  GET  /api/movies                        ║");
  console.log("║  GET  /api/movies/:id                    ║");
  console.log("║  GET  /api/movies/:id/seats?time=        ║");
  console.log("║  POST /api/bookings                      ║");
  console.log("║  GET  /api/bookings/:id                  ║");
  console.log("╚══════════════════════════════════════════╝");
});
