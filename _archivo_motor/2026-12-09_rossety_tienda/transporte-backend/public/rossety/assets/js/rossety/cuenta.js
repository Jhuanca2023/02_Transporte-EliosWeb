/* Detalles Rossety · Cuenta: mostrar/ocultar contraseña */
(function () {
    document.addEventListener('click', function (e) {
        var b = e.target.closest('.js-eye');
        if (!b) return;
        var input = b.parentElement.querySelector('input');
        if (!input) return;
        var show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        b.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
        var i = b.querySelector('i'); if (i) i.className = 'ph ' + (show ? 'ph-eye-slash' : 'ph-eye');
    });
})();

/* Detalles Rossety · Mis pedidos: acordeón (un clic despliega o pliega el detalle del pedido) */
(function () {
    document.addEventListener('click', function (e) {
        var head = e.target.closest('.js-order-toggle');
        if (!head) return;
        var card = head.closest('.rs-order-card');
        var open = !card.classList.contains('is-open');
        card.classList.toggle('is-open', open);
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
})();

/* Detalles Rossety · Mis pedidos: detalle de lo comprado (el ojito de cada producto) */
(function () {
    var modal;
    var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var money = function (n) { return 'S/ ' + Number(n || 0).toFixed(2); };

    function build() {
        modal = document.createElement('div');
        modal.className = 'rs-pmodal';
        modal.hidden = true;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'rs-pmodal-title');
        document.body.appendChild(modal);
        modal.addEventListener('click', function (e) {
            if (e.target.closest('.js-pm-close') || e.target.classList.contains('rs-pmodal__overlay')) { close(); return; }
            var t = e.target.closest('.js-pm-thumb');
            if (t) {
                modal.querySelector('.js-pm-main').src = t.dataset.src;
                modal.querySelectorAll('.js-pm-thumb').forEach(function (x) { x.classList.toggle('is-active', x === t); });
            }
        });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    }

    function open(d) {
        if (!modal) build();
        var imgs = d.imagenes && d.imagenes.length ? d.imagenes : [];
        modal.innerHTML =
            '<div class="rs-pmodal__overlay"></div>' +
            '<div class="rs-pmodal__panel">' +
            '<header class="rs-pmodal__head"><h2 id="rs-pmodal-title"><i class="ph ph-info"></i>Detalles del producto</h2>' +
            '<button class="rs-pmodal__x js-pm-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button></header>' +
            '<div class="rs-pmodal__body">' +
            '<div class="rs-pmodal__media">' +
            (imgs.length ? '<div class="rs-pmodal__main"><img class="js-pm-main" src="' + esc(imgs[0]) + '" alt="' + esc(d.nombre) + '" /></div>' : '') +
            (imgs.length > 1 ? '<div class="rs-pmodal__thumbs">' + imgs.map(function (u, i) {
                return '<button class="rs-pmodal__thumb js-pm-thumb' + (i === 0 ? ' is-active' : '') + '" type="button" data-src="' + esc(u) + '"><img src="' + esc(u) + '" alt="" /></button>';
            }).join('') + '</div>' : '') +
            '</div>' +
            '<div class="rs-pmodal__info">' +
            '<h3 class="rs-pmodal__name">' + esc(d.nombre) + '</h3>' +
            (d.codigo ? '<p class="rs-pmodal__code"><i class="ph ph-barcode"></i>Modelo: <strong>' + esc(d.codigo) + '</strong></p>' : '') +
            '<div class="rs-pmodal__price"><strong>' + money(d.precio) + '</strong><span>Cantidad: ' + esc(d.cantidad) + ' · Subtotal: <b>' + money(d.subtotal) + '</b></span></div>' +
            (d.descripcion && d.descripcion.length ? '<h4>Incluye</h4><ul class="rs-pmodal__list">' + d.descripcion.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
            '<h4>Sobre tu pedido</h4><ul class="rs-pmodal__policy">' +
            '<li><i class="ph-fill ph-check-circle"></i>Atención personalizada por WhatsApp</li>' +
            '<li><i class="ph-fill ph-check-circle"></i>Pago por BCP o Yape con comprobante</li>' +
            '<li><i class="ph-fill ph-check-circle"></i>Entrega o recojo según la ubicación que elegiste</li>' +
            '<li><i class="ph-fill ph-check-circle"></i>Puedes consultar el estado cuando quieras</li></ul>' +
            (d.url ? '<a class="rs-btn rs-btn--ghost rs-btn--sm" href="' + esc(d.url) + '">Ver el producto en la tienda</a>' : '') +
            '</div></div></div>';
        modal.hidden = false;
        document.body.classList.add('rs-ubic-open');
        var x = modal.querySelector('.js-pm-close'); if (x) x.focus();
    }
    function close() { if (modal) modal.hidden = true; document.body.classList.remove('rs-ubic-open'); }

    document.addEventListener('click', function (e) {
        var b = e.target.closest('.js-order-eye');
        if (!b) return;
        e.preventDefault();
        try { open(JSON.parse(b.getAttribute('data-detalle'))); } catch (err) { /* sin detalle */ }
    });
})();

/* Preferencia de correo para pedidos ya registrados de esta cuenta. */
document.addEventListener('change', async function (event) {
    var input = event.target.closest('.js-order-notifica');
    if (!input) return;
    var enabled = input.checked, status = input.closest('.rs-order-card__inner').querySelector('.js-order-notifica-status');
    input.disabled = true;
    try {
        var response = await fetch('/mi-cuenta/pedidos/' + input.dataset.id + '/notificaciones', { method: 'PUT', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content }, body: JSON.stringify({ notificar_estado: enabled }) });
        var data = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || 'No se pudo guardar la preferencia.');
        status.textContent = data.message;
    } catch (e) { input.checked = !enabled; status.textContent = e.message; }
    finally { input.disabled = false; }
});
