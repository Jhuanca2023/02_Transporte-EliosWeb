/* =========================================================================
   counters.js — contadores animados al entrar en pantalla.
   El valor final está escrito en el HTML (accesible sin JS); el contador
   solo anima la cifra cuando el usuario no prefiere movimiento reducido.
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  function format(n, el) {
    var v = Math.round(n);
    return el.dataset.format === 'thousands' ? v.toLocaleString('en-US') : String(v);
  }

  function run(el) {
    var target = parseFloat(el.dataset.count);
    var duration = Math.min(2200, 900 + target * 0.2);
    var start = performance.now();
    function tick(now) {
      var t = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(2, -10 * t); // expo out
      el.textContent = format(target * (t === 1 ? 1 : eased), el);
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  E.initCounters = function (reduced) {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length || reduced || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(els, function (el) {
      el.textContent = format(0, el);
      io.observe(el);
    });
  };
})();
