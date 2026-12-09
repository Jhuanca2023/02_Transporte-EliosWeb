/* =========================================================================
   scroll.js — scroll suave (Lenis) sincronizado con GSAP ScrollTrigger,
   indicador de progreso y anclas internas.
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  function headerOffset() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
    return -(parseInt(v, 10) || 76) - 16;
  }

  E.scrollTo = function (target, immediate) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (E.lenis) E.lenis.scrollTo(el, { offset: headerOffset(), immediate: !!immediate, duration: 1.3 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + headerOffset(), behavior: immediate ? 'auto' : 'smooth' });
  };

  E.initScroll = function (reduced) {
    /* ---- Lenis ---- */
    var isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!reduced && !isTouch && typeof window.Lenis === 'function') {
      var lenis = new window.Lenis({
        duration: 1.15,
        easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
        smoothWheel: true
      });
      E.lenis = lenis;
      if (window.gsap && window.ScrollTrigger) {
        lenis.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
      }
    }

    /* ---- Botón "volver arriba" con progreso circular ----
       El anillo es un <circle> SVG: stroke-dasharray = circunferencia y
       stroke-dashoffset = circunferencia × (1 − progreso). Se actualiza
       como máximo una vez por frame (requestAnimationFrame). */
    /* ---- Mensaje de WhatsApp: aparece una vez por sesión tras unos segundos ---- */
    var waBubble = document.querySelector('[data-wa-bubble]');
    if (waBubble) {
      var KEY = 'elio-wa-closed';
      var closed = false;
      try { closed = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
      if (!closed) setTimeout(function () { waBubble.hidden = false; }, 3500);
      var waClose = document.querySelector('[data-wa-close]');
      if (waClose) waClose.addEventListener('click', function () {
        waBubble.hidden = true;
        try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      });
    }

    var toTop = document.querySelector('[data-to-top]');
    if (toTop) {
      var ring = toTop.querySelector('[data-to-top-bar]');
      var pct = toTop.querySelector('[data-to-top-pct]');
      var C = 2 * Math.PI * ring.r.baseVal.value;
      ring.style.strokeDasharray = C.toFixed(2);
      ring.style.strokeDashoffset = C.toFixed(2);
      var SHOW_AFTER = 320;
      var ticking = false;
      var lastP = -1;
      var visible = false;
      var update = function () {
        ticking = false;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var y = window.scrollY || document.documentElement.scrollTop;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        if (Math.abs(p - lastP) > 0.0005) {
          ring.style.strokeDashoffset = (C * (1 - p)).toFixed(2);
          if (pct) pct.textContent = Math.round(p * 100) + '%';
          lastP = p;
        }
        var show = y > SHOW_AFTER;
        if (show !== visible) {
          visible = show;
          toTop.classList.toggle('is-visible', show);
          toTop.tabIndex = show ? 0 : -1;
        }
      };
      var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener('scroll', request, { passive: true });
      window.addEventListener('resize', request);
      toTop.tabIndex = -1;
      update();

      toTop.addEventListener('click', function () {
        if (E.lenis) E.lenis.scrollTo(0, { duration: 1.4 });
        else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        var skip = document.querySelector('.skip-link');
        if (skip) setTimeout(function () { skip.focus({ preventScroll: true }); }, reduced ? 0 : 900);
      });
    }

    /* ---- Anclas internas ---- */
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]');
      if (!a) return;
      var url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
      var target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      E.scrollTo(target);
      history.pushState(null, '', url.hash);
      if (url.hash === '#main') target.focus({ preventScroll: true });
    });

    /* Al llegar con #ancla desde otra página */
    if (location.hash && document.querySelector(location.hash)) {
      window.addEventListener('load', function () {
        setTimeout(function () { E.scrollTo(location.hash, true); }, 60);
      });
    }
  };
})();
