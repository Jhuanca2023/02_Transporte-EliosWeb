/* =========================================================================
   hero-slider.js — carrusel de imágenes para los banners (GSAP)
   Inspirado en el slider del sitio original (diapositivas de 8 s con
   transiciones tipo cortina), con transiciones 3D alternadas:
     · "cubo": las dos fotos giran como las caras de un cubo
     · "cortina": la nueva foto se descubre con una máscara mientras la
       anterior retrocede en profundidad
   Cada foto activa hace un zoom lento (Ken Burns) y, con ratón, el banner
   se inclina levemente siguiendo el puntero.

   Marcado:
   <div class="hero-slider" id="x" data-hero-slider data-interval="7000" aria-label="…">
     <div class="hero-slider__stage"><div class="hero-slider__track">
       <figure class="hero-slide" data-caption="…"><img …></figure> …
     </div></div>
     <div class="hero-slider__ui">…</div>   (o fuera, con data-slider-for="x")
   </div>
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});
  var EASE = 'expo.inOut';

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function Slider(root, gsap, reduced) {
    var track = root.querySelector('.hero-slider__track');
    var slides = Array.prototype.slice.call(root.querySelectorAll('.hero-slide'));
    if (!track || slides.length < 2) return;

    var ui = root.querySelector('.hero-slider__ui') ||
      (root.id && document.querySelector('[data-slider-for="' + root.id + '"]'));
    var interval = (parseFloat(root.getAttribute('data-interval')) || 7000) / 1000;
    var index = 0, busy = false, paused = false, userPaused = false, visible = true, turn = 0;
    var kenBurns = null, timer = null;
    var dots = [], bars = [];
    var countEl = ui && ui.querySelector('[data-slider-current]');
    var capEl = root.querySelector('[data-slider-caption]') || (ui && ui.querySelector('[data-slider-caption]'));
    var toggle = ui && ui.querySelector('[data-slider-toggle]');

    /* ---- Estado inicial ---- */
    root.setAttribute('role', 'region');
    root.setAttribute('aria-roledescription', 'carrusel');
    slides.forEach(function (s, i) {
      s.setAttribute('role', 'group');
      s.setAttribute('aria-roledescription', 'diapositiva');
      s.setAttribute('aria-label', (i + 1) + ' de ' + slides.length);
      s.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
      var shade = document.createElement('span');
      shade.className = 'hero-slide__shade';
      shade.setAttribute('aria-hidden', 'true');
      s.appendChild(shade);
      gsap.set(s, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 2 : 1 });
    });
    slides[0].classList.add('is-active');

    /* ---- Interfaz: puntos con barra de progreso ---- */
    if (ui) {
      var list = ui.querySelector('.hero-slider__dots');
      if (list) {
        slides.forEach(function (s, i) {
          var li = document.createElement('li');
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'hero-slider__dot';
          b.setAttribute('aria-label', 'Ver imagen ' + (i + 1) + (s.dataset.caption ? ': ' + s.dataset.caption : ''));
          var bar = document.createElement('span');
          bar.className = 'hero-slider__bar';
          b.appendChild(bar);
          li.appendChild(b);
          list.appendChild(li);
          b.addEventListener('click', function () { userGo(i); });
          dots.push(b); bars.push(bar);
        });
      }
      var total = ui.querySelector('[data-slider-total]');
      if (total) total.textContent = pad(slides.length);
      var prev = ui.querySelector('[data-slider-prev]');
      var next = ui.querySelector('[data-slider-next]');
      if (prev) prev.addEventListener('click', function () { userGo(index - 1, -1); });
      if (next) next.addEventListener('click', function () { userGo(index + 1, 1); });
      if (toggle) toggle.addEventListener('click', function () {
        userPaused = !userPaused;
        toggle.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
        toggle.setAttribute('aria-label', userPaused ? 'Reanudar carrusel' : 'Pausar carrusel');
        ui.classList.toggle('is-paused', userPaused);
        root.setAttribute('aria-live', userPaused ? 'polite' : 'off');
        sync();
      });
      ui.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); userGo(index + 1, 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); userGo(index - 1, -1); }
      });
    }
    root.setAttribute('aria-live', 'off');

    function paintUI() {
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
        if (i === index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
        if (i !== index) gsap.set(bars[i], { scaleX: i < index ? 1 : 0 });
      });
      if (countEl) countEl.textContent = pad(index + 1);
      if (capEl) {
        var text = slides[index].dataset.caption || '';
        if (reduced) { capEl.textContent = text; return; }
        gsap.timeline()
          .to(capEl, { yPercent: -100, opacity: 0, duration: 0.3, ease: 'power2.in' })
          .add(function () { capEl.textContent = text; })
          .fromTo(capEl, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
      }
    }

    /* ---- Zoom lento de la foto activa + barra de progreso ---- */
    function startCycle() {
      if (kenBurns) kenBurns.kill();
      if (timer) timer.kill();
      var img = slides[index].querySelector('img');
      if (!reduced && img) {
        var dx = (turn % 2 ? -1 : 1) * 3;
        kenBurns = gsap.fromTo(img, { scale: 1, xPercent: 0 }, { scale: 1.07, xPercent: dx * 0.6, duration: interval + 2, ease: 'none' });
      }
      if (bars[index]) {
        timer = gsap.fromTo(bars[index], { scaleX: 0 }, {
          scaleX: 1, duration: interval, ease: 'none',
          onComplete: function () { go(index + 1, 1); }
        });
      } else if (!reduced) {
        timer = gsap.delayedCall(interval, function () { go(index + 1, 1); });
      }
      sync();
    }

    function sync() {
      var stop = reduced || userPaused || paused || !visible || document.hidden;
      if (timer) timer.paused(stop);
      if (kenBurns) kenBurns.paused(!visible || document.hidden);
    }

    /* ---- Transiciones ---- */
    function go(to, dir) {
      if (busy) return;
      to = (to + slides.length) % slides.length;
      if (to === index) return;
      dir = dir || (to > index ? 1 : -1);
      busy = true;
      var from = slides[index], next = slides[to];
      var fromImg = from.querySelector('img'), nextImg = next.querySelector('img');
      var fromShade = from.querySelector('.hero-slide__shade'), nextShade = next.querySelector('.hero-slide__shade');
      index = to; turn++;
      from.classList.remove('is-active'); next.classList.add('is-active');
      from.setAttribute('aria-hidden', 'true'); next.setAttribute('aria-hidden', 'false');
      paintUI();
      if (timer) timer.kill();
      if (kenBurns) kenBurns.kill();

      var done = function () {
        gsap.set(from, { autoAlpha: 0, zIndex: 1, clearProps: 'transform,clipPath,transformOrigin' });
        gsap.set(next, { zIndex: 2, clearProps: 'transform,clipPath,transformOrigin' });
        gsap.set([fromShade, nextShade], { opacity: 0 });
        busy = false;
        startCycle();
      };

      if (reduced) {
        gsap.set(next, { autoAlpha: 1, zIndex: 3 });
        gsap.to(from, { autoAlpha: 0, duration: 0.01, onComplete: done });
        return;
      }

      var tl = gsap.timeline({ onComplete: done });
      gsap.set(next, { autoAlpha: 1, zIndex: 3 });

      if (turn % 2) {
        /* Cubo 3D: ambas caras giran sobre el mismo eje, a media profundidad */
        var w = root.offsetWidth;
        var origin = '50% 50% ' + (-w / 2) + 'px';
        gsap.set([from, next], { transformOrigin: origin });
        tl.fromTo(next, { rotationY: dir * 90 }, { rotationY: 0, duration: 1.4, ease: EASE }, 0)
          .to(from, { rotationY: -dir * 90, duration: 1.4, ease: EASE }, 0)
          .fromTo(nextShade, { opacity: 0.75 }, { opacity: 0, duration: 1.4, ease: EASE }, 0)
          .to(fromShade, { opacity: 0.75, duration: 1.4, ease: EASE }, 0)
          .fromTo(nextImg, { scale: 1.16 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.2);
      } else {
        /* Cortina: la nueva foto se descubre en diagonal; la anterior retrocede */
        var start = dir > 0 ? 'polygon(100% 0%, 100% 0%, 100% 100%, 100% 100%)' : 'polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)';
        var end = 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)';
        var mid = dir > 0 ? 'polygon(18% 0%, 100% 0%, 100% 100%, 0% 100%)' : 'polygon(0% 0%, 100% 0%, 82% 100%, 0% 100%)';
        tl.fromTo(next, { clipPath: start }, { clipPath: mid, duration: 0.8, ease: 'power3.in' }, 0)
          .to(next, { clipPath: end, duration: 0.6, ease: 'expo.out' }, 0.8)
          .fromTo(nextImg, { scale: 1.24, xPercent: dir * 6 }, { scale: 1, xPercent: 0, duration: 1.8, ease: 'expo.out' }, 0)
          .to(from, { z: -260, rotationY: -dir * 14, duration: 1.4, ease: EASE }, 0)
          .to(fromShade, { opacity: 0.8, duration: 1.2, ease: 'power2.in' }, 0)
          .to(fromImg, { xPercent: -dir * 8, duration: 1.4, ease: EASE }, 0);
      }
    }

    function userGo(i, dir) {
      go(i, dir);
    }

    /* ---- Pausas automáticas: fuera de pantalla, pestaña oculta, ratón encima ---- */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting; sync();
      }, { threshold: 0.15 }).observe(root);
    }
    document.addEventListener('visibilitychange', sync);
    var hoverZone = ui || root;
    hoverZone.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { paused = true; sync(); } });
    hoverZone.addEventListener('pointerleave', function () { paused = false; sync(); });
    hoverZone.addEventListener('focusin', function () { paused = true; sync(); });
    hoverZone.addEventListener('focusout', function () { paused = false; sync(); });

    /* ---- Gesto de deslizar en táctil ---- */
    var sx = null, sy = null;
    root.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) userGo(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      sx = sy = null;
    }, { passive: true });

    /* ---- Inclinación 3D con el puntero ---- */
    if (!reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      var area = root.closest('.hero-full, .hero, .page-hero') || root;
      var rx = gsap.quickTo(track, 'rotationX', { duration: 1.2, ease: 'power3.out' });
      var ry = gsap.quickTo(track, 'rotationY', { duration: 1.2, ease: 'power3.out' });
      var strength = parseFloat(root.getAttribute('data-tilt-strength')) || 5;
      area.addEventListener('pointermove', function (e) {
        var r = area.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * strength);
        rx(-((e.clientY - r.top) / r.height - 0.5) * strength * 0.7);
      });
      area.addEventListener('pointerleave', function () { rx(0); ry(0); });
    }

    paintUI();
    startCycle();
  }

  E.initHeroSlider = function (reduced) {
    var gsap = window.gsap;
    if (!gsap) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-hero-slider]'), function (root) {
      Slider(root, gsap, reduced);
    });
  };
})();
