/* Transportes Elio — íconos de redes sociales según el enlace.
   Basta con pegar el enlace en el panel (Facebook, Instagram, TikTok, YouTube,
   LinkedIn…) y el ícono y el texto accesible se ponen solos. También funciona
   dentro del editor del panel, al cambiar o agregar un enlace. */
(function () {
  'use strict';
  var A = 'xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  var REDES = [
    { k: 'facebook', n: 'Facebook', re: /(^|\.)(facebook\.com|fb\.com|fb\.me)$/,
      svg: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>' },
    { k: 'instagram', n: 'Instagram', re: /(^|\.)(instagram\.com|instagr\.am)$/,
      svg: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>' },
    { k: 'tiktok', n: 'TikTok', re: /(^|\.)tiktok\.com$/,
      svg: '<path d="M15.5 3c.35 2.6 2 4.25 4.5 4.5v3.35a8 8 0 0 1-4.5-1.4V15a6 6 0 1 1-6-6v3.4A2.6 2.6 0 1 0 12.1 15V3z"/>' },
    { k: 'youtube', n: 'YouTube', re: /(^|\.)(youtube\.com|youtu\.be)$/,
      svg: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>' },
    { k: 'linkedin', n: 'LinkedIn', re: /(^|\.)(linkedin\.com|lnkd\.in)$/,
      svg: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>' },
    { k: 'x', n: 'X', re: /(^|\.)(x\.com|twitter\.com)$/,
      svg: '<path d="M4 4l16 16"/><path d="M20 4 4 20"/>' },
    { k: 'whatsapp', n: 'WhatsApp', re: /(^|\.)(wa\.me|whatsapp\.com)$/,
      svg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1"/>' }
  ];
  var WEB = { k: 'web', n: 'Sitio web', svg: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>' };

  function red(href) {
    var host = '';
    try { host = new URL(href, location.href).hostname.replace(/^www\.|^m\./, '').toLowerCase(); } catch (e) { /* enlace inválido */ }
    for (var i = 0; i < REDES.length; i++) if (REDES[i].re.test(host)) return REDES[i];
    return WEB;
  }

  function pintar(a) {
    var href = a.getAttribute('href') || '';
    if (a.getAttribute('data-red-href') === href && a.querySelector('svg.social__icon') && !a.querySelector('[data-lucide]:not(svg.social__icon)')) return;
    var r = red(href);
    a.setAttribute('data-red-href', href);
    a.setAttribute('data-red', r.k);
    a.innerHTML = '<svg ' + A + ' class="social__icon">' + r.svg + '</svg>';
    a.setAttribute('aria-label', r.n + ' de Transportes Elio (se abre en una pestaña nueva)');
    a.setAttribute('title', r.n);
    a.setAttribute('target', '_blank');
    a.setAttribute('rel', 'noopener');
  }

  function todo() {
    var links = document.querySelectorAll('.social a');
    for (var i = 0; i < links.length; i++) pintar(links[i]);
  }

  var cola = false;
  function pronto() {
    if (cola) return;
    cola = true;
    (window.requestAnimationFrame || setTimeout)(function () { cola = false; todo(); });
  }

  function iniciar() {
    todo();
    if (!window.MutationObserver) return;
    new MutationObserver(function (cambios) {
      for (var i = 0; i < cambios.length; i++) {
        var t = cambios[i].target;
        var el = t.nodeType === 1 ? t : t.parentElement;
        if (el && el.closest && (el.closest('.social') || el.querySelector && el.querySelector('.social'))) { pronto(); return; }
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
