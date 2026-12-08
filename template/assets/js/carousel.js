/* =========================================================================
   carousel.js — carrusel ligero sin dependencias.
   Base: scroll nativo con scroll-snap (táctil fluido) + botones, arrastre
   con ratón, teclado (← →), barra de progreso y contador accesible.
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function Carousel(root) {
    var viewport = root.querySelector('[data-carousel-viewport]');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.carousel__slide'));
    var prev = root.querySelector('[data-carousel-prev]');
    var next = root.querySelector('[data-carousel-next]');
    var progress = root.querySelector('[data-carousel-progress]');
    var count = root.querySelector('[data-carousel-count]');
    if (!viewport || !slides.length) return;

    function step() {
      if (slides.length < 2) return viewport.clientWidth;
      return slides[1].offsetLeft - slides[0].offsetLeft;
    }
    function index() { return Math.min(slides.length - 1, Math.round(viewport.scrollLeft / step())); }
    function go(dir) {
      viewport.scrollBy({ left: dir * step(), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function update() {
      var max = viewport.scrollWidth - viewport.clientWidth;
      var p = max > 0 ? viewport.scrollLeft / max : 1;
      var visible = viewport.clientWidth / viewport.scrollWidth;
      if (progress) progress.style.transform = 'scaleX(' + (visible + (1 - visible) * p) + ')';
      var i = p > 0.995 ? slides.length - 1 : index();
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(slides.length);
      if (prev) prev.disabled = viewport.scrollLeft <= 2;
      if (next) next.disabled = viewport.scrollLeft >= max - 2;
      slides.forEach(function (s, k) { s.setAttribute('aria-label', (k + 1) + ' de ' + slides.length); s.classList.toggle('is-active', k === i); });
    }

    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    viewport.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    viewport.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });

    /* Arrastre con ratón (el táctil usa el scroll nativo) */
    var startX = 0, startScroll = 0, dragging = false, moved = false, lastX = 0, lastT = 0, velocity = 0;
    viewport.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true; moved = false;
      startX = lastX = e.clientX; lastT = performance.now(); startScroll = viewport.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 5) { moved = true; viewport.classList.add('is-dragging'); }
      if (moved) {
        var now = performance.now();
        velocity = (e.clientX - lastX) / Math.max(1, now - lastT);
        lastX = e.clientX; lastT = now;
        viewport.scrollLeft = startScroll - dx;
      }
    });
    window.addEventListener('pointerup', function () {
      if (!dragging) return;
      dragging = false;
      if (!moved) return;
      viewport.classList.remove('is-dragging');
      /* Un gesto rápido basta para avanzar (momentum, no solo distancia) */
      if (Math.abs(velocity) > 0.5) go(velocity < 0 ? 1 : -1);
    });
    viewport.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    viewport.addEventListener('dragstart', function (e) { e.preventDefault(); });

    update();
  }

  /* ---------- Lightbox para galerías [data-lightbox] ----------
     <dialog> nativo: foco atrapado y Escape gratis. Navegación con
     botones, flechas del teclado y deslizamiento táctil. */
  function Lightbox() {
    var groups = document.querySelectorAll('[data-lightbox]');
    if (!groups.length) return;
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Visor de imágenes');
    dlg.innerHTML =
      '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__cap"><span class="lightbox__count mono"></span><span class="lightbox__text"></span></figcaption></figure>' +
      '<button class="lightbox__btn lightbox__close" type="button" aria-label="Cerrar visor"><i data-lucide="x" aria-hidden="true"></i></button>' +
      '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Imagen anterior"><i data-lucide="arrow-left" aria-hidden="true"></i></button>' +
      '<button class="lightbox__btn lightbox__next" type="button" aria-label="Imagen siguiente"><i data-lucide="arrow-right" aria-hidden="true"></i></button>';
    document.body.appendChild(dlg);
    if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75, 'aria-hidden': 'true' } });

    var img = dlg.querySelector('.lightbox__img');
    var text = dlg.querySelector('.lightbox__text');
    var counter = dlg.querySelector('.lightbox__count');
    var items = [], current = 0;

    function show(i, dir) {
      current = (i + items.length) % items.length;
      var it = items[current];
      var inner = it.querySelector('img');
      dlg.classList.remove('is-shown');
      dlg.style.setProperty('--dir', dir || 0);
      var src = it.getAttribute('href');
      var done = function () { requestAnimationFrame(function () { dlg.classList.add('is-shown'); }); };
      img.onload = done;
      img.src = src;
      img.alt = inner ? inner.alt : '';
      if (img.complete) done();
      text.textContent = it.dataset.caption || img.alt;
      counter.textContent = (current < 9 ? '0' : '') + (current + 1) + ' / ' + (items.length < 10 ? '0' : '') + items.length;
    }
    function open(group, i) {
      items = Array.prototype.slice.call(group.querySelectorAll('[data-lightbox-item]'));
      dlg.classList.toggle('is-single', items.length < 2);
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      document.body.classList.add('is-locked');
      if (E.lenis) E.lenis.stop();
      show(i, 0);
    }
    function close() {
      if (dlg.open && typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
    }
    dlg.addEventListener('close', function () {
      dlg.classList.remove('is-shown');
      document.body.classList.remove('is-locked');
      if (E.lenis) E.lenis.start();
      if (items[current]) items[current].focus({ preventScroll: true });
    });

    Array.prototype.forEach.call(groups, function (group) {
      Array.prototype.forEach.call(group.querySelectorAll('[data-lightbox-item]'), function (a, i) {
        a.addEventListener('click', function (e) { e.preventDefault(); open(group, i); });
      });
    });
    dlg.querySelector('.lightbox__close').addEventListener('click', close);
    dlg.querySelector('.lightbox__prev').addEventListener('click', function () { show(current - 1, -1); });
    dlg.querySelector('.lightbox__next').addEventListener('click', function () { show(current + 1, 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') show(current + 1, 1);
      if (e.key === 'ArrowLeft') show(current - 1, -1);
    });
    var sx = 0;
    dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
  }

  E.initCarousels = function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-carousel]'), Carousel);
    Lightbox();
  };
})();
