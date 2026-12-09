/* Detalles Rossety · Mi cuenta ▸ Mis direcciones: agregar, editar, eliminar y marcar la principal.
   Se comunica con /mi-cuenta/direcciones (JSON) y recarga la lista al terminar. */
(function () {
    var root = document.querySelector('.js-dirs');
    if (!root) return;

    var UB = window.ROSSETY_UBIGEO || { departamentos: [], ubicaciones: {} };
    var token = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';
    var modal = root.querySelector('.js-dir-modal');
    var form = modal.querySelector('.js-dir-form');
    var alerta = modal.querySelector('.js-dir-alert');
    var guardar = modal.querySelector('.js-dir-save');
    var DIRS = JSON.parse(root.getAttribute('data-dirs') || '[]');
    var $ = function (n) { return form.elements[n]; };

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

    function llamar(url, method, body) {
        return fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' },
            credentials: 'same-origin',
            body: body ? JSON.stringify(body) : undefined
        }).then(function (r) {
            return r.json().catch(function () { return {}; }).then(function (j) { j.__status = r.status; return j; });
        });
    }

    /* ---------- Departamento > provincia > distrito (como en el checkout) ---------- */
    /* Encuentra el valor en la lista aunque cambien mayúsculas, tildes o espacios (direcciones guardadas antes) */
    function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
    function match(list, valor) {
        if (!list || !valor) return '';
        var n = norm(valor);
        for (var i = 0; i < list.length; i++) { if (norm(list[i]) === n) return list[i]; }
        return '';
    }
    function fill(select, list, placeholder) {
        select.innerHTML = '<option value="">' + placeholder + '</option>' + list.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('');
    }
    function campo(select, text, list, placeholder, valor) {
        select.classList.toggle('rs-hidden', !list);
        text.classList.toggle('rs-hidden', !!list);
        if (list) { fill(select, list, placeholder); select.value = match(list, valor); text.value = ''; }
        else { select.innerHTML = ''; text.value = valor || ''; }
    }
    function provincias() { return UB.ubicaciones[$('departamento').value]; }
    function distritos() { var p = provincias(); return p ? p[$('provincia_sel').value] : null; }
    function onDepartamento(prov, dist) {
        var p = provincias();
        campo($('provincia_sel'), $('provincia_txt'), p ? Object.keys(p) : null, 'Seleccione una provincia', prov);
        onProvincia(dist);
    }
    function onProvincia(dist) {
        if (!distritos() && provincias()) {
            campo($('distrito_sel'), $('distrito_txt'), [], 'Primero elige la provincia', '');
            $('distrito_sel').disabled = true;
            return;
        }
        $('distrito_sel').disabled = false;
        campo($('distrito_sel'), $('distrito_txt'), distritos(), 'Seleccione un distrito', dist);
    }
    fill($('departamento'), UB.departamentos, 'Seleccione un departamento');
    $('departamento').addEventListener('change', function () { onDepartamento('', ''); });
    $('provincia_sel').addEventListener('change', function () { onProvincia(''); });

    /* ---------- Modal ---------- */
    function abrir(dir) {
        form.reset();
        alerta.hidden = true;
        $('id').value = dir ? dir.id : '';
        modal.querySelector('.js-dir-title').textContent = dir ? 'Editar dirección' : 'Nueva dirección';
        $('alias').value = dir ? dir.alias : '';
        $('nombre_destinatario').value = dir ? dir.nombre_destinatario : (root.dataset.nombre || '');
        $('telefono').value = dir ? dir.telefono : (root.dataset.telefono || '');
        $('departamento').value = match(UB.departamentos, dir ? dir.departamento : 'Ayacucho') || 'Ayacucho';
        onDepartamento(dir ? dir.provincia : '', dir ? dir.distrito : '');
        $('direccion').value = dir ? dir.direccion : '';
        $('referencia').value = dir ? (dir.referencia || '') : '';
        $('es_principal').checked = dir ? !!dir.es_principal : DIRS.length === 0;
        modal.classList.add('rs-dir-modal--open');
        document.body.classList.add('rs-no-scroll');
        $('alias').focus();
    }
    function cerrar() {
        modal.classList.remove('rs-dir-modal--open');
        document.body.classList.remove('rs-no-scroll');
    }
    function error(msg) { alerta.textContent = msg; alerta.hidden = false; }

    function datos() {
        var prov = provincias() ? $('provincia_sel').value : $('provincia_txt').value.trim();
        var dist = distritos() ? $('distrito_sel').value : $('distrito_txt').value.trim();
        return {
            alias: $('alias').value.trim(), nombre_destinatario: $('nombre_destinatario').value.trim(), telefono: $('telefono').value.trim(),
            departamento: $('departamento').value, provincia: prov, distrito: dist,
            direccion: $('direccion').value.trim(), referencia: $('referencia').value.trim(), es_principal: $('es_principal').checked
        };
    }

    form.addEventListener('submit', function (e) {
        e.preventDefault();
        var d = datos();
        var falta = !d.alias ? 'el nombre de la dirección (por ejemplo, Casa)' : !d.nombre_destinatario ? 'quién recibe el pedido' : !d.telefono ? 'un teléfono de contacto'
            : !d.departamento ? 'el departamento' : !d.provincia ? 'la provincia' : !d.distrito ? 'el distrito' : !d.direccion ? 'la calle y el número' : '';
        if (falta) { error('Falta ' + falta + '.'); return; }
        guardar.disabled = true;
        llamar('/mi-cuenta/direcciones', 'POST', Object.assign({ id: $('id').value || null }, d)).then(function (j) {
            if (j.success) { try { localStorage.removeItem('rossety_envio'); } catch (err) { /* sin almacenamiento */ } window.location.reload(); return; }
            guardar.disabled = false;
            var m = j.errors ? Object.keys(j.errors).map(function (k) { return j.errors[k][0]; })[0] : j.message;
            error(m || 'No pudimos guardar la dirección. Inténtalo otra vez.');
        }).catch(function () { guardar.disabled = false; error('No hay conexión. Inténtalo otra vez.'); });
    });

    root.addEventListener('click', function (e) {
        var b;
        if (e.target.closest('.js-dir-add')) { abrir(null); return; }
        if ((b = e.target.closest('.js-dir-edit'))) {
            var d = DIRS.filter(function (x) { return String(x.id) === b.dataset.id; })[0];
            if (d) abrir(d);
            return;
        }
        if ((b = e.target.closest('.js-dir-main'))) {
            b.disabled = true;
            llamar('/mi-cuenta/direcciones/' + b.dataset.id + '/principal', 'POST').then(function () { window.location.reload(); });
            return;
        }
        if ((b = e.target.closest('.js-dir-del'))) {
            if (!window.confirm('¿Eliminar esta dirección?')) return;
            b.disabled = true;
            llamar('/mi-cuenta/direcciones/' + b.dataset.id, 'DELETE').then(function () { window.location.reload(); });
            return;
        }
        if (e.target.closest('.js-dir-close')) cerrar();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal.classList.contains('rs-dir-modal--open')) cerrar(); });
})();
