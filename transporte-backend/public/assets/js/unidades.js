/* =========================================================================
   unidades.js — venta de unidades (catálogo y ficha)
   · Filtros y páginas sin recargar: pide la misma URL al servidor y cambia
     solo el listado. Sin JavaScript todo funciona con enlaces y formulario GET.
   · Carrusel de fotos de las tarjetas y miniaturas de la ficha.
   · Ventana "Solicitar información": recibe la unidad del botón pulsado.
     La validación y el envío los hace forms.js.
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function icons() {
    if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75, 'aria-hidden': 'true' } });
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  /* ---------- Carrusel de fotos de cada tarjeta (delegado: sirve tras filtrar) ---------- */
  function miniMove(btn, dir) {
    var track = btn.closest('[data-mini]').querySelector('[data-mini-track]');
    var n = track.children.length;
    var i = Math.round(track.scrollLeft / track.clientWidth) + dir;
    track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', function (e) {
    var prev = e.target.closest('[data-mini-prev]');
    var next = e.target.closest('[data-mini-next]');
    if (prev || next) miniMove(prev || next, prev ? -1 : 1);
  });
  document.addEventListener('scroll', function (e) {
    var t = e.target;
    if (!t.matches || !t.matches('[data-mini-track]')) return;
    var i = Math.round(t.scrollLeft / t.clientWidth);
    each(t.closest('[data-mini]').querySelectorAll('.unit-card__dots i'), function (d, k) { d.classList.toggle('is-on', k === i); });
  }, true);

  /* ---------- Ficha: miniaturas y barra fija ---------- */
  each(document.querySelectorAll('[data-unidad-galeria]'), function (g) {
    var viewport = g.querySelector('[data-carousel-viewport]');
    var thumbs = g.querySelectorAll('[data-thumbs] button');
    if (!thumbs.length) return;
    each(thumbs, function (b, i) {
      b.addEventListener('click', function () { viewport.scrollTo({ left: i * viewport.clientWidth, behavior: reduced ? 'auto' : 'smooth' }); });
    });
    var last = 0;
    viewport.addEventListener('scroll', function () {
      var i = Math.round(viewport.scrollLeft / viewport.clientWidth);
      if (i === last || !thumbs[i]) return;
      last = i;
      each(thumbs, function (b, k) { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      var list = thumbs[i].closest('ul');
      list.scrollTo({ left: thumbs[i].parentNode.offsetLeft - list.clientWidth / 2 + 40, behavior: reduced ? 'auto' : 'smooth' });
    }, { passive: true });
  });

  /* ---------- Ficha: zoom al pasar el cursor (sigue al puntero; con mouse, no en táctil) ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    each(document.querySelectorAll('[data-unidad-galeria] .carousel__slide a'), function (a) {
      var img = a.querySelector('img');
      if (!img) return;
      a.addEventListener('mouseenter', function () { a.classList.add('is-zoom'); });
      a.addEventListener('mouseleave', function () { a.classList.remove('is-zoom'); });
      a.addEventListener('mousemove', function (e) {
        var r = a.getBoundingClientRect();
        img.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        img.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
      });
    });
  }

  var bar = document.querySelector('[data-unidad-barra]');
  var mainBtn = document.querySelector('.unit-panel [data-consultar]');
  if (bar && mainBtn && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var on = !en[0].isIntersecting && en[0].boundingClientRect.top < 0;
      bar.classList.toggle('is-on', on);
      document.body.classList.toggle('has-unit-bar', on);
      bar.setAttribute('aria-hidden', String(!on));
      bar.querySelector('button').tabIndex = on ? 0 : -1;
    }).observe(mainBtn);
  }

  /* ---------- Ventana "Solicitar información" ---------- */
  var dlg = document.querySelector('[data-unidad-modal]');
  function openFor(btn) {
    var d = btn.dataset;
    var form = dlg.querySelector('form');
    var success = dlg.querySelector('[data-form-success]');
    if (!success.hidden) dlg.querySelector('[data-form-reset]').click();
    form.querySelector('[data-form-status]').textContent = '';
    form.elements.unidad.value = d.consultar;
    form.elements.unidad_titulo.value = d.codigo + ' · ' + d.titulo;
    dlg.querySelector('[data-u-codigo]').textContent = d.codigo;
    dlg.querySelector('[data-u-titulo]').textContent = d.titulo;
    dlg.querySelector('[data-u-detalle]').textContent = d.detalle || '';
    var img = dlg.querySelector('[data-u-foto]');
    img.hidden = !d.foto;
    if (d.foto) img.src = d.foto;
    dlg.showModal();
    dlg.scrollTop = 0;
    document.body.classList.add('is-locked');
    if (E.lenis) E.lenis.stop();
    /* En táctil no se abre el teclado de golpe: primero se ve qué unidad se consulta */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) form.elements.nombre.focus();
    else dlg.querySelector('[data-unidad-cerrar]').focus();
  }
  if (dlg && typeof dlg.showModal === 'function') {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consultar]');
      if (btn) { openFor(btn); return; }
      if (e.target === dlg || e.target.closest('[data-unidad-cerrar]')) dlg.close();
    });
    dlg.addEventListener('close', function () {
      document.body.classList.remove('is-locked');
      if (E.lenis) E.lenis.start();
    });
    if (location.hash === '#solicitar' && mainBtn) openFor(mainBtn);
  }

  /* ---------- Catálogo: filtros y páginas sin recargar ---------- */
  var form = document.querySelector('[data-unidades-filtro]');
  if (!form || !window.fetch || !window.DOMParser || !history.pushState) return;
  var ctrl = null;

  function listEl() { return document.querySelector('[data-unidades-lista]'); }
  function marcar(params) {
    ['q', 'categoria', 'estado', 'condicion'].forEach(function (k) { if (document.activeElement !== form.elements[k] || k !== 'q') form.elements[k].value = params.get(k) || ''; });
    form.elements.orden.value = params.get('orden') || 'recientes';
    each(document.querySelectorAll('[data-cat]'), function (a) {
      if (a.dataset.cat === params.get('categoria')) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function load(url, opts) {
    opts = opts || {};
    var u = new URL(url, location.href);
    if (ctrl) ctrl.abort();
    ctrl = new AbortController();
    var actual = listEl();
    actual.setAttribute('aria-busy', 'true');
    marcar(u.searchParams);
    fetch(u.pathname + u.search, { signal: ctrl.signal, headers: { Accept: 'text/html' } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (html) {
        var nueva = new DOMParser().parseFromString(html, 'text/html').querySelector('[data-unidades-lista]');
        if (!nueva) throw new Error('sin listado');
        if (opts.push !== false) history.pushState({ unidades: 1 }, '', u.pathname + u.search);
        nueva = document.importNode(nueva, true);
        nueva.classList.add('is-new');
        listEl().replaceWith(nueva);
        icons();
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
        if (opts.scroll) (E.scrollTo ? E.scrollTo(document.getElementById('catalogo')) : document.getElementById('catalogo').scrollIntoView());
      })
      .catch(function (err) { if (err.name !== 'AbortError') location.href = u.href; });
  }
  function urlDelForm() {
    var p = new URLSearchParams();
    ['q', 'categoria', 'estado', 'condicion', 'orden'].forEach(function (k) {
      var v = form.elements[k].value.trim();
      if (v && !(k === 'orden' && v === 'recientes')) p.set(k, v);
    });
    return form.getAttribute('action').split('#')[0] + (p.toString() ? '?' + p : '');
  }

  var timer;
  form.addEventListener('input', function (e) {
    if (e.target.name !== 'q') return;
    clearTimeout(timer);
    timer = setTimeout(function () { load(urlDelForm()); }, 350);
  });
  form.addEventListener('change', function (e) { if (e.target.tagName === 'SELECT') { clearTimeout(timer); load(urlDelForm()); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); load(urlDelForm()); });

  /* En captura: se adelanta a la transición entre páginas y a las anclas internas */
  document.addEventListener('click', function (e) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('[data-unidades-link], [data-cat]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    if (a.dataset.cat) {
      form.elements.categoria.value = a.dataset.cat;
      load(urlDelForm(), { scroll: true });
    } else {
      load(a.href, { scroll: true });
    }
  }, true);
  window.addEventListener('popstate', function () { load(location.href, { push: false }); });
})();
