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

  /* Divide un párrafo en palabras para el scrub de opacidad */
  function splitWords(el) {
    var words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    return $$('.w', el);
  }

  /* ---------- Entrada del hero ---------- */
  function heroIntro(gsap) {
    var hero = document.querySelector('.hero, .page-hero');
    if (!hero) return;
    var tl = gsap.timeline({ defaults: { ease: EASE }, delay: 0.15 });
    var media = hero.querySelector('[data-hero-media] .hero-slider__stage') || hero.querySelector('[data-hero-media] img, .page-hero__media img');
    if (media) tl.fromTo(media, { scale: 1.18 }, { scale: 1, duration: 2.4, ease: 'power3.out' }, 0);
    var lines = $$('.hero__lines span', hero);
    if (lines.length) tl.from(lines, { scaleY: 0, duration: 1.6, stagger: 0.08, ease: 'expo.inOut' }, 0);
    var titleLines = $$('[data-split] .line > span', hero);
    tl.to(titleLines, { yPercent: 0, y: 0, duration: 1.2, stagger: 0.09 }, 0.35);
    tl.to($$('[data-hero-fade]', hero), { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.75);

    /* Mosaico (Servicios): cada foto se descubre con su propia máscara */
    var mosaic = hero.querySelector('[data-hero-mosaic]');
    if (mosaic) {
      var figs = $$('figure', mosaic);
      figs.forEach(function (fig, i) {
        var end = fig.classList.contains('hero-mosaic__a') ? 'polygon(0 0, 100% 0, 100% 100%, 0 92%)' : 'inset(0% 0% 0% 0%)';
        tl.to(fig, { clipPath: end, duration: 1.4, ease: 'expo.inOut' }, 0.2 + i * 0.16);
        tl.to(fig.querySelector('.hero-slider__stage') || fig.querySelector('img'), { scale: 1, duration: 2, ease: 'expo.out' }, 0.3 + i * 0.16);
      });
      var tag = mosaic.querySelector('.hero-mosaic__tag');
      if (tag) tl.to(tag, { opacity: 1, duration: 0.8 }, 1.2);
      figs.forEach(function (fig, i) {
        gsap.to(fig.querySelector('.hero-slider__stage') || fig.querySelector('img'), { yPercent: 6 + i * 4, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      });
    }

    /* Profundidad al salir del hero */
    var content = hero.querySelector('.hero__inner, .page-hero__content');
    if (media) {
      gsap.to(media, { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
    if (content) {
      gsap.to(content, { yPercent: -10, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'center center', end: 'bottom top', scrub: true } });
    }
  }

  /* ---------- Revelados por scroll ---------- */
  function reveals(gsap, ScrollTrigger) {
    var hero = document.querySelector('.hero, .page-hero');
    var inHero = function (el) { return hero && hero.contains(el); };

    var simple = $$('[data-reveal]').filter(function (el) { return !inHero(el) && !/mask/.test(el.dataset.reveal); });
    ScrollTrigger.batch(simple, {
      start: 'top 88%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, x: 0, y: 0, scale: 1, duration: 1.1, ease: EASE, stagger: 0.07, overwrite: true });
        var blurred = batch.filter(function (el) { return el.dataset.reveal === 'blur'; });
        if (blurred.length) gsap.to(blurred, { filter: 'blur(0px)', duration: 1.1, ease: EASE, stagger: 0.07, clearProps: 'filter' });
      }
    });

    $$('[data-reveal^="mask"]').forEach(function (el) {
      var img = el.querySelector('img');
      var tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' });
      if (img) tl.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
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

  /* ---------- Texto con scrub palabra por palabra ---------- */
  function scrubWords(gsap) {
    $$('[data-scrub-words]').forEach(function (el) {
      var words = splitWords(el);
      gsap.to(words, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true }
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

    /* Inclinación 3D con brillo que sigue al puntero */
    $$('[data-tilt], .topic-cat, .units__features > li, .svc-cargo__features > li, .training > li').forEach(function (el) {
      gsap.set(el, { transformPerspective: 900 });
      el.classList.add('tilt-glare');
      var max = el.matches('.topic-cat') ? 4 : 9;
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

    /* Lista con imagen flotante (valores en Nosotros) */
    $$('[data-hover-preview]').forEach(function (list) {
      var preview = list.querySelector('.hover-preview');
      if (!preview) return;
      var img = preview.querySelector('img');
      var xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3.out' });
      var yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3.out' });
      list.addEventListener('pointermove', function (e) {
        var r = list.getBoundingClientRect();
        xTo(e.clientX - r.left); yTo(e.clientY - r.top);
      });
      $$('[data-preview]', list).forEach(function (row) {
        row.addEventListener('pointerenter', function () {
          if (img.getAttribute('src') !== row.dataset.preview) img.setAttribute('src', row.dataset.preview);
          gsap.to(preview, { opacity: 1, scale: 1, duration: 0.35, ease: 'power3.out' });
        });
      });
      list.addEventListener('pointerleave', function () { gsap.to(preview, { opacity: 0, scale: 0.9, duration: 0.25, ease: 'power2.out' }); });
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
        scale: 1, borderRadius: '4px', ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 30%', scrub: true }
      });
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
    scrubWords(gsap);
    reveals(gsap, ST);
    parallax(gsap);
    horizontal(gsap, ST);
    routes(gsap);
    drawLines(gsap);
    splitChars(gsap);
    orgChart(gsap);
    activate(ST);
    scaleIn(gsap);
    pointerEffects(gsap);

    window.addEventListener('load', function () { ST.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
  };
})();
