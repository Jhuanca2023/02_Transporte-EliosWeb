/* ==========================================================================
   careers.js — página Bolsa de trabajo
   · Pinta las convocatorias de assets/data/puestos.js (window.ElioJobs) y
     permite filtrarlas por área.
   · Llena la lista de puestos del formulario de postulación; el botón
     "Postular" de cada tarjeta preselecciona el puesto y lleva al formulario.
   · Zona para soltar el CV: muestra nombre y peso del archivo.
   La validación y el envío del formulario están en forms.js.
   ========================================================================== */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return '';
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  /* Puestos vigentes: sin fecha de cierre o con cierre futuro */
  function activeJobs() {
    var today = new Date().toISOString().slice(0, 10);
    return (Array.isArray(window.ElioJobs) ? window.ElioJobs : []).filter(function (j) {
      return j && j.id && j.titulo && (!j.cierre || j.cierre >= today);
    });
  }

  function card(job) {
    var reqs = (job.requisitos || []).map(function (r) {
      return '<li><i data-lucide="check" aria-hidden="true"></i>' + esc(r) + '</li>';
    }).join('');
    var badge = job.ejemplo ? '<span class="job__badge mono">Ejemplo</span>' : '';
    var close = job.cierre ? '<span><i data-lucide="calendar-x-2" aria-hidden="true"></i>Cierra ' + esc(formatDate(job.cierre)) + '</span>' : '';
    return '<li class="job" data-area="' + esc(job.area) + '" data-tilt="4">' +
      '<header class="job__head"><span class="job__area mono">' + esc(job.area) + '</span>' + badge + '</header>' +
      '<h3 class="job__title">' + esc(job.titulo) + '</h3>' +
      '<p class="job__meta"><span><i data-lucide="map-pin" aria-hidden="true"></i>' + esc(job.ciudad) + '</span>' +
      '<span><i data-lucide="clock-3" aria-hidden="true"></i>' + esc(job.modalidad) + '</span>' +
      (job.publicado ? '<span><i data-lucide="calendar" aria-hidden="true"></i>Publicado ' + esc(formatDate(job.publicado)) + '</span>' : '') + close + '</p>' +
      '<p class="job__summary">' + esc(job.resumen) + '</p>' +
      (reqs ? '<ul class="job__reqs" role="list">' + reqs + '</ul>' : '') +
      '<a class="btn btn--primary btn--sm job__apply" href="#postular" data-apply="' + esc(job.id) + '">Postular <i data-lucide="arrow-down-right" aria-hidden="true"></i></a>' +
      '</li>';
  }

  function renderList(jobs) {
    var list = document.querySelector('[data-jobs-list]');
    var empty = document.querySelector('[data-jobs-empty]');
    var notice = document.querySelector('[data-jobs-example]');
    if (!list) return;
    list.innerHTML = jobs.map(card).join('');
    if (empty) empty.hidden = jobs.length > 0;
    if (notice) notice.hidden = !jobs.some(function (j) { return j.ejemplo; });
  }

  function renderFilters(jobs) {
    var bar = document.querySelector('[data-jobs-filters]');
    if (!bar) return;
    var areas = [];
    jobs.forEach(function (j) { if (j.area && areas.indexOf(j.area) === -1) areas.push(j.area); });
    if (areas.length < 2) { bar.hidden = true; return; }
    bar.innerHTML = ['Todas'].concat(areas).map(function (a, i) {
      return '<button class="filter" type="button" data-filter="' + (i ? esc(a) : '') + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + esc(a) + '</button>';
    }).join('');
    bar.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-filter]');
      if (!btn) return;
      var value = btn.getAttribute('data-filter');
      Array.prototype.forEach.call(bar.children, function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      Array.prototype.forEach.call(document.querySelectorAll('[data-jobs-list] .job'), function (li) {
        var show = !value || li.getAttribute('data-area') === value;
        li.hidden = !show;
        if (show && window.gsap) window.gsap.fromTo(li, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'expo.out' });
      });
    });
  }

  function fillSelect(jobs) {
    var select = document.querySelector('#fp-puesto');
    if (!select) return;
    var spontaneous = select.querySelector('option[value="espontanea"]');
    jobs.forEach(function (j) {
      var o = document.createElement('option');
      o.value = j.id;
      o.textContent = j.titulo + ' · ' + j.ciudad + (j.ejemplo ? ' (ejemplo)' : '');
      select.insertBefore(o, spontaneous);
    });
  }

  /* Paso 1 (antes de crear iconos): pinta listado, filtros y opciones */
  E.initCareers = function () {
    if (!document.querySelector('[data-jobs-list]')) return;
    var jobs = activeJobs();
    renderList(jobs);
    renderFilters(jobs);
    fillSelect(jobs);
  };

  /* Paso 2 (después de forms.js): botones Postular y zona del CV */
  E.initCareersForm = function () {
    var form = document.getElementById('form-postulacion');
    if (!form) return;
    var select = form.elements.puesto;

    document.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-apply]');
      if (!btn || !select) return;
      select.value = btn.getAttribute('data-apply');
      if (E.formValidate) E.formValidate(select);
      select.closest('.field').classList.add('is-highlight');
      setTimeout(function () { select.closest('.field').classList.remove('is-highlight'); }, 1600);
    });

    var drop = form.querySelector('[data-dropzone]');
    if (!drop) return;
    var input = drop.querySelector('input[type="file"]');
    var label = drop.querySelector('[data-dropzone-file]');
    var idle = label ? label.textContent : '';
    function show() {
      var f = input.files && input.files[0];
      drop.classList.toggle('has-file', !!f);
      if (label) label.textContent = f ? f.name + ' · ' + (E.formatSize ? E.formatSize(f.size) : f.size + ' B') : idle;
    }
    input.addEventListener('change', show);
    ['dragenter', 'dragover'].forEach(function (t) {
      drop.addEventListener(t, function (ev) { ev.preventDefault(); drop.classList.add('is-over'); });
    });
    ['dragleave', 'drop'].forEach(function (t) {
      drop.addEventListener(t, function () { drop.classList.remove('is-over'); });
    });
    drop.addEventListener('drop', function (ev) {
      ev.preventDefault();
      if (!ev.dataTransfer || !ev.dataTransfer.files.length) return;
      try { input.files = ev.dataTransfer.files; } catch (e) { return; }
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    form.addEventListener('form:cleared', show);
  };
})();
