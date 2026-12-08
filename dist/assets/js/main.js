/* =========================================================================
   main.js — punto de entrada. Inicializa cada módulo en orden.
   Módulos (scripts clásicos con defer, funcionan también desde file://):
   navigation.js · scroll.js · animations.js · carousel.js · counters.js · contact.js
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function safe(fn, name) {
    try { if (typeof fn === 'function') fn(reduced); }
    catch (err) {
      document.documentElement.classList.remove('js-anim');
      if (window.console) console.warn('[Elio] Error en ' + name + ':', err);
    }
  }

  if (window.lucide && window.lucide.createIcons) {
    window.lucide.createIcons({ attrs: { 'stroke-width': 1.75, 'aria-hidden': 'true' } });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = new Date().getFullYear();
  });

  safe(E.initNavigation, 'navigation');
  safe(E.initPageTransitions, 'page transitions');
  safe(E.initScroll, 'scroll');
  safe(E.initAnimations, 'animations');
  safe(E.initHeroSlider, 'hero slider');
  safe(E.initCarousels, 'carousel');
  safe(E.initVideo, 'video');
  safe(E.initCounters, 'counters');
  safe(E.initContact, 'contact');

  /* Red de seguridad: si algo impide las animaciones, mostrar el contenido */
  if (!window.gsap) document.documentElement.classList.remove('js-anim');
})();
