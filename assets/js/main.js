
      (function () {
        "use strict";

        /* ---------- Encabezado al hacer scroll ---------- */
        var header = document.getElementById("siteHeader");
        function onScroll() { header.classList.toggle("scrolled", window.scrollY > 24); }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        /* ---------- Menú móvil ---------- */
        var menuBtn = document.getElementById("menuBtn");
        var mobileNav = document.getElementById("mobileNav");
        menuBtn.addEventListener("click", function () {
          var open = mobileNav.classList.toggle("open");
          menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
          menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        });
        mobileNav.addEventListener("click", function (e) {
          if (e.target.closest("a")) {
            mobileNav.classList.remove("open");
            menuBtn.setAttribute("aria-expanded", "false");
          }
        });

        /* ---------- Animaciones suaves al hacer scroll ---------- */
        var revealEls = document.querySelectorAll(".reveal");
        var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if ("IntersectionObserver" in window && !reduced) {
          document.documentElement.classList.add("anim");
          var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
              if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
            });
          }, { threshold: 0.05, rootMargin: "0px 0px -6% 0px" });
          revealEls.forEach(function (el) {
            var r = el.getBoundingClientRect();
            if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
            else io.observe(el);
          });
          /* Red de seguridad: nada queda oculto si el observador no dispara. */
          setTimeout(function () {
            revealEls.forEach(function (el) { el.classList.add("in"); });
          }, 2500);
        }

        /* ---------- Galería: filtros ---------- */
        var items = Array.prototype.slice.call(document.querySelectorAll(".g-item"));
        var filterBtns = document.querySelectorAll(".filter-btn");
        filterBtns.forEach(function (btn) {
          btn.addEventListener("click", function () {
            filterBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
            btn.setAttribute("aria-pressed", "true");
            var f = btn.getAttribute("data-filter");
            items.forEach(function (it) {
              it.classList.toggle("hide", f !== "all" && it.getAttribute("data-cat") !== f);
            });
          });
        });

        /* ---------- Galería: lightbox ---------- */
        var lightbox = document.getElementById("lightbox");
        var lbImg = document.getElementById("lbImg");
        var lbCap = document.getElementById("lbCap");
        var current = [];
        var idx = 0;

        function visibleItems() {
          return items.filter(function (it) { return !it.classList.contains("hide"); });
        }
        function show(i) {
          idx = (i + current.length) % current.length;
          var img = current[idx].querySelector("img");
          var cap = current[idx].querySelector("figcaption");
          lbImg.src = img.getAttribute("src");
          lbImg.alt = img.getAttribute("alt") || "";
          lbCap.textContent = (cap ? cap.textContent : "") + "  ·  " + (idx + 1) + " / " + current.length;
        }
        function openLb(item) {
          current = visibleItems();
          var i = current.indexOf(item);
          if (i < 0) i = 0;
          lightbox.classList.add("open");
          document.body.style.overflow = "hidden";
          show(i);
          document.getElementById("lbClose").focus();
        }
        function closeLb() {
          lightbox.classList.remove("open");
          document.body.style.overflow = "";
          lbImg.removeAttribute("src");
        }
        items.forEach(function (it) {
          it.setAttribute("tabindex", "0");
          it.setAttribute("role", "button");
          it.setAttribute("aria-label", "Ampliar foto: " + (it.querySelector("figcaption") || {}).textContent);
          it.addEventListener("click", function () { openLb(it); });
          it.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(it); }
          });
        });
        document.getElementById("lbClose").addEventListener("click", closeLb);
        document.getElementById("lbPrev").addEventListener("click", function () { show(idx - 1); });
        document.getElementById("lbNext").addEventListener("click", function () { show(idx + 1); });
        lightbox.addEventListener("click", function (e) { if (e.target === lightbox || e.target.classList.contains("lb-stage")) closeLb(); });
        document.addEventListener("keydown", function (e) {
          if (!lightbox.classList.contains("open")) return;
          if (e.key === "Escape") closeLb();
          if (e.key === "ArrowLeft") show(idx - 1);
          if (e.key === "ArrowRight") show(idx + 1);
        });
        /* Deslizar en el visor (móvil) */
        var touchX = null;
        lightbox.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
        lightbox.addEventListener("touchend", function (e) {
          if (touchX === null) return;
          var dx = e.changedTouches[0].clientX - touchX;
          if (Math.abs(dx) > 48) show(idx + (dx < 0 ? 1 : -1));
          touchX = null;
        }, { passive: true });

        /* ---------- Botón de WhatsApp (número por conectar) ---------- */
        var toast = document.getElementById("toast");
        var toastTimer = null;
        function showToast(msg) {
          toast.textContent = msg;
          toast.classList.add("show");
          clearTimeout(toastTimer);
          toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4200);
        }
        document.querySelectorAll("[data-wa]").forEach(function (el) {
          el.addEventListener("click", function (e) {
            var href = el.getAttribute("href");
            if (!href || href === "#") {
              e.preventDefault();
              showToast("El número oficial de reservas por WhatsApp se conecta al lanzar el sitio. Gracias por tu paciencia.");
            }
          });
        });
      })();
    