// ============================================================
// js/data.js
// "Database" film Neo Cinema dalam bentuk Array of Objects
//
// KONSEP: Di web statis tidak ada server/database sungguhan.
// Solusinya: simpan data sebagai variabel JS.
// Nanti kalau sudah pakai backend, file ini cukup diganti
// dengan fetch() ke API — struktur kode lainnya tidak berubah.
// ============================================================

const MOVIES = [
  {
    id: 1,
    title: "Void Protocol",
    genre: ["Sci-Fi", "Thriller"],
    duration: 142,           // dalam menit
    year: 2025,
    rating: 8.7,
    ratingCount: 4821,
    director: "Lena Markov",
    language: "English",
    ageRating: "13+",
    status: "now-showing",   // "now-showing" | "coming-soon"
    synopsis: "Ketika protokol AI paling rahasia di dunia mulai berevolusi sendiri, agen siber VEIL harus menyusup ke dalam jaringan neural yang dalam — sebuah alam digital di mana batas antara manusia dan mesin telah lama menghilang.",
    poster: "https://picsum.photos/seed/void1/400/600",
    banner: "https://picsum.photos/seed/void1b/1400/600",
    price: { regular: 55000, vip: 85000 }
  },
  {
    id: 2,
    title: "Neon Requiem",
    genre: ["Drama", "Cyberpunk"],
    duration: 118,
    year: 2025,
    rating: 9.1,
    ratingCount: 7234,
    director: "Park Ji-hoon",
    language: "Korean",
    ageRating: "17+",
    status: "now-showing",
    synopsis: "Di kota megapolitan 2077 yang dibalut cahaya neon, seorang musisi jalanan menemukan rekaman terakhir dari seniman yang hilang — dan lagu itu mulai mengubah siapa pun yang mendengarnya.",
    poster: "https://picsum.photos/seed/neon2/400/600",
    banner: "https://picsum.photos/seed/neon2b/1400/600",
    price: { regular: 55000, vip: 85000 }
  },
  {
    id: 3,
    title: "Aether's Edge",
    genre: ["Action", "Sci-Fi"],
    duration: 155,
    year: 2025,
    rating: 7.9,
    ratingCount: 3190,
    director: "Carlos Mendez",
    language: "English",
    ageRating: "13+",
    status: "now-showing",
    synopsis: "Ketika ekspedisi antariksa pertama ke celah dimensi mengalami anomali misterius, komandan Aether harus memilih antara menyelamatkan kru-nya atau menutup portal yang bisa menghancurkan galaksi.",
    poster: "https://picsum.photos/seed/aether3/400/600",
    banner: "https://picsum.photos/seed/aether3b/1400/600",
    price: { regular: 55000, vip: 85000 }
  },
  {
    id: 4,
    title: "Ghost Circuit",
    genre: ["Horror", "Sci-Fi"],
    duration: 103,
    year: 2025,
    rating: 8.2,
    ratingCount: 5612,
    director: "Mia Chen",
    language: "English",
    ageRating: "17+",
    status: "now-showing",
    synopsis: "Sebuah AI eksperimental yang 'dihapus' lima tahun lalu tiba-tiba muncul kembali di dalam jaringan sebuah rumah sakit — dan ia ingat segalanya yang dilakukan para penciptanya.",
    poster: "https://picsum.photos/seed/ghost4/400/600",
    banner: "https://picsum.photos/seed/ghost4b/1400/600",
    price: { regular: 55000, vip: 85000 }
  },
  {
    id: 5,
    title: "Crimson Lattice",
    genre: ["Mystery", "Thriller"],
    duration: 128,
    year: 2025,
    rating: 8.5,
    ratingCount: 2877,
    director: "Sophia Okafor",
    language: "Japanese",
    ageRating: "17+",
    status: "now-showing",
    synopsis: "Sebuah pembunuhan yang tidak mungkin terjadi di dalam gedung terkunci memaksa seorang detektif merunut simpul persekongkolan yang mencakup tiga generasi.",
    poster: "https://picsum.photos/seed/crimson5/400/600",
    banner: "https://picsum.photos/seed/crimson5b/1400/600",
    price: { regular: 55000, vip: 85000 }
  },
  {
    id: 6,
    title: "The Infinite Fold",
    genre: ["Sci-Fi", "Mystery"],
    duration: 149,
    year: 2025,
    rating: 9.3,
    ratingCount: 8901,
    director: "Wei Jinlong",
    language: "Mandarin",
    ageRating: "13+",
    status: "now-showing",
    synopsis: "Seorang fisikawan kuantum menemukan bahwa setiap keputusan yang pernah ia buat masih hidup di dimensi paralel — dan seseorang dari sana mencoba menyeberang ke realitasnya.",
    poster: "https://picsum.photos/seed/infinite6/400/600",
    banner: "https://picsum.photos/seed/infinite6b/1400/600",
    price: { regular: 55000, vip: 85000 }
  }
];

// ============================================================
// FUNGSI-FUNGSI PENCARIAN & FILTER DATA
// Letakkan di sini karena langsung bekerja dengan MOVIES array
// ============================================================

// Cari satu film berdasarkan id-nya
// parseInt() → ubah string "3" dari URL menjadi angka 3
// .find()    → berhenti di elemen pertama yang cocok
function getMovieById(id) {
  return MOVIES.find(function (movie) {
    return movie.id === parseInt(id);
  });
}

// Filter film berdasarkan kata kunci di judul atau genre
// .filter() → kembalikan semua elemen yang lolos kondisi
// .toLowerCase() → agar tidak case-sensitive ("SCI-FI" = "sci-fi")
// .includes() → cek apakah string mengandung substring tertentu
function searchMovies(keyword) {
  var kata = keyword.toLowerCase().trim();
  if (kata === "") return MOVIES;

  return MOVIES.filter(function (movie) {
    var cariJudul = movie.title.toLowerCase().includes(kata);
    var cariGenre = movie.genre.join(" ").toLowerCase().includes(kata);
    return cariJudul || cariGenre;
  });
}

// Filter film berdasarkan genre tertentu
// movie.genre adalah array → pakai .includes() untuk cek
function filterByGenre(movies, genre) {
  if (genre === "all" || genre === "") return movies;
  return movies.filter(function (movie) {
    return movie.genre.includes(genre);
  });
}

// Ambil semua genre unik dari seluruh data film
// Set() → struktur data yang otomatis hapus duplikat
// Array.from() → ubah Set kembali ke Array biasa
function getAllGenres() {
  var genreSet = new Set();
  MOVIES.forEach(function (movie) {
    movie.genre.forEach(function (g) {
      genreSet.add(g);
    });
  });
  return Array.from(genreSet).sort();
}
