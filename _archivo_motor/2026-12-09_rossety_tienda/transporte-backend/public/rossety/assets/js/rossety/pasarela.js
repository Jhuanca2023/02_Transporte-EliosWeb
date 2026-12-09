/* Detalles Rossety · Pasarela de pago: Perfil ▸ Entrega ▸ Pago como acordeón.
   Paso completado = resumen + lápiz para editarlo (al editar, los demás se pliegan). Incluye modal de dirección (2 pasos con mapa),
   dedicatoria con sugerencias y métodos de pago configurables desde el admin (Tienda Virtual ▸ Checkout).
   El costo de envío, la fecha y el método de pago se vuelven a validar en el servidor al registrar el pedido. */
(function () {
    var RS = window.RS, RP = window.RP, UB = window.ROSSETY_UBIGEO, root = document.querySelector('.js-checkout');
    if (!RS || !RS.cart || !root || !RP || !UB) return;

    var STEPS = ['perfil', 'entrega', 'pago'];
    var KEY = 'rp_state';
    var MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    var CFG = RP.cfg || {};
    var DED_MAX = parseInt(CFG.dedicatoria_max, 10) || 240;

    var $ = function (s, r) { return (r || root).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
    var esc = RS.esc, money = RS.money;
    var token = function () { var m = document.querySelector('meta[name="csrf-token"]'); return m ? m.getAttribute('content') : ''; };

    /* ---------- Estado (se conserva mientras dura la pestaña) ---------- */
    var state = { perfil: {}, dir: null, modo: 'domicilio', opcionId: 0, franjaId: 0, fecha: '', pago: '', ded: null, transportista: '', agencia: '', done: {}, step: 'perfil' };
    var stateOwner = RP.usuario ? RP.usuario.id : null;
    try { var saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (saved && saved.owner === stateOwner) { state = Object.assign(state, saved); state.step = 'perfil'; state.done = {}; } } catch (e) { /* sin almacenamiento */ }
    function persist() { try { sessionStorage.setItem(KEY, JSON.stringify({ owner: stateOwner, perfil: state.perfil, dir: state.dir, modo: state.modo, opcionId: state.opcionId, franjaId: state.franjaId, fecha: state.fecha, pago: state.pago, ded: state.ded, transportista: state.transportista, agencia: state.agencia })); } catch (e) { /* sin almacenamiento */ } }

    if (RP.usuario) {
        var u = RP.usuario, p0 = state.perfil;
        p0.correo = p0.correo || u.correo; p0.nombre = p0.nombre || u.nombre; p0.apellidos = p0.apellidos || u.apellidos; p0.telefono = p0.telefono || u.telefono;
    }

    /* ---------- Utilidades ---------- */
    function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
    function match(list, valor) {
        if (!list || !valor) return '';
        var n = norm(valor);
        for (var i = 0; i < list.length; i++) { if (norm(list[i]) === n) return list[i]; }
        return '';
    }
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
    function fromYmd(s) { var a = String(s).split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
    function fechaLarga(s) { var d = fromYmd(s); return d.getDate() + ' de ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); }
    function fechaCorta(s) { var d = fromYmd(s); return d.getDate() + ' de ' + MESES[d.getMonth()].toLowerCase(); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

    function dirLinea(d) {
        if (!d) return '';
        if (d.libre) return d.calle;
        return d.calle + ' ' + (d.sinNumero ? 'S/N' : d.numero) + (d.piso ? ', ' + d.piso : '');
    }
    function dirUbic(d) { return d ? [d.distrito, d.provincia, d.departamento].filter(Boolean).join(', ') : ''; }

    /* ---------- Resumen / totales ---------- */
    function opcionSel() {
        var o = opcionesDe(state.modo).find(function (x) { return x.id === state.opcionId; });
        return state.modo === 'recojo' || (state.dir && !(state.modo === 'domicilio' && state.dir.agencia)) ? o || null : null;
    }
    function costoOpcion(o) {
        if (!o) return null;
        var c = parseFloat(o.costo) || 0;
        if (o.gratis_desde != null && o.gratis_desde !== '' && RS.cart.subtotal() >= parseFloat(o.gratis_desde)) c = 0;
        return c;
    }
    function textoCosto(o) {
        var c = costoOpcion(o);
        if (c == null) return 'Por definir';
        if (c > 0) return money(c);
        return (o.nota_costo || '').trim() ? o.nota_costo : 'Gratis';
    }
    function totalFinal() { return RS.cart.total() + (costoOpcion(opcionSel()) || 0); }

    function renderResumen() {
        var lines = RS.cart.lines(), has = lines.length > 0;
        $('.js-no-items').hidden = has;
        $('.js-has-items').hidden = !has;
        $('.js-items').innerHTML = lines.map(function (l) {
            return '<div class="rp-item"><img src="' + l.p.imagen + '" alt="" /><div><span class="rp-item__name">' + esc(l.p.nombre) + '</span>' + (l.color ? '<small>Color: ' + esc(l.color.nombre) + '</small>' : '') +
                '<span class="rp-item__meta">' + money(l.total) + (l.qty > 1 ? ' <small>· ' + l.qty + ' unid.</small>' : '') + '</span></div></div>';
        }).join('');
        $('.js-sub').textContent = money(RS.cart.subtotal());
        $('.js-disc-row').hidden = !RS.cart.coupon();
        $('.js-disc').textContent = '- ' + money(RS.cart.discount());
        $('.js-coupon-code').textContent = RS.cart.coupon();
        $('.js-ship').textContent = textoCosto(opcionSel());
        $('.js-total').textContent = money(totalFinal());
        var entregaElegida = opcionSel();
        $('.js-total-envio-nota').hidden = state.modo === 'recojo' || (entregaElegida && !(costoOpcion(entregaElegida) === 0 && (entregaElegida.nota_costo || '').trim()));
        var cbtn = $('.js-coupon button');
        if (cbtn) { cbtn.textContent = RS.cart.coupon() ? 'Quitar' : 'Aplicar';
        $('.js-coupon input').value = RS.cart.coupon(); }
        renderDed();
        renderMetodos(true);
    }

    /* ---------- Acordeón ---------- */
    function summaryHTML(step) {
        var p = state.perfil, h = '';
        if (step === 'perfil') {
            h = '<p>' + esc((p.nombre || '') + ' ' + (p.apellidos || '')) + '</p><p>' + esc(p.correo || '') + '</p><p>' + esc(p.telefono || '') + '</p>';
        } else if (step === 'entrega') {
            var o = opcionSel();
            h = '<p>' + (state.modo === 'recojo' ? 'Recojo en Rossety' : state.modo === 'agencia' ? 'Envío por agencia' : 'Envío a domicilio') + '</p>' +
                '<p>' + esc(state.modo === 'recojo' ? RP.sede.direccion : state.modo === 'agencia' ? dirUbic(state.dir) : dirLinea(state.dir) + ', ' + (state.dir ? state.dir.provincia : '')) + '</p>' +
                '<p>' + (state.modo === 'agencia' ? 'Despacho solicitado: ' : state.modo === 'recojo' ? 'Recojo solicitado: ' : 'Entrega solicitada: ') + fechaCorta(state.fecha) + (state.franjaId && o ? ' · ' + esc(franjaTxt(o, state.franjaId)) : '') + '</p>';
        } else if (step === 'pago') {
            var m = RP.metodos.filter(function (x) { return x.codigo === state.pago; })[0];
            h = m ? '<p>' + esc(m.nombre) + '</p>' : '';
        }
        return h;
    }
    function franjaTxt(o, id) { var f = (o.franjas || []).filter(function (x) { return x.id === id; })[0]; return f ? f.etiqueta : ''; }

    function setStep(name, noScroll) {
        state.step = name;
        var idx = STEPS.indexOf(name);
        $$('.rp-step').forEach(function (sec) {
            var s = sec.getAttribute('data-step'), i = STEPS.indexOf(s);
            var open = i === idx, done = i < idx && state.done[s];
            sec.classList.toggle('rp-step--open', open);
            sec.classList.toggle('rp-step--done', done);
            sec.classList.toggle('rp-step--pending', !open && !done);
            sec.querySelector('.rp-step__head').setAttribute('aria-expanded', open ? 'true' : 'false');
            sec.querySelector('.js-sum').innerHTML = done ? summaryHTML(s) : '';
        });
        $$('.js-nav .rp-nav__item', document).forEach(function (li) {
            var i = STEPS.indexOf(li.getAttribute('data-step'));
            li.classList.toggle('rp-nav__item--active', i === idx);
            li.classList.toggle('rp-nav__item--done', i < idx && !!state.done[STEPS[i]]);
        });
        if (name === 'entrega') renderEntrega();
        if (name === 'pago') renderMetodos();
        if (!noScroll) {
            var sec = $('.rp-step[data-step="' + name + '"]');
            setTimeout(function () { var y = sec.getBoundingClientRect().top + window.pageYOffset - 84; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); }, 60);
        }
    }

    root.addEventListener('click', function (e) {
        var head = e.target.closest('.js-edit');
        if (head) {
            var s = head.closest('.rp-step').getAttribute('data-step');
            if (STEPS.indexOf(s) < STEPS.indexOf(state.step) && state.done[s]) setStep(s);
        }
    });
    root.addEventListener('keydown', function (e) {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('js-edit')) { e.preventDefault(); e.target.click(); }
    });

    /* ---------- ① PERFIL ---------- */
    var fPerfil = $('.js-form-perfil');
    function setErr(input, msg) { var f = input.closest('.rp-field'); f.classList.add('rp-field--bad'); var m = f.querySelector('.rp-err'); if (m) m.textContent = msg; }
    function clearErr(input) { var f = input.closest('.rp-field'); if (f) f.classList.remove('rp-field--bad'); }
    function limpiarTel(v) { var t = String(v).replace(/[\s\-().]/g, ''); if (/^\+?51\d{9}$/.test(t)) t = t.replace(/^\+?51/, ''); return t; }

    function fillPerfil() {
        var p = state.perfil, f = fPerfil.elements;
        ['correo', 'nombre', 'apellidos', 'tipoDoc', 'documento', 'telefono', 'ruc', 'razon'].forEach(function (k) { if (p[k] != null) f[k].value = p[k]; });
        if (p.comprobante) { $$('input[name="comprobante"]', fPerfil).forEach(function (r) { r.checked = r.value === p.comprobante; }); }
        f.notifica.checked = !!p.notifica;
        syncComprobante();
    }
    function syncComprobante() {
        var fac = fPerfil.elements.comprobante.value === 'Factura';
        $$('.rp-seg__opt', fPerfil).forEach(function (o) { o.classList.toggle('rp-seg__opt--on', o.querySelector('input').checked); });
        $('.js-factura').hidden = !fac;
    }
    fPerfil.addEventListener('change', function (e) { if (e.target.name === 'comprobante') syncComprobante(); });
    fPerfil.addEventListener('input', function (e) { if (e.target.closest('.rp-field')) clearErr(e.target); });

    function validarPerfil() {
        var f = fPerfil.elements, ok = true, first = null;
        function bad(i, m) { setErr(i, m); ok = false; first = first || i; }
        var v = function (n) { return f[n].value.trim(); };
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('correo'))) bad(f.correo, 'Ingresa un correo válido.');
        if (!v('nombre')) bad(f.nombre, 'Ingresa tu nombre.');
        if (!v('apellidos')) bad(f.apellidos, 'Ingresa tus apellidos.');
        var tipo = f.tipoDoc.value, doc = v('documento');
        if (tipo === 'DNI' ? !/^\d{8}$/.test(doc) : !/^[A-Za-z0-9]{6,12}$/.test(doc)) bad(f.documento, tipo === 'DNI' ? 'El DNI tiene 8 dígitos.' : 'Ingresa un documento válido.');
        if (!/^9\d{8}$/.test(limpiarTel(v('telefono')))) bad(f.telefono, 'Ingresa un celular de 9 dígitos (9XXXXXXXX).');
        if (f.comprobante.value === 'Factura') {
            if (!/^(10|15|17|20)\d{9}$/.test(v('ruc'))) bad(f.ruc, 'Ingresa un RUC válido de 11 dígitos.');
            if (!v('razon')) bad(f.razon, 'Ingresa la razón social.');
        }
        if (first) first.focus();
        return ok;
    }
    fPerfil.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validarPerfil()) return;
        var f = fPerfil.elements;
        if (RS.cart.couponEmail() && RS.cart.couponEmail() !== f.correo.value.trim().toLowerCase()) RS.cart.removeCoupon();
        state.perfil = {
            correo: f.correo.value.trim(), nombre: f.nombre.value.trim(), apellidos: f.apellidos.value.trim(), tipoDoc: f.tipoDoc.value, documento: f.documento.value.trim(),
            telefono: limpiarTel(f.telefono.value), comprobante: f.comprobante.value, ruc: f.ruc.value.trim(), razon: f.razon.value.trim(), notifica: f.notifica.checked
        };
        state.done.perfil = true;
        persist();
        setStep('entrega');
    });

    /* ---------- ② ENTREGA ---------- */
    var selFecha = $('.js-fecha');
    function fechasDisponibles() {
        var out = [], d = new Date(); d.setHours(0, 0, 0, 0);
        d.setDate(d.getDate() + (parseInt(CFG.dias_minimos, 10) || 0));
        var n = parseInt(CFG.dias_visibles, 10) || 14;
        for (var i = 0; i < n; i++) {
            var c = new Date(d.getTime()); c.setDate(c.getDate() + i);
            if (CFG.entrega_domingos !== 'S' && c.getDay() === 0) continue;
            out.push(ymd(c));
        }
        return out;
    }
    function opcionesDe(modo) {
        return RP.opciones.filter(function (o) { return o.tipo === modo; });
    }
    function ajustarOpcion() {
        var list = opcionesDe(state.modo);
        var cur = list.filter(function (o) { return o.id === state.opcionId; })[0];
        if (!cur) { cur = list[0] || null; state.opcionId = cur ? cur.id : 0; }
        if (cur) {
            var okF = (cur.franjas || []).some(function (f) { return f.id === state.franjaId; });
            if (!okF) state.franjaId = cur.franjas && cur.franjas.length ? cur.franjas[0].id : 0;
        } else { state.franjaId = 0; }
    }

    function renderEntrega() {
        var disponibles = RP.opciones.map(function (o) { return o.tipo; });
        if (disponibles.indexOf(state.modo) < 0) state.modo = disponibles[0] || 'domicilio';
        var recojo = state.modo === 'recojo', agencia = state.modo === 'agencia';
        $('.js-delivery-label').textContent = 'Envío a domicilio';
        // direcciones guardadas
        var sav = RP.direcciones || [];
        $('.js-saved').hidden = recojo || !sav.length;
        $('.rp-saved__label').textContent = agencia ? 'Usar el destino de una dirección guardada' : 'Usar una dirección guardada';
        if (sav.length) {
            var cur = state.dir && state.dir.guardadaId ? state.dir.guardadaId : '';
            $('.js-saved-sel').innerHTML = '<option value="">Escribir otra dirección…</option>' + sav.map(function (d) {
                return '<option value="' + d.id + '"' + (String(d.id) === String(cur) ? ' selected' : '') + '>' + esc(d.alias) + ' · ' + esc(agencia ? [d.distrito, d.provincia, d.departamento].filter(Boolean).join(', ') : d.direccion + ', ' + d.distrito) + (d.es_principal ? ' (principal)' : '') + '</option>';
            }).join('');
        }
        // dirección
        var d = state.dir;
        $('.js-addr-txt').innerHTML = recojo
            ? '<strong>' + esc(RP.sede.direccion) + '</strong><span class="rp-muted">' + esc(RP.sede.horario) + '</span>'
            : agencia && d ? '<strong>Destino: ' + esc(dirUbic(d)) + '</strong>' : d
            ? '<strong>' + esc(dirLinea(d)) + '</strong><span class="rp-muted">' + esc(dirUbic(d)) + '</span>'
            : '<span class="rp-muted">' + (agencia ? 'Elige la ciudad de destino' : 'Agrega la dirección donde deseas recibir tu pedido') + '</span>';
        $('.js-addr-open').hidden = recojo;
        $('.js-addr-open').textContent = d ? 'Cambiar' : agencia ? 'Elegir destino' : 'Agregar';
        $('.js-agencia-fields').hidden = !agencia;
        $('.js-agencia-nota').hidden = !agencia;
        $('.js-transportista').value = state.transportista || '';
        $('.js-agencia').value = state.agencia || '';
        $('.js-delivery-cobertura').hidden = recojo || agencia;
        $('.js-delivery-cobertura').textContent = 'Ingresa tu dirección. Confirmaremos la cobertura, el costo y la fecha por WhatsApp antes de preparar el envío.';
        // fecha
        var fechas = fechasDisponibles();
        if (fechas.indexOf(state.fecha) < 0) state.fecha = fechas[0] || '';
        selFecha.innerHTML = fechas.map(function (f) { return '<option value="' + f + '"' + (f === state.fecha ? ' selected' : '') + '>' + fechaLarga(f) + '</option>'; }).join('');
        selFecha.setAttribute('aria-label', recojo ? 'Fecha de recojo solicitada' : agencia ? 'Fecha de despacho solicitada' : 'Fecha de entrega solicitada');
        // modalidades
        $$('.rp-mode', $('.js-modes')).forEach(function (m) {
            var r = m.querySelector('input'); r.checked = r.value === state.modo;
            m.hidden = disponibles.indexOf(r.value) < 0;
            m.classList.toggle('rp-mode--on', r.checked);
        });
        ajustarOpcion();
        renderOpciones();
        if (RS.envio && RS.envio.set) {
            var preferencia = { modo: recojo ? 'recojo' : agencia ? 'nacional' : 'delivery' };
            if (!recojo && d) Object.assign(preferencia, { departamento: d.departamento, provincia: d.provincia, distrito: d.distrito, ciudad: d.provincia });
            RS.envio.set(preferencia);
        }
        persist();
    }

    function renderOpciones() {
        var box = $('.js-opts'), list = opcionesDe(state.modo);
        $('.js-ship-err').hidden = true;
        if (state.modo !== 'recojo' && (!state.dir || (state.modo === 'domicilio' && state.dir.agencia))) {
            var agencia = state.modo === 'agencia';
            box.innerHTML = '<div class="rp-noshop"><strong>' + (agencia ? 'Elige la ciudad de destino' : 'Agrega tu dirección de entrega') + '</strong><p>' + (agencia ? 'Con estos datos coordinaremos el recojo en agencia y el flete.' : 'La necesitamos para coordinar la cobertura y el costo por WhatsApp.') + '</p>' +
                '<div class="rp-noshop__acts"><button class="rp-btn rp-btn--primary js-addr-open" type="button">' + (agencia ? 'Elegir destino' : 'Agregar dirección') + '</button></div></div>';
            renderResumen();
            return;
        }
        if (!list.length) {
            box.innerHTML = state.modo === 'recojo'
                ? '<div class="rp-noshop"><strong>El recojo en Rossety no está disponible ahora</strong><p>Elige otra modalidad de entrega.</p></div>'
                : '<div class="rp-noshop"><strong>Esta modalidad no está disponible ahora</strong><p>Elige otra modalidad para coordinar tu pedido.</p></div>';
            renderResumen();
            return;
        }
        var h = '<h3 class="rp-opts__title">' + (state.modo === 'agencia' ? 'Despacho' : state.modo === 'recojo' ? 'Recojo' : 'Entrega') + ' solicitado para el ' + fechaCorta(state.fecha) + '</h3><p class="rp-opts__sub">Confirmaremos la disponibilidad al atender tu pedido.</p>';
        list.forEach(function (o) {
            var on = o.id === state.opcionId;
            var precio = textoCosto(o);
            var extra = (o.gratis_desde != null && o.gratis_desde !== '' && !(costoOpcion(o) === 0 && parseFloat(o.costo) > 0)) ? ' · Gratis desde ' + money(o.gratis_desde) : '';
            h += '<label class="rp-opt' + (on ? ' rp-opt--on' : '') + '"><input type="radio" name="opcion" value="' + o.id + '"' + (on ? ' checked' : '') + ' /><i class="rp-opt__dot"></i>' +
                '<span><span class="rp-opt__name">' + esc(o.nombre) + '</span><span class="rp-opt__price">' + esc(precio) + esc(extra) + '</span>' +
                (o.descripcion ? '<span class="rp-opt__desc">' + esc(o.descripcion) + '</span>' : '') + '</span>';
            if (on && o.franjas && o.franjas.length) {
                h += '<span class="rp-opt__slot"><select class="js-franja" aria-label="Horario de entrega">' + o.franjas.map(function (f) {
                    return '<option value="' + f.id + '"' + (f.id === state.franjaId ? ' selected' : '') + '>' + esc(f.etiqueta) + '</option>';
                }).join('') + '</select></span>';
            }
            h += '</label>';
        });
        box.innerHTML = h;
        renderResumen();
    }

    // eventos del paso de entrega
    $('.js-modes').addEventListener('change', function (e) {
        if (e.target.name !== 'modo') return;
        state.modo = e.target.value;
        state.done.entrega = false;
        renderEntrega();
    });
    $('.js-transportista').addEventListener('change', function () { state.transportista = this.value; persist(); });
    $('.js-agencia').addEventListener('input', function () { state.agencia = this.value.trim(); persist(); });
    selFecha.addEventListener('change', function () { state.fecha = selFecha.value; renderOpciones(); persist(); });
    $('.js-opts').addEventListener('change', function (e) {
        if (e.target.name === 'opcion') {
            state.opcionId = parseInt(e.target.value, 10);
            state.franjaId = 0;
            ajustarOpcion();
            renderOpciones();
            persist();
        } else if (e.target.classList.contains('js-franja')) {
            state.franjaId = parseInt(e.target.value, 10);
            persist();
        }
    });
    $('.js-opts').addEventListener('click', function (e) {
        if (e.target.closest('.js-try-ship')) { state.modo = 'domicilio'; renderEntrega(); }
    });
    function aplicarDireccionGuardada(d) {
        if (!d) return;
        state.dir = {
            departamento: match(UB.departamentos, d.departamento) || d.departamento, provincia: d.provincia, distrito: d.distrito,
            calle: d.direccion, numero: '', sinNumero: true, libre: true, piso: '', referencia: d.referencia || '',
            destinatario: d.nombre_destinatario || '', telefonoDest: d.telefono || '', guardadaId: d.id
        };
        persist(); renderEntrega();
    }
    $('.js-saved-sel').addEventListener('change', function(e) { var d = (RP.direcciones || []).find(function(x) { return String(x.id) === e.target.value; }); if (d) aplicarDireccionGuardada(d); else abrirDireccion(); });
    $('.js-go-pago').addEventListener('click', function () {
        var err = $('.js-ship-err'), o = opcionSel(), msg = '';
        if (state.modo !== 'recojo' && (!state.dir || (state.modo === 'domicilio' && state.dir.agencia))) msg = state.modo === 'agencia' ? 'Elige la ciudad de destino para continuar.' : 'Agrega tu dirección de entrega para continuar.';
        else if (!state.fecha) msg = 'Elige la fecha de entrega.';
        else if (!o) msg = 'Elige una opción de entrega disponible.';
        else if (o.franjas && o.franjas.length && !state.franjaId) msg = 'Elige un horario de entrega.';
        if (msg) { err.textContent = msg; err.hidden = false; return; }
        err.hidden = true;
        state.done.entrega = true;
        persist();
        setStep('pago');
    });

    /* ---------- ③ PAGO ---------- */
    var BRAND_TXT = { visa: 'VISA', maestro: '', mastercard: '', amex: 'AMERICAN EXPRESS', diners: 'D', pagoefectivo: 'PagoEfectivo', yape: 'Yape' };
    function instrucciones(m) {
        var c = RP.cuentas || {};
        return String(m.instrucciones || '')
            .replace(/\{total\}/g, money(totalFinal()))
            .replace(/\{(yape|bcp)_(numero|titular)\}/g, function (_, a, b) { return c[a + '_' + b] || '—'; });
    }
    function renderMetodos(soloTextos) {
        var box = $('.js-pays');
        if (soloTextos && !box.children.length) return;
        if (!RP.metodos.some(function (m) { return m.codigo === state.pago; })) state.pago = '';
        $('.js-whatsapp-nota').hidden = state.pago !== 'whatsapp';
        $('.js-finish').textContent = state.pago === 'whatsapp' ? 'Registrar pedido y abrir WhatsApp' : 'Finalizar compra';
        box.innerHTML = RP.metodos.map(function (m) {
            var on = m.codigo === state.pago;
            var marcas = String(m.marcas || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean).map(function (b) { return '<span class="rp-brand rp-brand--' + esc(b) + '">' + esc(BRAND_TXT[b] != null ? BRAND_TXT[b] : b) + '</span>'; }).join('');
            return '<label class="rp-pay' + (on ? ' rp-pay--on' : '') + '"><input type="radio" name="pago" value="' + esc(m.codigo) + '"' + (on ? ' checked' : '') + ' />' +
                '<div class="rp-pay__row"><i class="rp-pay__dot"></i><span class="rp-pay__name">' + esc(m.nombre) + (m.descripcion ? '<small>' + esc(m.descripcion) + '</small>' : '') + '</span><span class="rp-pay__brands">' + marcas + '</span></div>' +
                '<div class="rp-pay__more"><p>' + esc(instrucciones(m)) + '</p><p><strong>Pago al contado - ' + money(totalFinal()) + '</strong></p></div></label>';
        }).join('') || '<p class="rp-muted">No hay métodos de pago disponibles por ahora. Escríbenos por WhatsApp.</p>';
        $('.js-finish').disabled = !state.pago;
    }
    $('.js-pays').addEventListener('change', function (e) {
        if (e.target.name !== 'pago') return;
        state.pago = e.target.value;
        $('.js-pay-err').hidden = true;
        renderMetodos();
        persist();
    });

    /* ---------- Cupón ---------- */
    if ($('.js-coupon')) $('.js-coupon').addEventListener('submit', async function (e) {
        e.preventDefault();
        var msg = $('.js-coupon-msg'), input = $('.js-coupon input');
        if (RS.cart.coupon()) { RS.cart.removeCoupon(); msg.hidden = true; renderResumen(); return; }
        var code = input.value.trim();
        if (!code) { msg.textContent = 'Escribe tu código de cupón.'; msg.className = 'rp-coupon__msg rp-coupon__msg--bad'; msg.hidden = false; return; }
        var btn=$('.js-coupon button'); btn.disabled=true;
        var ok = await RS.cart.applyCoupon(code,state.perfil.correo); btn.disabled=false;
        msg.textContent = ok ? '¡Cupón personal aplicado!' : RS.cart.couponError;
        msg.className = 'rp-coupon__msg rp-coupon__msg--' + (ok ? 'ok' : 'bad');
        msg.hidden = false;
        renderResumen();
    });
    document.addEventListener('rs:cart', renderResumen);

    /* ---------- Dedicatoria ---------- */
    var dedBox = $('.js-ded');
    var modalDed = document.querySelector('.js-ded-modal');
    function renderDed() {
        if (CFG.dedicatoria_activa === 'N' || !RP.ocasiones.length) { dedBox.hidden = true; return; }
        dedBox.hidden = false;
        var d = state.ded;
        dedBox.innerHTML = d
            ? '<div class="rp-ded__box"><span class="rp-ded__ico"><i class="ph-fill ph-envelope-simple"></i></span><div class="rp-ded__txt"><span class="rp-ded__tag">' + esc(d.ocasion) + '</span><p class="rp-ded__prev">' + esc(d.texto) + '</p></div>' +
              '<button class="rp-ded__btn js-ded-open" type="button">Editar</button><button class="rp-ded__del js-ded-del" type="button" aria-label="Quitar dedicatoria"><i class="ph ph-trash"></i></button></div>'
            : '<div class="rp-ded__box"><span class="rp-ded__ico"><i class="ph-fill ph-envelope-simple"></i></span><div class="rp-ded__txt"><p>¿Deseas agregar una dedicatoria?</p></div><button class="rp-ded__btn js-ded-open" type="button">Agregar</button></div>';
    }
    var editor = $('.js-editor', modalDed), selOcc = $('.js-occ', modalDed), sugBox = $('.js-sug', modalDed), btnOk = $('.js-ded-ok', modalDed), lastHTML = '';
    var ALIGNS = ['left', 'center', 'right', 'justify'], alignIdx = 0;

    function cleanNode(node) {
        var out = '';
        Array.prototype.forEach.call(node.childNodes, function (n) {
            if (n.nodeType === 3) { out += esc(n.nodeValue); return; }
            if (n.nodeType !== 1) return;
            var t = n.tagName.toLowerCase(), inner = cleanNode(n);
            if (t === 'br') out += '<br>';
            else if (t === 'b' || t === 'strong') out += '<b>' + inner + '</b>';
            else if (t === 'i' || t === 'em') out += '<i>' + inner + '</i>';
            else if (t === 'u') out += '<u>' + inner + '</u>';
            else if (t === 's' || t === 'strike' || t === 'del') out += '<s>' + inner + '</s>';
            else if (t === 'div' || t === 'p') { var a = n.style.textAlign; out += '<div' + (ALIGNS.indexOf(a) > 0 ? ' style="text-align:' + a + '"' : '') + '>' + inner + '</div>'; }
            else out += inner;
        });
        return out;
    }
    function dedTexto() { return editor.innerText.replace(/ /g, ' ').trim(); }
    function actualizarContador() {
        var len = editor.innerText.replace(/\n$/, '').length;
        $('.js-left', modalDed).textContent = Math.max(0, DED_MAX - len);
        btnOk.disabled = dedTexto().length === 0;
    }
    function renderSugerencias() {
        var oc = RP.ocasiones.filter(function (o) { return String(o.id) === selOcc.value; })[0];
        var list = oc ? oc.sugerencias : [];
        var actual = dedTexto();
        sugBox.innerHTML = list.length ? list.map(function (s) {
            return '<button class="rp-sug__item' + (s.texto === actual ? ' rp-sug__item--on' : '') + '" type="button" data-t="' + esc(s.texto) + '">' + esc(s.texto) + '</button>';
        }).join('') : '<p class="rp-sug__none">No hay sugerencias para esta ocasión.</p>';
    }
    function abrirDed() {
        selOcc.innerHTML = RP.ocasiones.map(function (o) { return '<option value="' + o.id + '">' + esc(o.nombre) + '</option>'; }).join('');
        if (state.ded) { selOcc.value = String(state.ded.ocasionId); editor.innerHTML = state.ded.html; } else { editor.innerHTML = ''; }
        lastHTML = editor.innerHTML;
        renderSugerencias();
        actualizarContador();
        modalDed.hidden = false;
        document.body.classList.add('rs-no-scroll');
        editor.focus();
    }
    function cerrarDed() { modalDed.hidden = true; document.body.classList.remove('rs-no-scroll'); }

    editor.addEventListener('input', function () {
        if (editor.innerText.replace(/\n$/, '').length > DED_MAX) { editor.innerHTML = lastHTML; var r = document.createRange(); r.selectNodeContents(editor); r.collapse(false); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } else { lastHTML = editor.innerHTML; }
        actualizarContador();
        renderSugerencias();
    });
    editor.addEventListener('paste', function (e) {
        e.preventDefault();
        var t = (e.clipboardData || window.clipboardData).getData('text/plain') || '';
        var libre = DED_MAX - editor.innerText.replace(/\n$/, '').length;
        if (libre > 0) document.execCommand('insertText', false, t.slice(0, libre));
    });
    selOcc.addEventListener('change', renderSugerencias);
    sugBox.addEventListener('click', function (e) {
        var b = e.target.closest('.rp-sug__item');
        if (!b) return;
        editor.textContent = b.getAttribute('data-t').slice(0, DED_MAX);
        lastHTML = editor.innerHTML;
        actualizarContador();
        renderSugerencias();
        editor.focus();
    });
    $$('.rp-tools button', modalDed).forEach(function (b) {
        b.addEventListener('mousedown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () {
            editor.focus();
            if (b.classList.contains('js-align')) {
                alignIdx = (alignIdx + 1) % ALIGNS.length;
                document.execCommand(['justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull'][alignIdx]);
                b.querySelector('i').className = 'ph ph-text-align-' + ALIGNS[alignIdx];
            } else {
                document.execCommand(b.getAttribute('data-cmd'));
            }
            lastHTML = editor.innerHTML;
        });
    });
    btnOk.addEventListener('click', function () {
        var oc = RP.ocasiones.filter(function (o) { return String(o.id) === selOcc.value; })[0];
        state.ded = { ocasionId: oc ? oc.id : 0, ocasion: oc ? oc.nombre : 'Dedicatoria', html: cleanNode(editor), texto: dedTexto().slice(0, DED_MAX) };
        persist();
        cerrarDed();
        renderDed();
    });
    modalDed.addEventListener('click', function (e) { if (e.target.closest('.js-ded-close')) cerrarDed(); });
    dedBox.addEventListener('click', function (e) {
        if (e.target.closest('.js-ded-open')) abrirDed();
        if (e.target.closest('.js-ded-del')) { state.ded = null; persist(); renderDed(); }
    });

    /* ---------- Modal de dirección (2 pasos) ---------- */
    var modalAddr = document.querySelector('.js-addr-modal'), fAddr = $('.js-addr-form', modalAddr);
    var pane1 = $('.js-addr-p1', modalAddr), pane2 = $('.js-addr-p2', modalAddr);
    var btnNext = $('.js-addr-next', modalAddr), btnCancel = $('.js-addr-cancel', modalAddr), stepLbl = $('.js-addr-step', modalAddr);
    var addrStep = 1, map = null, marker = null, pos = null;
    var A = function (n) { return fAddr.elements[n]; };

    function fillSel(sel, list, ph) { sel.innerHTML = '<option value="">' + ph + '</option>' + list.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join(''); }
    function provList() {
        var u = UB.ubicaciones[A('departamento').value]; return u ? Object.keys(u) : [];
    }
    function distList() {
        var u = UB.ubicaciones[A('departamento').value], distritos = u && u[A('provincia').value] ? u[A('provincia').value] : [];
        return distritos;
    }
    function syncUbic(prov, dist) {
        fillSel(A('provincia'), provList(), A('departamento').value ? 'Seleccione una provincia' : 'Primero elige el departamento');
        A('provincia').disabled = !A('departamento').value;
        A('provincia').value = match(provList(), prov);
        fillSel(A('distrito'), distList(), A('provincia').value ? 'Seleccione un distrito' : 'Primero elige la provincia');
        A('distrito').disabled = !A('provincia').value;
        A('distrito').value = match(distList(), dist);
    }
    fillSel(A('departamento'), UB.departamentos, 'Seleccione un departamento');
    A('departamento').addEventListener('change', function () { syncUbic('', ''); });
    A('provincia').addEventListener('change', function () { syncUbic(A('provincia').value, ''); });
    A('sinNumero').addEventListener('change', function () { A('numero').disabled = A('sinNumero').checked; if (A('sinNumero').checked) { A('numero').value = ''; clearErr(A('numero')); } });
    A('guardar').addEventListener('change', function () { $('.js-alias-wrap', modalAddr).hidden = !A('guardar').checked; });
    A('otroDestinatario').addEventListener('change', function () {
        $('.js-destinatario-fields', modalAddr).hidden = !this.checked;
        if (!this.checked) {
            A('destinatario').value = ((state.perfil.nombre || '') + ' ' + (state.perfil.apellidos || '')).trim();
            A('telefonoDest').value = state.perfil.telefono || '';
        }
    });
    fAddr.addEventListener('input', function (e) { if (e.target.closest('.rp-field')) clearErr(e.target); });
    fAddr.addEventListener('change', function (e) { if (e.target.closest('.rp-field')) clearErr(e.target); });

    function headerLoc() {
        if (RS.envio) return RS.envio.get() || {};
        try {
            var h = JSON.parse(localStorage.getItem('rossety_envio') || 'null') || {};
            return h.userId != null && h.userId !== stateOwner ? {} : h;
        } catch (e) { return {}; }
    }
    function aplicarPreferencia(h) {
        if (!h || !h.modo) return;
        var nuevoModo = h.modo === 'recojo' ? 'recojo' : h.modo === 'nacional' ? 'agencia' : 'domicilio';
        if (nuevoModo !== 'recojo' && state.dir && ((h.departamento && norm(h.departamento) !== norm(state.dir.departamento)) || (h.modo === 'delivery' && h.distrito && norm(h.distrito) !== norm(state.dir.distrito)) || (h.ciudad && norm(h.ciudad) !== norm(state.dir.provincia)))) state.dir = null;
        state.modo = nuevoModo;
        state.done.entrega = false;
    }
    document.addEventListener('rs:envio', function (e) { aplicarPreferencia(e.detail); renderEntrega(); });

    function abrirDireccion() {
        var d = state.dir, h = headerLoc();
        var agencia = state.modo === 'agencia';
        fillSel(A('departamento'), UB.departamentos, 'Seleccione un departamento');
        A('departamento').disabled = false;
        $('#rp-addr-title', modalAddr).textContent = agencia ? 'Ciudad de destino' : 'Dirección de entrega';
        A('calle').closest('.rp-row').hidden = agencia;
        A('piso').closest('.rp-row').hidden = agencia;
        addrStep = 1;
        $$('.rp-field', fAddr).forEach(function (f) { f.classList.remove('rp-field--bad'); });
        var dep = d ? d.departamento : match(UB.departamentos, h.departamento);
        A('departamento').value = match(UB.departamentos, dep);
        var prov = d ? d.provincia : match(provList(), h.provincia || h.ciudad);
        var dist = d ? d.distrito : h.distrito || '';
        syncUbic(prov, dist);
        A('calle').value = d ? d.calle : '';
        A('sinNumero').checked = !!(d && d.sinNumero && !d.libre);
        A('numero').value = d && !d.sinNumero ? d.numero : '';
        A('numero').disabled = A('sinNumero').checked;
        A('piso').value = d ? d.piso || '' : '';
        A('referencia').value = d ? d.referencia || '' : '';
        A('destinatario').value = d ? d.destinatario : ((state.perfil.nombre || '') + ' ' + (state.perfil.apellidos || '')).trim();
        A('telefonoDest').value = d ? d.telefonoDest : (state.perfil.telefono || '');
        var comprador = ((state.perfil.nombre || '') + ' ' + (state.perfil.apellidos || '')).trim();
        A('otroDestinatario').checked = !!d && (norm(d.destinatario) !== norm(comprador) || limpiarTel(d.telefonoDest) !== limpiarTel(state.perfil.telefono));
        $('.js-destinatario-fields', modalAddr).hidden = !A('otroDestinatario').checked;
        $('.js-otro-dest-label', modalAddr).textContent = agencia ? 'Recogerá otra persona' : 'Recibirá otra persona';
        A('guardar').checked = false;
        $('.js-alias-wrap', modalAddr).hidden = true;
        $('.js-save-wrap', modalAddr).hidden = agencia || !RP.usuario;
        mostrarPaso(1);
        modalAddr.hidden = false;
        document.body.classList.add('rs-no-scroll');
        (agencia ? A('departamento') : A('calle')).focus();
    }
    function cerrarDireccion() { modalAddr.hidden = true; document.body.classList.remove('rs-no-scroll'); }
    function mostrarPaso(n) {
        addrStep = n;
        pane1.hidden = n !== 1; pane2.hidden = n !== 2;
        stepLbl.textContent = state.modo === 'agencia' ? 'Usaremos estos datos para coordinar el recojo en agencia.' : 'Paso ' + n + ' de 2';
        btnNext.textContent = state.modo === 'agencia' ? 'Confirmar destino' : n === 1 ? 'Continuar' : 'Confirmar dirección';
        btnCancel.textContent = n === 1 ? 'Cancelar' : 'Volver';
    }
    function leerDireccion() {
        return {
            departamento: A('departamento').value, provincia: A('provincia').value, distrito: A('distrito').value, calle: A('calle').value.trim(),
            numero: A('numero').value.trim(), sinNumero: A('sinNumero').checked, piso: A('piso').value.trim(), referencia: A('referencia').value.trim(),
            destinatario: A('destinatario').value.trim(), telefonoDest: limpiarTel(A('telefonoDest').value), agencia: state.modo === 'agencia'
        };
    }
    function validarDireccion() {
        var ok = true, first = null;
        function bad(i, m) { setErr(i, m); ok = false; first = first || i; }
        if (!A('departamento').value) bad(A('departamento'), 'Departamento es requerido');
        if (!A('provincia').value) bad(A('provincia'), 'Provincia es requerida');
        if (!A('distrito').value) bad(A('distrito'), 'Distrito es requerido');
        if (state.modo !== 'agencia' && !A('calle').value.trim()) bad(A('calle'), 'Avenida / calle es requerida');
        if (state.modo !== 'agencia' && !A('sinNumero').checked && !A('numero').value.trim()) bad(A('numero'), 'Número es requerido');
        if (!A('destinatario').value.trim()) bad(A('destinatario'), 'Destinatario es requerido');
        if (!/^9\d{8}$/.test(limpiarTel(A('telefonoDest').value))) bad(A('telefonoDest'), 'Ingresa un celular de 9 dígitos');
        if (A('guardar').checked && !A('alias').value.trim()) { A('alias').closest('.rp-field').classList.add('rp-field--bad'); ok = false; first = first || A('alias'); }
        if (first) first.focus();
        return ok;
    }

    /* mapa (Leaflet + OpenStreetMap; el pin se puede mover) */
    var CENTRO = [-13.1588, -74.2239];
    function pinIcon() { return L.divIcon({ className: '', html: '<div class="rp-pin"><i class="ph-fill ph-map-pin"></i></div>', iconSize: [0, 0] }); }
    function ponerPin(lat, lng, centrar) {
        pos = { lat: lat, lng: lng };
        if (!marker) {
            marker = L.marker([lat, lng], { draggable: true, icon: pinIcon() }).addTo(map);
            marker.on('dragend', function () { var p = marker.getLatLng(); pos = { lat: p.lat, lng: p.lng }; });
        } else { marker.setLatLng([lat, lng]); }
        if (centrar) map.setView([lat, lng], 17);
    }
    function geocodificar(q) {
        return fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=pe&accept-language=es&q=' + encodeURIComponent(q))
            .then(function (r) { return r.json(); }).then(function (j) { return j && j[0] ? { lat: parseFloat(j[0].lat), lng: parseFloat(j[0].lon) } : null; }).catch(function () { return null; });
    }
    function iniciarMapa(d) {
        var cont = $('.js-map', modalAddr), status = $('.js-map-status', modalAddr);
        if (typeof L === 'undefined') { cont.innerHTML = '<p style="padding:20px">No se pudo cargar el mapa. Puedes continuar sin ubicar el pin.</p>'; return; }
        if (!map) {
            map = L.map(cont, { zoomControl: true, scrollWheelZoom: true }).setView(CENTRO, 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(map);
            map.on('click', function (e) { ponerPin(e.latlng.lat, e.latlng.lng, false); status.textContent = 'Pin colocado. Arrástralo si necesitas más precisión.'; });
        }
        setTimeout(function () { map.invalidateSize(); }, 80);
        if (d.lat && d.lng) { ponerPin(d.lat, d.lng, true); status.textContent = 'Arrastra el pin o haz clic en el mapa para ajustar la ubicación.'; return; }
        status.textContent = 'Buscando tu dirección en el mapa…';
        var completa = (d.libre ? d.calle : d.calle + (d.sinNumero ? '' : ' ' + d.numero)) + ', ' + d.distrito + ', ' + d.provincia + ', ' + d.departamento + ', Perú';
        geocodificar(completa).then(function (r) { return r || geocodificar(d.distrito + ', ' + d.provincia + ', ' + d.departamento + ', Perú'); }).then(function (r) {
            if (r) { ponerPin(r.lat, r.lng, true); status.textContent = 'Ubicamos tu dirección de forma aproximada. Arrastra el pin hasta tu puerta para mayor precisión.'; }
            else { ponerPin(CENTRO[0], CENTRO[1], true); status.textContent = 'No pudimos ubicar la dirección. Arrastra el pin hasta tu puerta.'; }
        });
    }

    btnNext.addEventListener('click', function () {
        if (addrStep === 1) {
            if (!validarDireccion()) return;
            var d = leerDireccion();
            if (state.modo === 'agencia') {
                state.dir = d; state.done.entrega = false;
                cerrarDireccion(); renderEntrega(); return;
            }
            $('.js-addr-full', modalAddr).textContent = dirLinea(d) + ', ' + d.distrito + ' - ' + d.provincia + ', ' + d.departamento;
            mostrarPaso(2);
            var prev = state.dir && state.dir.lat && sameAddr(state.dir, d) ? state.dir : d;
            pos = null;
            iniciarMapa(prev);
            return;
        }
        var nueva = leerDireccion();
        if (pos) { nueva.lat = pos.lat; nueva.lng = pos.lng; }
        if (state.dir && state.dir.guardadaId && sameAddr(state.dir, nueva)) nueva.guardadaId = state.dir.guardadaId;
        state.dir = nueva;
        state.done.entrega = false;
        if (RP.usuario && A('guardar').checked) guardarEnCuenta(nueva, A('alias').value.trim());
        cerrarDireccion();
        persist();
        renderEntrega();
    });
    function sameAddr(a, b) { return norm(a.calle) === norm(b.calle) && String(a.numero) === String(b.numero) && norm(a.distrito) === norm(b.distrito); }
    btnCancel.addEventListener('click', function () { if (addrStep === 2) mostrarPaso(1); else cerrarDireccion(); });
    modalAddr.addEventListener('click', function (e) { if (e.target.closest('.js-addr-close')) cerrarDireccion(); });
    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!modalAddr.hidden) cerrarDireccion();
        if (!modalDed.hidden) cerrarDed();
    });
    root.addEventListener('click', function (e) { if (e.target.closest('.js-addr-open')) abrirDireccion(); });

    function guardarEnCuenta(d, alias) {
        fetch('/mi-cuenta/direcciones', {
            method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': token(), 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify({
                alias: alias || 'Mi dirección', nombre_destinatario: d.destinatario, telefono: d.telefonoDest, departamento: d.departamento, provincia: d.provincia, distrito: d.distrito,
                direccion: dirLinea(d), referencia: d.referencia, es_principal: !(RP.direcciones || []).length
            })
        }).catch(function () { /* no bloquea la compra */ });
    }

    /* ---------- Finalizar compra ---------- */
    $('.js-finish').addEventListener('click', function () {
        var btn = this, err = $('.js-pay-err');
        if (!RS.cart.count()) return;
        if (!state.pago) { err.textContent = 'Elige un método de pago.'; err.hidden = false; return; }
        if (!$('input[name="terminos"]').checked) { err.textContent = 'Debes aceptar los términos y condiciones para continuar.'; err.hidden = false; return; }
        err.hidden = true;
        var o = opcionSel();
        if (!state.done.perfil || !state.done.entrega || !o) { setStep(!state.done.perfil ? 'perfil' : 'entrega'); return; }

        var p = state.perfil, recojo = state.modo === 'recojo', agencia = state.modo === 'agencia', ship = costoOpcion(o) || 0;
        var d = recojo ? { departamento: '', provincia: '', distrito: '', destinatario: (p.nombre + ' ' + p.apellidos).trim(), telefonoDest: p.telefono } : state.dir;
        var m = RP.metodos.filter(function (x) { return x.codigo === state.pago; })[0];
        var mapa = d.lat && d.lng ? 'https://www.google.com/maps?q=' + d.lat.toFixed(6) + ',' + d.lng.toFixed(6) : '';
        var order = {
            id: 'RS-' + Date.now().toString(36).toUpperCase(),
            fecha: new Date().toISOString(),
            items: RS.cart.lines().map(function (l) { return { id: l.id, color: l.color ? l.color.hex : null, nombre: l.p.nombre, modelo: l.p.modelo || '', imagen: l.p.imagen, qty: l.qty, precio: l.unitPrice, total: l.total }; }),
            subtotal: RS.cart.subtotal(), descuento: RS.cart.discount(), cupon: RS.cart.coupon(), total: totalFinal(), envioCosto: ship, envioNota: textoCosto(o), envioPorCoordinar: ship === 0 && !!(o.nota_costo || '').trim(),
            cliente: { nombre: p.nombre, apellidos: p.apellidos, tipoDoc: p.tipoDoc, documento: p.documento, telefono: p.telefono, correo: p.correo, notifica: !!p.notifica },
            envio: { direccion: recojo ? 'Recojo en tienda: ' + RP.sede.direccion : agencia ? 'Recojo en agencia: ' + (state.agencia || 'por coordinar') : dirLinea(d), departamento: d.departamento, provincia: d.provincia, distrito: d.distrito, mapa: recojo || agencia ? '' : mapa, fecha: fechaLarga(state.fecha) },
            entrega: { modo: state.modo, opcion_id: o.id, fecha: state.fecha, franja_id: state.franjaId || null, destinatario: d.destinatario, telefono: d.telefonoDest, referencia: recojo || agencia ? '' : d.referencia || '', mapa: recojo || agencia ? '' : mapa, transportista: agencia ? state.transportista || null : null, agencia: agencia ? state.agencia || '' : '' },
            entregaTexto: o.nombre + ' · ' + fechaLarga(state.fecha) + (state.franjaId ? ' · ' + franjaTxt(o, state.franjaId) : ''),
            pago: { codigo: state.pago }, pagoNombre: m ? m.nombre : state.pago,
            comprobante: { tipo: p.comprobante, ruc: p.comprobante === 'Factura' ? p.ruc : '', razon: p.comprobante === 'Factura' ? p.razon : '' },
            dedicatoria: state.ded ? state.ded.texto : '', dedicatoria_ocasion: state.ded ? state.ded.ocasion : '', obs: ''
        };
        try { sessionStorage.setItem('rs_order', JSON.stringify(order)); } catch (e2) { /* sin almacenamiento */ }
        btn.disabled = true;
        btn.dataset.label = btn.textContent;
        btn.innerHTML = '<i class="ph-bold ph-spinner"></i> Procesando…';
        if (m && m.en_linea) { pagarEnLinea(order, btn); return; }
        if (window.RS_PLACE_ORDER) window.RS_PLACE_ORDER(order, btn);
    });

    /* ---------- Pago en línea (Izipay): ventana con el formulario de tarjeta ---------- */
    var payModal = null, payHandler = null;
    function cerrarPago() {
        if (payHandler) { window.removeEventListener('message', payHandler); payHandler = null; }
        if (payModal) { payModal.remove(); payModal = null; }
        document.body.classList.remove('rs-no-scroll');
    }
    function errorPago(msg, btn) {
        var box = $('.js-pay-err'); box.textContent = msg; box.hidden = false;
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Finalizar compra'; }
    }
    function pagarEnLinea(order, btn) {
        fetch('/rossety/pago/iniciar', {
            method: 'POST', credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': token(), 'X-Requested-With': 'XMLHttpRequest' },
            body: JSON.stringify(order)
        }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
              if (!res.ok || !res.j.success) { errorPago(res.j.message || 'No se pudo iniciar el pago.', btn); return; }
              order.total = res.j.total; order.envioCosto = res.j.envio_costo;
              abrirPago(order, res.j, btn);
          }).catch(function () { errorPago('No se pudo conectar con la tienda. Inténtalo otra vez.', btn); });
    }
    function abrirPago(order, info, btn) {
        cerrarPago();
        payModal = el('div', 'rp-modal');
        payModal.setAttribute('role', 'dialog');
        payModal.setAttribute('aria-modal', 'true');
        payModal.innerHTML = '<div class="rp-modal__overlay"></div><div class="rp-modal__box rp-modal__box--pay">' +
            '<header class="rp-pay-head"><span class="rp-pay-head__ico"><i class="ph-fill ph-shopping-cart"></i></span><div><strong>Detalles Rossety</strong><small>Pago seguro con tarjeta · ' + money(info.total) + '</small></div>' +
            '<button class="rp-modal__x js-pay-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button></header>' +
            '<p class="rp-pay-msg js-pay-msg" hidden></p>' +
            '<div class="rp-pay-wait js-pay-wait"><i class="ph-bold ph-spinner"></i> Cargando formulario seguro…</div>' +
            '<iframe class="rp-pay-frame js-pay-frame" title="Formulario de pago" src="' + info.form_url + '"></iframe></div>';
        document.body.appendChild(payModal);
        document.body.classList.add('rs-no-scroll');
        var frame = $('.js-pay-frame', payModal), msg = $('.js-pay-msg', payModal), wait = $('.js-pay-wait', payModal);
        var procesando = false;
        payModal.addEventListener('click', function (e) {
            if (e.target.closest('.js-pay-close')) {
                if (procesando) return;
                cerrarPago();
                btn.disabled = false; btn.textContent = btn.dataset.label || 'Finalizar compra';
            }
        });
        payHandler = function (e) {
            if (e.source !== frame.contentWindow || !e.data) return;
            var t = e.data.type, d = e.data.payload;
            if (t === 'rs-pay-resize' && e.data.height > 120) frame.style.height = (e.data.height + 12) + 'px';
            else if (t === 'rs-pay-ready') { wait.hidden = true; }
            else if (t === 'rs-pay-processing') { procesando = true; msg.hidden = true; wait.hidden = false; wait.innerHTML = '<i class="ph-bold ph-spinner"></i> Confirmando tu pago…'; frame.style.visibility = 'hidden'; }
            else if (t === 'rs-pay-error') { procesando = false; wait.hidden = true; frame.style.visibility = 'visible'; msg.textContent = (d && d.message) || 'No se pudo completar el pago.'; msg.hidden = false; }
            else if (t === 'rs-pay-done') {
                var b = d || {};
                var codigo = Array.isArray(b.result) ? b.result[0] : null;
                if (codigo) order.id = codigo;
                if (b.total_final != null) order.total = b.total_final;
                order.pagado = true;
                try { sessionStorage.setItem('rs_order', JSON.stringify(order)); sessionStorage.removeItem(KEY); } catch (e3) { /* sin almacenamiento */ }
                if (RS.cart) RS.cart.clear();
                window.location.href = '/gracias';
            }
        };
        window.addEventListener('message', payHandler);
    }

    /* ---------- Inicio ---------- */
    var dirs = RP.direcciones || [];
    var chosen = state.dir && state.dir.guardadaId ? dirs.find(function(d) { return String(d.id) === String(state.dir.guardadaId); }) : null;
    if (chosen) aplicarDireccionGuardada(chosen);
    else if (!state.dir || state.dir.guardadaId) aplicarDireccionGuardada(dirs.find(function(d) { return d.es_principal; }) || dirs[0]);
    aplicarPreferencia(headerLoc());
    fillPerfil();
    renderResumen();
    setStep('perfil', true);
})();
