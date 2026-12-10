/* =========================================================================
   animations.js — coreografía con GSAP + ScrollTrigger.
   Principios: ease-out fuertes para entradas, stagger corto (40–90 ms),
   solo transform/opacity/clip-path, todo desactivado con reduced-motion.
   ========================================================================= */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});
  var EASE = 'expo.out';

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Collage de fotos: marco que se abre, foto que entra, tarjetas que saltan ---------- */
  function collageIntro(gsap, tl, collage, at) {
    var main = collage.querySelector('.collage__main');
    var media = main && (main.querySelector('.hero-slider__stage') || main.querySelector(':scope > img'));
    var shape = collage.querySelector('.collage__shape');
    var inset = collage.querySelector('.collage__inset');
    var pops = $$('[data-pop]', collage);
    if (shape) tl.to(shape, { opacity: 0.1, rotate: 8, scale: 1, duration: 1.6 }, at);
    if (main) tl.to(main, { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.5, ease: 'expo.inOut' }, at);
    if (media) tl.to(media, { scale: 1, duration: 2.2, ease: 'expo.out' }, at + 0.2);
    if (inset) tl.to(inset, { opacity: 1, x: 0, y: 0, rotate: 0, duration: 1.3 }, at + 0.55);
    if (pops.length) tl.to(pops, { opacity: 1, y: 0, scale: 1, duration: 1, stagger: 0.14, ease: 'back.out(1.7)' }, at + 0.85);
  }

  /* ---------- Entrada del banner ---------- */
  function heroIntro(gsap) {
    var hero = document.querySelector('.hero-full, .hero-split');
    if (!hero) return;
    var tl = gsap.timeline({ defaults: { ease: EASE }, delay: 0.1 });
    /* Titular: cada línea cae girando desde atrás (3D) */
    tl.fromTo($$('[data-split] .line > span', hero),
      { yPercent: 110, rotationX: -80, transformPerspective: 900, transformOrigin: '50% 100%' },
      { yPercent: 0, y: 0, rotationX: 0, duration: 1.3, stagger: 0.1 }, 0.2);
    tl.to($$('[data-hero-fade]', hero), { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.45);
    if (hero.classList.contains('hero-full')) {
      var slider = hero.querySelector(':scope > .hero-slider');
      var stage = slider && slider.querySelector('.hero-slider__stage');
      tl.to(hero.querySelector('.hero-full__veil'), { opacity: 1, duration: 1.2, ease: 'power2.out' }, 0);
      if (stage) tl.to(stage, { scale: 1, duration: 2.4, ease: 'expo.out' }, 0);
      var bracket = hero.querySelector('.hero-full__bracket');
      if (bracket) tl.fromTo(bracket, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 1.1, ease: 'expo.out' }, 0.15);
      var quick = $$('.hero-quick__list > li');
      if (quick.length) tl.fromTo(quick,
        { opacity: 0, y: 50, rotationX: -50, transformPerspective: 900, transformOrigin: '50% 0%' },
        { opacity: 1, y: 0, rotationX: 0, duration: 1.1, stagger: 0.1 }, 0.7);
      /* Profundidad: la foto baja más lento y el texto se aleja al salir del banner */
      if (slider) gsap.to(slider, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      var inner = hero.querySelector('.hero-full__inner');
      if (inner) gsap.to(inner, { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      /* Salida: el banner se repliega como una tarjeta que se inclina hacia atrás */
      gsap.to(hero, {
        scale: 0.92, rotationX: 7, transformPerspective: 1800, transformOrigin: '50% 0%', ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    var collage = hero.querySelector('[data-collage]');
    if (collage) {
      collageIntro(gsap, tl, collage, 0.1);
      /* Profundidad al salir del banner */
      gsap.to(collage, { yPercent: -8, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
  }

  /* Collages fuera del banner (p. ej. "Por qué elegirnos"): entran al hacer scroll */
  function collages(gsap) {
    $$('[data-collage]').forEach(function (collage) {
      if (collage.closest('.hero-split, .hero-full')) return;
      var tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: { trigger: collage, start: 'top 78%', once: true } });
      collageIntro(gsap, tl, collage, 0);
    });
  }

  /* ---------- Revelados por scroll ---------- */
  function reveals(gsap, ScrollTrigger) {
    var hero = document.querySelector('.hero-full, .hero-split');
    var inHero = function (el) { return hero && hero.contains(el); };

    var simple = $$('[data-reveal]').filter(function (el) { return !inHero(el) && !/mask/.test(el.dataset.reveal); });
    ScrollTrigger.batch(simple, {
      start: 'top 88%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: EASE, stagger: 0.07, overwrite: true });
      }
    });

    $$('[data-reveal^="mask"]').forEach(function (el) {
      var img = el.querySelector('img');
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.to(el, { clipPath: 'inset(0% 0% 0% 0% round 16px)', duration: 1.4, ease: 'expo.inOut' });
      if (img && !img.hasAttribute('data-zoom')) tl.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
    });

    $$('[data-split]').forEach(function (el) {
      if (inHero(el)) return;
      gsap.to($$('.line > span', el), {
        yPercent: 0, y: 0, duration: 1.15, ease: EASE, stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    $$('[data-stagger]').forEach(function (group) {
      /* Variante 3D: las tarjetas caen girando sobre su borde superior */
      if (group.dataset.stagger === 'flip') {
        gsap.fromTo(group.children,
          { opacity: 0, y: 40, rotationX: -70, transformPerspective: 900, transformOrigin: '50% 0%' },
          { opacity: 1, y: 0, rotationX: 0, duration: 1.15, ease: EASE, stagger: 0.09,
            scrollTrigger: { trigger: group, start: 'top 85%', once: true } });
        return;
      }
      gsap.to(group.children, {
        opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, duration: 0.9, ease: EASE, stagger: group.dataset.stagger === 'scale' ? 0.05 : 0.07,
        scrollTrigger: { trigger: group, start: 'top 85%', once: true }
      });
    });
  }

  /* ---------- Parallax ---------- */
  function parallax(gsap) {
    $$('[data-parallax]').forEach(function (el) {
      var f = parseFloat(el.dataset.parallax) || 0.1;
      var trigger = el.closest('section, figure') || el;
      gsap.fromTo(el, { yPercent: -f * 60 }, {
        yPercent: f * 60, ease: 'none',
        scrollTrigger: { trigger: trigger, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  /* ---------- Scroll horizontal fijado (servicios en Inicio) ---------- */
  function horizontal(gsap, ScrollTrigger) {
    var section = document.querySelector('[data-hscroll-section]');
    if (!section) return;
    var track = section.querySelector('[data-hscroll-track]');
    var pin = section.querySelector('.services-h__pin');
    var bar = section.querySelector('[data-hscroll-progress]');
    var mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', function () {
      var distance = function () {
        var gutter = parseFloat(getComputedStyle(track.parentElement).paddingLeft) || 0;
        return Math.max(0, track.scrollWidth - window.innerWidth + gutter * 2);
      };
      gsap.to(track, {
        x: function () { return -distance(); }, ease: 'none',
        scrollTrigger: {
          trigger: section, pin: pin, start: 'top top',
          end: function () { return '+=' + distance(); },
          scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { if (bar) bar.style.transform = 'scaleX(' + self.progress + ')'; }
        }
      });
    });
  }

  /* ---------- Trazado de rutas SVG ---------- */
  function routes(gsap) {
    $$('[data-route-map]').forEach(function (svg) {
      var paths = $$('[data-route]', svg);
      paths.forEach(function (p) {
        var len = p.getTotalLength();
        p.style.strokeDasharray = p.classList.contains('route--alt') ? '6 8' : len + ' ' + len;
        if (!p.classList.contains('route--alt')) p.style.strokeDashoffset = len;
      });
      var tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: 'top 75%', end: 'bottom 60%', scrub: 1 } });
      paths.forEach(function (p, i) {
        if (p.classList.contains('route--alt')) tl.from(p, { opacity: 0, duration: 0.4 }, 0.6 + i * 0.1);
        else tl.to(p, { strokeDashoffset: 0, duration: 1, ease: 'none' }, 0);
      });
      tl.from($$('.node, .tag', svg), { opacity: 0, y: 10, stagger: 0.08, duration: 0.3 }, 0.2);
    });
  }

  /* ---------- Líneas que se dibujan (línea de tiempo) ---------- */
  function drawLines(gsap) {
    $$('[data-draw-line]').forEach(function (el) {
      var horizontalLine = el.dataset.drawLine === 'x';
      gsap.fromTo(el, horizontalLine ? { scaleX: 0 } : { scaleY: 0 }, {
        scaleX: 1, scaleY: 1, ease: 'none', transformOrigin: horizontalLine ? 'left center' : 'top center',
        scrollTrigger: { trigger: el.parentElement, start: 'top 75%', end: 'bottom 70%', scrub: true }
      });
    });
  }

  /* ---------- Microinteracciones con puntero fino ---------- */
  function pointerEffects(gsap) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    $$('.magnetic').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.45)' });
      });
    });

    /* Relleno de botones: el círculo nace donde entra el puntero */
    $$('.btn').forEach(function (btn) {
      btn.addEventListener('pointerenter', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      });
    });

    /* Capas del collage con profundidad: se desplazan según el puntero */
    $$('[data-collage]').forEach(function (collage) {
      var layers = $$('[data-depth]', collage).map(function (el) {
        var d = parseFloat(el.dataset.depth) || 1;
        return { d: d, x: gsap.quickTo(el, 'xPercent', { duration: 1, ease: 'power3.out' }), y: gsap.quickTo(el, 'yPercent', { duration: 1, ease: 'power3.out' }) };
      });
      if (!layers.length) return;
      collage.addEventListener('pointermove', function (e) {
        var r = collage.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        layers.forEach(function (l) { l.x(px * l.d * 4); l.y(py * l.d * 4); });
      });
      collage.addEventListener('pointerleave', function () { layers.forEach(function (l) { l.x(0); l.y(0); }); });
    });

    /* Inclinación 3D con brillo que sigue al puntero */
    $$('[data-tilt]').forEach(function (el) {
      gsap.set(el, { transformPerspective: 900 });
      el.classList.add('tilt-glare');
      var max = parseFloat(el.dataset.tilt) || 8;
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      var z = gsap.quickTo(el, 'z', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * max);
        rx(-(py - 0.5) * max);
        z(18);
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); z(0); });
    });
  }

  /* ---------- Titulares letra por letra (implementación propia, sin plugins) ---------- */
  function splitChars(gsap) {
    $$('[data-split-chars]').forEach(function (el) {
      var text = el.textContent;
      el.setAttribute('aria-label', text.trim());
      el.innerHTML = text.trim().split(/\s+/).map(function (word) {
        return '<span class="word" aria-hidden="true">' + word.split('').map(function (ch) {
          return '<span class="ch">' + ch + '</span>';
        }).join('') + '</span>';
      }).join(' ');
      gsap.from($$('.ch', el), {
        yPercent: 110, rotate: 8, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.035,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }
      });
    });
  }

  /* ---------- Organigrama: nodos que aparecen y líneas que se trazan ---------- */
  function orgChart(gsap) {
    $$('[data-org]').forEach(function (org) {
      var nodes = $$('[data-org-node]', org);
      var line = org.querySelector('[data-org-line]');
      var tl = gsap.timeline({ scrollTrigger: { trigger: org, start: 'top 80%', once: true } });
      tl.from(nodes[0], { y: -20, opacity: 0, scale: 0.94, duration: 0.8, ease: EASE });
      if (nodes[1]) tl.from(nodes[1], { x: 30, opacity: 0, duration: 0.8, ease: EASE }, 0.15);
      if (line && line.getTotalLength) {
        var len = line.getTotalLength();
        gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
        tl.to(line, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, 0.35);
      }
      tl.from(nodes.slice(2), { y: 30, opacity: 0, duration: 0.8, ease: EASE, stagger: 0.08 }, 0.75);
    });
  }

  /* ---------- Bloques que se activan al entrar (barra lateral de categorías) ---------- */
  function activate(ScrollTrigger) {
    $$('.topic-cat').forEach(function (el) {
      ScrollTrigger.create({ trigger: el, start: 'top 75%', once: true, onEnter: function () { el.classList.add('is-in'); } });
    });
  }

  /* ---------- Escala con scrub: el contenedor "se abre" al acercarse ---------- */
  function scaleIn(gsap) {
    $$('[data-scale-in]').forEach(function (el) {
      gsap.fromTo(el, { scale: 0.86, borderRadius: '28px' }, {
        scale: 1, borderRadius: '24px', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 30%', scrub: true }
      });
    });
  }

  /* ---------- Profundidad 3D con scroll: los bloques entran inclinados desde abajo
     y salen inclinándose hacia atrás (scrub, reversible) ---------- */
  function depth3d(gsap) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      $$('[data-3d]').forEach(function (el) {
        var strong = el.dataset['3d'] === 'strong';
        var tl = gsap.timeline({
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.8 }
        });
        tl.fromTo(el,
          { rotationX: strong ? 24 : 16, y: strong ? 120 : 80, scale: 0.9, opacity: 0.35, transformPerspective: 1600, transformOrigin: '50% 50%' },
          { rotationX: 0, y: 0, scale: 1, opacity: 1, duration: 0.42, ease: 'power2.out' })
          .to(el, { duration: 0.28 })
          .to(el, { rotationX: strong ? -14 : -9, y: -50, scale: 0.95, opacity: 0.75, duration: 0.3, ease: 'power1.in' });
      });
    });
  }

  /* ---------- Zoom de imagen con el scroll ([data-zoom]) ----------
     La foto entra ampliada, llega a su tamaño al centro de la pantalla y
     vuelve a acercarse levemente al salir: el recorte "respira" con el scroll. */
  function scrollZoom(gsap) {
    $$('img[data-zoom]').forEach(function (img) {
      var box = img.closest('figure') || img.parentElement;
      gsap.timeline({ scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: 0.6 } })
        .fromTo(img, { scale: 1.24 }, { scale: 1, ease: 'none', duration: 0.5 })
        .to(img, { scale: 1.08, ease: 'none', duration: 0.5 });
    });
  }

  /* ---------- Ruta Lima → Arequipa: el camión recorre el trazado con el scroll ---------- */
  function ctaRoute(gsap) {
    $$('[data-cta-route]').forEach(function (route) {
      var path = route.querySelector('[data-cta-path]');
      var truck = route.querySelector('[data-cta-truck]');
      var svg = route.querySelector('svg');
      if (!path || !truck || !svg || !path.getTotalLength) return;
      var len = path.getTotalLength();
      var state = { p: 0 };
      function place() {
        var pt = path.getPointAtLength(state.p * len);
        /* Los SVG no tienen offsetLeft: se mide con getBoundingClientRect y se
           compensa la escala 3D que pueda tener la tarjeta en ese momento */
        var r = route.getBoundingClientRect(), s = svg.getBoundingClientRect();
        var unscale = r.width ? route.offsetWidth / r.width : 1;
        var k = (s.width * unscale) / 320;
        gsap.set(truck, { x: (s.left - r.left) * unscale + pt.x * k, y: (s.top - r.top) * unscale + pt.y * k });
      }
      place();
      gsap.to(state, {
        p: 1, ease: 'none', onUpdate: place,
        scrollTrigger: { trigger: route, start: 'top 90%', end: 'bottom 35%', scrub: 0.8 }
      });
      window.addEventListener('resize', place);
    });
  }

  /* ---------- Marca gigante del pie: se desliza con el scroll ---------- */
  function wordmark(gsap) {
    var el = document.querySelector('[data-wordmark]');
    if (!el) return;
    gsap.fromTo(el, { xPercent: 12 }, {
      xPercent: 0, ease: 'none', // termina con la palabra completa (antes -6 cortaba la T)
      scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom bottom', scrub: true }
    });
  }

  E.initAnimations = function (reduced) {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reduced) {
      document.documentElement.classList.remove('js-anim');
      return;
    }
    gsap.registerPlugin(ST);
    heroIntro(gsap);
    collages(gsap);
    reveals(gsap, ST);
    parallax(gsap);
    horizontal(gsap, ST);
    routes(gsap);
    drawLines(gsap);
    splitChars(gsap);
    orgChart(gsap);
    activate(ST);
    scaleIn(gsap);
    depth3d(gsap);
    scrollZoom(gsap);
    ctaRoute(gsap);
    wordmark(gsap);
    pointerEffects(gsap);

    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  };
})();
