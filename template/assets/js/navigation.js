/* =========================================================================
   navigation.js — header inteligente, menú móvil accesible y
   transiciones entre páginas (fallback cuando no hay View Transitions API).
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  E.initNavigation = function () {
    var header = document.querySelector('[data-header]');
    var toggle = document.querySelector('.menu-toggle');
    var menu = document.getElementById('mobile-menu');
    if (!header) return;

    /* ---- Header: estado sólido y ocultar al bajar / mostrar al subir ---- */
    var lastY = window.scrollY;
    var ticking = false;
    function update() {
      var y = window.scrollY;
      var menuOpen = menu && menu.classList.contains('is-open');
      header.classList.toggle('is-scrolled', y > 40);
      if (!menuOpen && y > lastY + 6 && y > 320) header.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 320) header.classList.remove('is-hidden');
      lastY = y;
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });

    /* ---- Menú móvil ---- */
    if (!toggle || !menu) return;
    menu.inert = true;

    function focusables() {
      return [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll('a[href], button:not([disabled])')));
    }
    function open() {
      menu.inert = false;
      menu.classList.add('is-open');
      header.classList.add('is-scrolled');
      header.classList.remove('is-hidden');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Cerrar menú');
      document.body.classList.add('is-locked');
      if (E.lenis) E.lenis.stop();
      setTimeout(function () { var a = menu.querySelector('a'); if (a) a.focus({ preventScroll: true }); }, 320);
    }
    function close(returnFocus) {
      menu.classList.remove('is-open');
      menu.inert = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú');
      document.body.classList.remove('is-locked');
      if (E.lenis) E.lenis.start();
      update();
      if (returnFocus) toggle.focus({ preventScroll: true });
    }
    E.closeMenu = close;

    toggle.addEventListener('click', function () {
      toggle.getAttribute('aria-expanded') === 'true' ? close(true) : open();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) close(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { close(true); return; }
      if (e.key === 'Tab') {
        var f = focusables();
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function (mq) {
      if (mq.matches && menu.classList.contains('is-open')) close(false);
    });
  };

  /* ---- Transiciones entre páginas ----
     Navegadores con View Transitions entre documentos (Chrome/Edge 126+, Safari 18.2+)
     usan la regla CSS @view-transition. El resto recibe una cortina animada. */
  E.initPageTransitions = function (reduced) {
    var root = document.documentElement;
    var native = 'onpageswap' in window || 'onpagereveal' in window;
    window.addEventListener('pageshow', function () { root.classList.remove('is-leaving'); });
    if (native || reduced) return;

    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === '_blank' || a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.hash) return; // ancla en la misma página
      e.preventDefault();
      root.classList.add('is-leaving');
      setTimeout(function () { location.href = url.href; }, 460);
    });
  };
})();
