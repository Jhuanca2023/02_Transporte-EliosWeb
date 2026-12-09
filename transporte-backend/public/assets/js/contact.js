/* ==========================================================================
   contact.js — página de Contacto
   · Preselecciona el tipo de servicio desde ?tipo= (enlaces "Cotizar este
     servicio" de la página Servicios).
   · Carga el mapa de Google solo cuando el usuario lo solicita.
   La validación y el envío del formulario están en forms.js.
   ========================================================================== */
(function () {
  'use strict';
  var E = (window.Elio = window.Elio || {});

  function presetTipo() {
    var form = document.getElementById('form-contacto');
    if (!form || !form.elements.tipo) return;
    var value;
    try { value = new URLSearchParams(location.search).get('tipo'); } catch (e) { return; }
    var select = form.elements.tipo;
    var exists = Array.prototype.some.call(select.options, function (o) { return o.value && o.value === value; });
    if (!exists) return;
    select.value = value;
    if (E.formValidate) E.formValidate(select);
  }

  function initMap() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-map]'), function (map) {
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
    presetTipo();
    initMap();
  };
})();
