/* Detalles Rossety · Ubicación de entrega («Enviar a» / Cambiar).
   La sede está en Relave. El cliente solicita envío a domicilio, recojo en tienda o envío por agencia.
   La elección se guarda en el navegador y la usan el header, el carrito y el checkout. */
(function () {
    var CFG = window.RS_ENVIO_CFG;
    var RS = window.RS;
    if (!CFG) return;
    RS = RS || (window.RS = {});

    var KEY = 'rossety_envio';
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

    function read() {
        var value = null;
        try { value = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* sin ubicación */ }
        var owner = window.RS_DIRECCION_USUARIO || null;
        if (value && value.userId != null && value.userId !== owner) value = null;
        var principal = window.RS_DIRECCION_PRINCIPAL;
        if (owner && principal && !(value && value.manual && value.userId === owner)) {
            return Object.assign({}, principal, { modo: 'delivery', guardada: true });
        }
        return value && value.modo ? value : null;
    }
    function write(v) { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, v, { userId: window.RS_DIRECCION_USUARIO || null, manual: true }))); } catch (e) { /* sin almacenamiento */ } }

    var envio = RS.envio = {
        cfg: CFG,
        get: read,
        set: function (v) { write(v); refresh(); },
        /** Texto corto para el header */
        label: function () {
            var e = read();
            if (!e) return 'Elige cómo recibirlo';
            if (e.guardada) return [e.distrito || e.provincia, e.departamento].filter(Boolean).join(', ');
            if (e.modo === 'delivery') return e.distrito ? [e.distrito, e.departamento].filter(Boolean).join(', ') : 'Domicilio por coordinar';
            if (e.modo === 'recojo') return 'Recojo en Rossety';
            return e.departamento ? (e.ciudad ? e.ciudad + ', ' : '') + e.departamento : 'Envío por agencia';
        },
        /** Texto para el resumen del pedido y el mensaje de WhatsApp */
        resumen: function () {
            var e = read();
            if (!e) return 'Entrega por coordinar';
            if (e.guardada) return [e.direccion, e.distrito, e.provincia, e.departamento].filter(Boolean).join(', ');
            if (e.modo === 'delivery') return 'Envío a domicilio por coordinar' + (e.distrito ? ': ' + [e.distrito, e.departamento].filter(Boolean).join(', ') : '');
            if (e.modo === 'recojo') return 'Recojo en tienda: ' + CFG.direccion;
            return 'Envío a ' + (e.ciudad ? e.ciudad + ', ' : '') + e.departamento + ' por agencia';
        },
        nota: function () {
            var e = read();
            if (!e) return 'Se coordina por WhatsApp';
            if (e.guardada) return 'Dirección principal · envío por confirmar';
            if (e.modo === 'delivery') return 'Cobertura y costo por confirmar por WhatsApp';
            if (e.modo === 'recojo') return 'Recojo en tienda · sin costo';
            return 'Por agencia · flete a cargo del cliente';
        }
    };

    function refresh() {
        document.querySelectorAll('.rs-location__text strong').forEach(function (el) { el.textContent = envio.label(); });
        document.querySelectorAll('.rs-summary__note').forEach(function (el) { el.textContent = envio.nota(); });
    }

    /* ── Modal ── */
    var modal;
    function build() {
        modal = document.createElement('div');
        modal.className = 'rs-ubic';
        modal.hidden = true;
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'rs-ubic-title');
        modal.innerHTML =
            '<div class="rs-ubic__overlay js-ubic-close"></div>' +
            '<div class="rs-ubic__panel">' +
            '<button class="rs-ubic__x js-ubic-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>' +
            '<h2 class="rs-ubic__title" id="rs-ubic-title">¿Cómo quieres recibir tu detalle?</h2>' +
            '<p class="rs-ubic__lead">Elige una modalidad. Completarás los datos y confirmarás el servicio al hacer tu pedido.</p>' +

            '<label class="rs-ubic__opt"><input type="radio" name="rs-ubic-modo" value="delivery" />' +
            '<span class="rs-ubic__box"><i class="ph ph-moped"></i><span><b>Envío a domicilio</b><small>Ingresa tu dirección al comprar. Confirmaremos cobertura, costo y fecha por WhatsApp.</small></span></span></label>' +

            '<label class="rs-ubic__opt"><input type="radio" name="rs-ubic-modo" value="recojo" />' +
            '<span class="rs-ubic__box"><i class="ph ph-storefront"></i><span><b>Recojo en Rossety</b><small>' + esc(CFG.direccion) + ' · ' + esc(CFG.horario) + '. No necesitas una dirección de envío.</small></span></span></label>' +

            '<label class="rs-ubic__opt"><input type="radio" name="rs-ubic-modo" value="nacional" />' +
            '<span class="rs-ubic__box"><i class="ph ph-package"></i><span><b>Envío por agencia</b><small>' + esc(CFG.nacional) + '</small></span></span>' +
            '<span class="rs-ubic__extra" data-for="nacional"><select class="rs-ubic__select js-ubic-depto" aria-label="Departamento">' +
            CFG.departamentos.map(function (d) { return '<option>' + esc(d) + '</option>'; }).join('') + '</select>' +
            '<input class="rs-ubic__select js-ubic-ciudad" type="text" placeholder="Provincia o ciudad (opcional)" aria-label="Ciudad" /></span></label>' +

            '<div class="rs-ubic__actions"><button class="rs-btn rs-btn--ghost rs-btn--sm js-ubic-close" type="button">Cancelar</button>' +
            '<button class="rs-btn rs-btn--primary rs-btn--sm js-ubic-save" type="button">Guardar modalidad</button></div>' +
            '</div>';
        document.body.appendChild(modal);
        var tipos = { delivery: 'domicilio', recojo: 'recojo', nacional: 'agencia' };
        modal.querySelectorAll('.rs-ubic__opt').forEach(function (o) {
            if (CFG.modalidades) o.hidden = CFG.modalidades.indexOf(tipos[o.querySelector('input').value]) < 0;
        });

        modal.addEventListener('click', function (e) {
            if (e.target.closest('.js-ubic-close')) { close(); return; }
            if (e.target.closest('.js-ubic-save')) { save(); }
        });
        modal.addEventListener('change', syncExtras);
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
    }

    function modo() { var r = $('input[name="rs-ubic-modo"]:checked', modal); return r ? r.value : ''; }
    function syncExtras() {
        var m = modo();
        modal.querySelectorAll('.rs-ubic__opt').forEach(function (o) { o.classList.toggle('is-on', o.querySelector('input').checked); });
        modal.querySelectorAll('.rs-ubic__extra').forEach(function (x) { x.hidden = x.dataset.for !== m; });
    }

    function open() {
        if (!modal) build();
        var primero = modal.querySelector('.rs-ubic__opt:not([hidden]) input');
        var e = read() || { modo: primero ? primero.value : '' };
        var r = $('input[name="rs-ubic-modo"][value="' + e.modo + '"]', modal);
        if (r && r.closest('.rs-ubic__opt').hidden) r = primero;
        if (r) r.checked = true;
        $('.js-ubic-depto', modal).value = e.departamento || 'Lima';
        $('.js-ubic-ciudad', modal).value = e.ciudad || '';
        syncExtras();
        modal.hidden = false;
        document.body.classList.add('rs-ubic-open');
        var first = $('input[name="rs-ubic-modo"]:checked', modal); if (first) first.focus();
    }
    function close() { if (modal) modal.hidden = true; document.body.classList.remove('rs-ubic-open'); }

    function save() {
        var m = modo();
        if (!m) return;
        var v = { modo: m };
        if (m === 'nacional') { v.departamento = $('.js-ubic-depto', modal).value; v.ciudad = $('.js-ubic-ciudad', modal).value.trim(); }
        write(v);
        refresh();
        close();
        document.dispatchEvent(new CustomEvent('rs:envio', { detail: v }));
    }

    document.addEventListener('click', function (e) {
        var b = e.target.closest('.js-ubic-open, .rs-location__btn');
        if (!b) return;
        e.preventDefault();
        open();
    });
    window.addEventListener('storage', function (e) { if (e.key === KEY) refresh(); });
    document.addEventListener('rs:cart', refresh);
    refresh();
    document.dispatchEvent(new CustomEvent('rs:envio', { detail: read() }));
})();
