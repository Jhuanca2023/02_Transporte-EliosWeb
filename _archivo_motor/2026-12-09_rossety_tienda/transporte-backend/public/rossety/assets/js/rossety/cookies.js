(function () {
 'use strict';
 var panel = document.getElementById('cookies-policy');
 if (!panel) return;
 var main = document.getElementById('cookies-main-view'), config = document.getElementById('cookies-config-view'), error = document.getElementById('rs-cookie-error'), reopen = document.getElementById('rs-cookie-reopen'), form = document.getElementById('rs-cookie-form');
 var busy = false;
 function showConfig(enabled) { main.hidden = enabled; config.hidden = !enabled; (enabled ? document.getElementById('cookies-back-main') : document.getElementById('cookies-show-config')).focus(); }
 document.getElementById('cookies-show-config').addEventListener('click', function () { showConfig(true); });
 document.getElementById('cookies-back-main').addEventListener('click', function () { showConfig(false); });
 if (reopen) reopen.addEventListener('click', function () { panel.hidden = false; showConfig(true); });
 function save(url, body) {
  if (busy) return;
  busy = true; error.hidden = true;
  panel.querySelectorAll('button').forEach(function (button) { button.disabled = true; });
  var token = form.querySelector('[name="_token"]').value;
  fetch(url, {method:'POST', credentials:'same-origin', headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest','X-CSRF-TOKEN':token}, body:body || new FormData(form)})
   .then(function (response) { if (!response.ok) throw new Error('save'); return response.json(); })
   .then(function (data) { if (data.status !== 'ok') throw new Error('save'); window.location.reload(); })
   .catch(function () { error.textContent = 'No pudimos guardar tu elección. Inténtalo de nuevo; si el problema continúa, recarga la página.'; error.hidden = false; })
   .finally(function () { busy = false; panel.querySelectorAll('button').forEach(function (button) { button.disabled = false; }); });
 }
 panel.querySelectorAll('[data-consent-url]').forEach(function (button) { button.addEventListener('click', function () { var data = new FormData(); data.append('_token', form.querySelector('[name="_token"]').value); save(button.dataset.consentUrl, data); }); });
 form.addEventListener('submit', function (event) { event.preventDefault(); save(form.action, new FormData(form)); });
})();
