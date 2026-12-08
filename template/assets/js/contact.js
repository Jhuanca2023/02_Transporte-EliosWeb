/* ==========================================================================
   Contacto — validación del formulario, estado de envío y mapa bajo demanda
   --------------------------------------------------------------------------
   El formulario NO envía datos mientras data-endpoint esté vacío: el envío
   se simula localmente. Para conectarlo a un backend, defina en contacto.html:
     <form ... data-endpoint="https://su-servicio/endpoint">
   Se enviará un POST con FormData y se esperará una respuesta 2xx.
   ========================================================================== */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  var TIPOS = {
    combustibles: 'transporte de combustibles líquidos',
    carga: 'transporte de carga en general',
    escolta: 'servicio de camioneta de escolta',
    bolsa: 'bolsa de trabajo',
    sugerencia: 'buzón de sugerencias',
    otro: 'otra consulta'
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_RE = /^\+?[\d\s()-]{7,20}$/;

  function messageFor(el) {
    var v = (el.value || '').trim();
    switch (el.name) {
      case 'nombre':
        if (!v) return 'Ingrese sus nombres y apellidos.';
        if (v.length < 3) return 'El nombre debe tener al menos 3 caracteres.';
        if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/.test(v)) return 'Use solo letras y espacios.';
        return '';
      case 'correo':
        if (!v) return 'Ingrese su correo electrónico.';
        if (!EMAIL_RE.test(v)) return 'Ingrese un correo válido, por ejemplo nombre@empresa.com.';
        return '';
      case 'telefono':
        if (!v) return 'Ingrese un teléfono de contacto.';
        if (!PHONE_RE.test(v) || v.replace(/\D/g, '').length < 7) return 'Ingrese un teléfono válido (mínimo 7 dígitos).';
        return '';
      case 'tipo':
        return v ? '' : 'Seleccione el tipo de servicio o motivo.';
      case 'mensaje':
        if (!v) return 'Escriba su mensaje.';
        if (v.length < 15) return 'Cuéntenos un poco más (mínimo 15 caracteres).';
        return '';
      case 'acepto':
        return el.checked ? '' : 'Debe autorizar el uso de sus datos para responderle.';
      default:
        return '';
    }
  }

  function setState(el, msg) {
    var field = el.closest('.field');
    if (!field) return;
    var err = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', !!msg);
    field.classList.toggle('is-valid', !msg && (el.type === 'checkbox' ? el.checked : !!el.value.trim()));
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
  }

  function validate(el) {
    var msg = messageFor(el);
    setState(el, msg);
    return !msg;
  }

  function initForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;
    var card = form.closest('.form-card');
    var success = card.querySelector('[data-form-success]');
    var status = form.querySelector('[data-form-status]');
    var tipo = form.elements.tipo;
    var mensaje = form.elements.mensaje;
    var counter = form.querySelector('[data-char-count]');
    var controls = Array.prototype.filter.call(form.elements, function (el) {
      return el.name && el.name !== 'web' && el.name !== 'empresa' && /INPUT|SELECT|TEXTAREA/.test(el.tagName);
    });

    // Preselección desde ?tipo=
    function applyTipo(value) {
      if (value && TIPOS[value]) {
        tipo.value = value;
        setState(tipo, '');
      }
    }
    try { applyTipo(new URLSearchParams(location.search).get('tipo')); } catch (e) {}

    // Atajos dentro de la página (bolsa / sugerencia)
    document.querySelectorAll('[data-set-tipo]').forEach(function (a) {
      a.addEventListener('click', function (ev) {
        ev.preventDefault();
        applyTipo(a.getAttribute('data-set-tipo'));
        try { history.replaceState(null, '', '?tipo=' + a.getAttribute('data-set-tipo') + '#cotizar'); } catch (e) {}
        mensaje.focus({ preventScroll: true });
      });
    });

    // Contador de caracteres
    function updateCount() { if (counter) counter.textContent = mensaje.value.length; }
    mensaje.addEventListener('input', updateCount);
    updateCount();

    // Validación: al salir del campo; mientras escribe solo si ya estaba marcado
    controls.forEach(function (el) {
      var evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'blur';
      el.addEventListener(evt, function () { validate(el); });
      el.addEventListener('input', function () {
        if (el.closest('.field').classList.contains('is-invalid')) validate(el);
      });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      status.textContent = '';

      var firstInvalid = null;
      var invalidCount = 0;
      controls.forEach(function (el) {
        if (!validate(el)) { invalidCount++; if (!firstInvalid) firstInvalid = el; }
      });

      if (firstInvalid) {
        status.textContent = invalidCount === 1 ? 'Revise el campo marcado.' : 'Revise los ' + invalidCount + ' campos marcados.';
        firstInvalid.focus();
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
        status.textContent = 'No pudimos enviar su mensaje. Inténtelo nuevamente en unos minutos.';
      }).then(function () {
        form.classList.remove('is-sending');
        form.removeAttribute('aria-busy');
      });
    });

    function send(endpoint, data) {
      if (!endpoint) {
        // Modo demostración: simula la latencia de red sin enviar nada.
        return new Promise(function (resolve) { setTimeout(resolve, 900); });
      }
      return fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
    }

    function showSuccess(data) {
      var nombre = String(data.get('nombre') || '').trim().split(/\s+/)[0];
      success.querySelector('[data-success-name]').textContent = nombre;
      success.querySelector('[data-success-tipo]').textContent = TIPOS[data.get('tipo')] || 'su consulta';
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

    success.querySelector('[data-form-reset]').addEventListener('click', function () {
      form.reset();
      controls.forEach(function (el) {
        var f = el.closest('.field');
        f.classList.remove('is-invalid', 'is-valid');
        el.removeAttribute('aria-invalid');
        var err = f.querySelector('.field__error');
        if (err) err.textContent = '';
      });
      updateCount();
      success.hidden = true;
      form.hidden = false;
      form.elements.nombre.focus();
    });
  }

  function initMap() {
    document.querySelectorAll('[data-map]').forEach(function (map) {
      var btn = map.querySelector('[data-map-load]');
      if (!btn) return;
      btn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = map.getAttribute('data-map-src');
        iframe.title = 'Mapa: planta de Transportes Elio en Variante de Uchumayo km 3.5, Sachaca, Arequipa';
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';
        iframe.addEventListener('load', function () { map.classList.add('is-loaded'); });
        map.appendChild(iframe);
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Cargando mapa…';
      });
    });
  }

  E.initContact = function () {
    initForm();
    initMap();
  };
})();
