/* ==========================================================================
   forms.js — validación y envío de formularios (contacto y postulación)
   --------------------------------------------------------------------------
   Marcado: <form class="form" data-form data-endpoint="" data-success-field="tipo">
   · Mientras data-endpoint esté vacío, el envío se SIMULA localmente:
     ningún dato sale del navegador.
   · Para conectarlo a un backend, defina data-endpoint con la URL del
     servicio: se enviará un POST con FormData (incluye archivos) y se
     esperará una respuesta 2xx.
   · data-success-field: nombre del campo cuyo texto se muestra en el
     mensaje de éxito (p. ej. el tipo de servicio o el puesto).
   ========================================================================== */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^\+?[\d\s()-]{7,20}$/;
  var NAME_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;

  function formatSize(bytes) {
    return bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
  }

  /* Mensaje de error para cada campo según su nombre o tipo ('' = válido) */
  function messageFor(el) {
    var v = (el.value || '').trim();
    if (el.type === 'checkbox') return el.checked || !el.required ? '' : 'Debe autorizar el uso de sus datos para continuar.';
    if (el.type === 'file') return fileMessage(el);
    if (!v) return el.required ? (el.getAttribute('data-required-msg') || 'Complete este campo.') : '';

    switch (el.name) {
      case 'nombre':
        if (v.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
        return NAME_RE.test(v) ? '' : 'Use solo letras y espacios.';
      case 'correo':
        return EMAIL_RE.test(v) ? '' : 'Ingrese un correo válido, por ejemplo nombre@empresa.com.';
      case 'telefono':
        return PHONE_RE.test(v) && v.replace(/\D/g, '').length >= 7 ? '' : 'Ingrese un teléfono válido (mínimo 7 dígitos).';
      case 'dni':
        return /^\d{8}$/.test(v) || /^[A-Za-z0-9]{8,12}$/.test(v) ? '' : 'Ingrese un DNI de 8 dígitos o un carné de extranjería válido.';
      default:
        if (el.minLength > 0 && v.length < el.minLength) return 'Escriba al menos ' + el.minLength + ' caracteres.';
        return '';
    }
  }

  function fileMessage(el) {
    var file = el.files && el.files[0];
    if (!file) return el.required ? 'Adjunte su CV.' : '';
    var accept = (el.getAttribute('accept') || '').toLowerCase().split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var ext = '.' + file.name.split('.').pop().toLowerCase();
    if (accept.length && accept.indexOf(ext) === -1) return 'Formato no permitido. Use ' + accept.join(', ').toUpperCase().replace(/\./g, '') + '.';
    var max = parseInt(el.getAttribute('data-max-size'), 10);
    if (max && file.size > max) return 'El archivo pesa ' + formatSize(file.size) + '; el máximo es ' + formatSize(max) + '.';
    return '';
  }

  function setState(el, msg) {
    var field = el.closest('.field');
    if (!field) return;
    var err = field.querySelector('.field__error');
    var filled = el.type === 'checkbox' ? el.checked : el.type === 'file' ? !!(el.files && el.files.length) : !!el.value.trim();
    field.classList.toggle('is-invalid', !!msg);
    field.classList.toggle('is-valid', !msg && filled);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
  }

  function validate(el) {
    var msg = messageFor(el);
    setState(el, msg);
    return !msg;
  }

  function send(endpoint, data) {
    if (!endpoint) {
      // Modo demostración: simula la latencia de red sin enviar nada.
      return new Promise(function (resolve) { setTimeout(resolve, 900); });
    }
    return fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }

  function setup(form) {
    var card = form.closest('.form-card') || form.parentElement;
    var success = card.querySelector('[data-form-success]');
    var status = form.querySelector('[data-form-status]');
    var controls = Array.prototype.filter.call(form.elements, function (el) {
      return el.name && el.name !== 'web' && /INPUT|SELECT|TEXTAREA/.test(el.tagName) && el.closest('.field');
    });

    // Contadores de caracteres
    Array.prototype.forEach.call(form.querySelectorAll('textarea'), function (ta) {
      var counter = ta.closest('.field').querySelector('[data-char-count]');
      if (!counter) return;
      var update = function () { counter.textContent = ta.value.length; };
      ta.addEventListener('input', update);
      form.addEventListener('reset', function () { setTimeout(update, 0); });
      update();
    });

    // Validación: al salir del campo; mientras escribe solo si ya estaba marcado
    controls.forEach(function (el) {
      var evt = /checkbox|file/.test(el.type) || el.tagName === 'SELECT' ? 'change' : 'blur';
      el.addEventListener(evt, function () { validate(el); });
      el.addEventListener('input', function () {
        if (el.closest('.field').classList.contains('is-invalid')) validate(el);
      });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.textContent = '';
      var invalid = controls.filter(function (el) { return !validate(el); });
      if (invalid.length) {
        status.textContent = invalid.length === 1 ? 'Revise el campo marcado.' : 'Revise los ' + invalid.length + ' campos marcados.';
        invalid[0].focus();
        card.classList.remove('is-shaking');
        void card.offsetWidth;
        card.classList.add('is-shaking');
        return;
      }
      // Honeypot: si un bot lo completó, se descarta en silencio
      if (form.elements.web && form.elements.web.value) return;

      var data = new FormData(form);
      data.delete('web');
      form.classList.add('is-sending');
      form.setAttribute('aria-busy', 'true');
      send(form.getAttribute('data-endpoint'), data).then(function () {
        showSuccess(data);
      }).catch(function () {
        status.textContent = 'No pudimos enviar su información. Inténtelo nuevamente en unos minutos.';
      }).then(function () {
        form.classList.remove('is-sending');
        form.removeAttribute('aria-busy');
      });
    });

    function showSuccess(data) {
      if (!success) return;
      var name = success.querySelector('[data-success-name]');
      var detail = success.querySelector('[data-success-detail]');
      if (name) name.textContent = String(data.get('nombre') || '').trim().split(/\s+/)[0];
      var field = form.elements[form.getAttribute('data-success-field')];
      if (detail && field) {
        var txt = field.tagName === 'SELECT' && field.selectedIndex > -1
          ? field.options[field.selectedIndex].text
          : field.value;
        // Solo la inicial en minúscula: conserva nombres propios y siglas (Arequipa, HSEC).
        detail.textContent = /^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]/.test(txt) ? txt.charAt(0).toLowerCase() + txt.slice(1) : txt;
      }
      var demo = success.querySelector('.form-success__demo');
      if (demo) demo.hidden = !!form.getAttribute('data-endpoint');
      form.hidden = true;
      success.hidden = false;
      success.classList.remove('is-in');
      void success.offsetWidth;
      success.classList.add('is-in');
      success.focus({ preventScroll: true });
      if (E.scrollTo) E.scrollTo(card);
    }

    var again = success && success.querySelector('[data-form-reset]');
    if (again) again.addEventListener('click', function () {
      form.reset();
      controls.forEach(function (el) {
        var f = el.closest('.field');
        f.classList.remove('is-invalid', 'is-valid');
        el.removeAttribute('aria-invalid');
        var err = f.querySelector('.field__error');
        if (err) err.textContent = '';
      });
      form.dispatchEvent(new Event('form:cleared'));
      success.hidden = true;
      form.hidden = false;
      if (controls[0]) controls[0].focus();
    });
  }

  /* API para otros módulos (p. ej. preseleccionar un puesto) */
  E.formValidate = validate;
  E.formatSize = formatSize;

  E.initForms = function () {
    Array.prototype.forEach.call(document.querySelectorAll('form[data-form]'), setup);
  };
})();
