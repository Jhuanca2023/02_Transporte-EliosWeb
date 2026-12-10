/* Transportes Elio — "Ver más" en listas largas.
   Certificaciones: se muestran las 3 primeras; si hay más, aparece el botón
   "Ver más certificaciones". En el editor del panel se muestran todas. */
(function () {
  'use strict';
  var LISTAS = [{ sel: '.cert-grid', item: '.cert', max: 3, mas: 'Ver más certificaciones', menos: 'Ver menos' }];
  var enEditor = !!document.querySelector('script[src*="cms/canvas.js"]');

  function visibles(grid, sel) {
    return Array.prototype.filter.call(grid.querySelectorAll(':scope > ' + sel), function (el) {
      return !el.hidden && !el.hasAttribute('data-cms-hidden');
    });
  }

  function preparar(cfg, grid) {
    var items = visibles(grid, cfg.item);
    var btnWrap = grid.nextElementSibling && grid.nextElementSibling.classList.contains('ver-mas') ? grid.nextElementSibling : null;
    if (enEditor || items.length <= cfg.max) {
      items.forEach(function (el) { el.classList.remove('is-extra'); });
      if (btnWrap) btnWrap.remove();
      return;
    }
    items.forEach(function (el, i) { el.classList.toggle('is-extra', i >= cfg.max); });
    if (!grid.id) grid.id = 'lista-' + Math.random().toString(36).slice(2, 8);
    if (!btnWrap) {
      btnWrap = document.createElement('div');
      btnWrap.className = 'ver-mas';
      btnWrap.innerHTML = '<button type="button" class="ver-mas__btn" aria-expanded="false"></button>';
      grid.parentNode.insertBefore(btnWrap, grid.nextSibling);
      btnWrap.firstChild.addEventListener('click', function () {
        var abierto = grid.classList.toggle('is-abierta');
        this.setAttribute('aria-expanded', String(abierto));
        this.textContent = abierto ? cfg.menos : cfg.mas + ' (' + (visibles(grid, cfg.item).length - cfg.max) + ')';
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        if (!abierto) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
    var b = btnWrap.firstChild;
    b.setAttribute('aria-controls', grid.id);
    b.textContent = grid.classList.contains('is-abierta') ? cfg.menos : cfg.mas + ' (' + (items.length - cfg.max) + ')';
  }

  function iniciar() {
    LISTAS.forEach(function (cfg) {
      Array.prototype.forEach.call(document.querySelectorAll(cfg.sel), function (g) { preparar(cfg, g); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
