/* Detalles Rossety · Contacto: envío al servidor y bandeja del administrador. */
(function () {
    var form = document.querySelector('.js-contact-form');
    if (!form) return;
    form.addEventListener('submit', function () {
        var button = form.querySelector('button[type="submit"]');
        if (button) {
            button.disabled = true;
            button.textContent = 'Enviando mensaje…';
        }
    });
})();
