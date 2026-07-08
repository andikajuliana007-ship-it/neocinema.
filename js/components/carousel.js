// ============================================================
// js/components/carousel.js
// Slider/carousel untuk film featured di hero section
//
// CARA PAKAI:
//   var c = initCarousel("id-container", arrayFilm)
//   c.next()  ← slide berikutnya
//   c.prev()  ← slide sebelumnya
//   c.goTo(2) ← langsung ke slide index 2
//
// STRUKTUR HTML YANG DIBUTUHKAN:
//   <div class="carousel" id="hero-carousel">
//     <div class="carousel-track"></div>
//     <button class="carousel-nav-btn carousel-prev">‹</button>
//     <button class="carousel-nav-btn carousel-next">›</button>
//     <div class="carousel-dots"></div>
//   </div>
// ============================================================

function initCarousel(containerId, filmArray) {
  var container = document.getElementById(containerId);
  if (!container) return null;

  var track    = container.querySelector(".carousel-track");
  var btnPrev  = container.querySelector(".carousel-prev");
  var btnNext  = container.querySelector(".carousel-next");
  var dotsWrap = container.querySelector(".carousel-dots");

  // STATE: index slide yang sedang aktif
  var indexAktif = 0;
  var total = filmArray.length;
  var intervalId = null;

  // ----------------------------------------------------------
  // RENDER SLIDE
  // Buat satu slide per film
  // ----------------------------------------------------------
  function renderSlide(film) {
    return (
      '<div class="carousel-slide">' +
        '<img src="' + film.banner + '" alt="' + film.title + '" ' +
             'onerror="this.src=\'' + film.poster + '\'">' +
        '<div class="carousel-content">' +
          '<span class="label-tag">NOW PLAYING</span>' +
          '<h2>' + film.title + '</h2>' +
          '<p>' + film.synopsis.substring(0, 140) + '...</p>' +
          '<a href="movie-detail.html?id=' + film.id + '" class="btn btn-primary neon-shadow">' +
            'Lihat Detail →' +
          '</a>' +
        '</div>' +
      '</div>'
    );
  }

  // ----------------------------------------------------------
  // RENDER DOTS INDIKATOR
  // ----------------------------------------------------------
  function renderDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = "";
    for (var i = 0; i < total; i++) {
      var dot = document.createElement("button");
      dot.className = "carousel-dot" + (i === indexAktif ? " active" : "");
      dot.setAttribute("data-index", i);
      dot.setAttribute("aria-label", "Slide " + (i + 1));
      dot.style.cssText =
        "width:10px;height:10px;border-radius:50%;border:none;cursor:pointer;margin:0 4px;" +
        "background:" + (i === indexAktif ? "var(--neon-primary)" : "rgba(255,255,255,.25)") + ";transition:.3s;" +
        "box-shadow:" + (i === indexAktif ? "0 0 8px var(--neon-primary)" : "none") + ";";

      (function (idx) {
        dot.addEventListener("click", function () {
          goTo(idx);
        });
      })(i);

      dotsWrap.appendChild(dot);
    }
  }

  // ----------------------------------------------------------
  // INISIALISASI: isi track dengan semua slide
  // ----------------------------------------------------------
  if (track) {
    track.innerHTML = filmArray.map(renderSlide).join("");
  }
  renderDots();

  // ----------------------------------------------------------
  // FUNGSI NAVIGASI
  // ----------------------------------------------------------
  function goTo(index) {
    indexAktif = (index + total) % total;

    if (track) {
      track.style.transform = "translateX(-" + indexAktif * 100 + "%)";
    }

    if (dotsWrap) {
      var dots = dotsWrap.querySelectorAll(".carousel-dot");
      dots.forEach(function (d, i) {
        d.classList.toggle("active", i === indexAktif);
        d.style.background = i === indexAktif
          ? "var(--neon-primary)"
          : "rgba(255,255,255,.25)";
        d.style.boxShadow = i === indexAktif
          ? "0 0 8px var(--neon-primary)"
          : "none";
      });
    }
  }

  function next() { goTo(indexAktif + 1); }
  function prev() { goTo(indexAktif - 1); }

  // ----------------------------------------------------------
  // TOMBOL NAVIGASI
  // ----------------------------------------------------------
  if (btnNext) btnNext.addEventListener("click", next);
  if (btnPrev) btnPrev.addEventListener("click", prev);

  // ----------------------------------------------------------
  // AUTO PLAY setiap 5 detik
  // ----------------------------------------------------------
  function startAutoPlay() {
    intervalId = setInterval(next, 5000);
  }

  function stopAutoPlay() {
    clearInterval(intervalId);
  }

  container.addEventListener("mouseenter", stopAutoPlay);
  container.addEventListener("mouseleave", startAutoPlay);

  startAutoPlay();

  // ----------------------------------------------------------
  // SWIPE SUPPORT (mobile)
  // ----------------------------------------------------------
  var touchStartX = 0;

  container.addEventListener("touchstart", function (e) {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  container.addEventListener("touchend", function (e) {
    var touchEndX = e.changedTouches[0].clientX;
    var diff = touchStartX - touchEndX;

    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
  }, { passive: true });

  return { next: next, prev: prev, goTo: goTo };
}
