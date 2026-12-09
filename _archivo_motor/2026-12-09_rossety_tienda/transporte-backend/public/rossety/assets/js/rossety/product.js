/* Detalles Rossety · Página de detalle de producto (/producto?id=...) */
(function () {
    var RS = window.RS, root = document.querySelector('.js-product');
    if (!RS || !root) return;

    var id = new URLSearchParams(window.location.search).get('id');
    var p = RS.byId[id];
    var view = root.querySelector('.js-view'), missing = root.querySelector('.js-missing');
    if (!p) { view.classList.add('rs-hidden'); missing.classList.remove('rs-hidden'); return; }

    var c = RS.cat(p.cat), canBuy = p.precio != null;
    var $ = function (s) { return root.querySelector(s); };

    document.title = p.nombre + ' | Detalles Rossety';
    var crumb = document.querySelector('.js-crumb-name');
    if (crumb) crumb.textContent = p.nombre;
    var crumbCat = document.querySelector('.js-crumb-cat');
    if (crumbCat) { crumbCat.textContent = c.name; crumbCat.href = '/tienda?cat=' + p.cat; }

    /* Galería: miniaturas, zoom al pasar el cursor y ampliación */
    var img = $('.js-p-img');
    var stage = $('.js-g-stage'), thumbsBox = $('.js-g-thumbs'), gallery = $('.js-gallery');
    var fotos = (p.galeria && p.galeria.length ? p.galeria : [p.imagen]).filter(Boolean);
    var cur = 0;
    img.alt = p.nombre;

    function show(i, fade) {
        cur = (i + fotos.length) % fotos.length;
        var apply = function () {
            img.src = fotos[cur];
            thumbsBox.querySelectorAll('.rs-gallery__thumb').forEach(function (t, k) {
                var on = k === cur;
                t.classList.toggle('is-active', on);
                t.setAttribute('aria-selected', on ? 'true' : 'false');
                if (on && t.scrollIntoView) t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            });
        };
        if (!fade || fotos.length < 2) { apply(); return; }
        stage.classList.add('is-swap');
        setTimeout(function () { apply(); stage.classList.remove('is-swap'); }, 160);
    }

    if (fotos.length < 2) gallery.classList.add('rs-gallery--single');
    fotos.forEach(function (src, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'rs-gallery__thumb'; b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', 'Imagen ' + (i + 1) + ' de ' + fotos.length);
        b.innerHTML = '<img src="' + RS.esc(src) + '" alt="" loading="lazy" />';
        b.addEventListener('click', function () { show(i, true); });
        b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches && i !== cur) show(i, false); });
        thumbsBox.appendChild(b);
    });
    var gPrev = $('.js-g-prev'), gNext = $('.js-g-next');
    if (gPrev) gPrev.addEventListener('click', function () { show(cur - 1, true); });
    if (gNext) gNext.addEventListener('click', function () { show(cur + 1, true); });
    show(0, false);
    stage.insertAdjacentHTML('beforeend', RS.fav.favBtn(p.id, 'rs-fav--stage'));
    RS.fav.sync();

    /* Zoom que sigue al cursor */
    var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) {
        stage.addEventListener('mouseenter', function () { stage.classList.add('is-zooming'); });
        stage.addEventListener('mousemove', function (e) {
            var r = stage.getBoundingClientRect();
            img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
        });
        stage.addEventListener('mouseleave', function () { stage.classList.remove('is-zooming'); img.style.transformOrigin = ''; });
    }

    /* Ampliación */
    var lb = document.createElement('div');
    lb.className = 'rs-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Imagen ampliada');
    lb.innerHTML = '<div class="rs-lb__stage"><span class="rs-lb__count"></span>' +
        '<button class="rs-lb__btn rs-lb__close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>' +
        '<button class="rs-lb__btn rs-lb__prev" type="button" aria-label="Anterior"><i class="ph-bold ph-caret-left"></i></button>' +
        '<img class="rs-lb__img" alt="" draggable="false" />' +
        '<button class="rs-lb__btn rs-lb__next" type="button" aria-label="Siguiente"><i class="ph-bold ph-caret-right"></i></button></div>' +
        '<div class="rs-lb__strip"></div>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('.rs-lb__img'), lbCount = lb.querySelector('.rs-lb__count'), strip = lb.querySelector('.rs-lb__strip');
    fotos.forEach(function (src, i) {
        var t = document.createElement('button');
        t.type = 'button'; t.className = 'rs-lb__thumb'; t.innerHTML = '<img src="' + RS.esc(src) + '" alt="" />';
        t.addEventListener('click', function () { lbGo(i); });
        strip.appendChild(t);
    });
    if (fotos.length < 2) { lb.querySelector('.rs-lb__prev').style.display = 'none'; lb.querySelector('.rs-lb__next').style.display = 'none'; strip.style.display = 'none'; }
    function lbGo(i) {
        show(i, false);
        lbImg.src = fotos[cur]; lbImg.alt = p.nombre;
        lbCount.textContent = (cur + 1) + ' / ' + fotos.length;
        strip.querySelectorAll('.rs-lb__thumb').forEach(function (t, k) { t.classList.toggle('is-active', k === cur); });
    }
    function lbOpen() { lbGo(cur); lb.classList.add('is-open'); document.body.classList.add('rs-lb-open'); }
    function lbClose() { lb.classList.remove('is-open'); document.body.classList.remove('rs-lb-open'); }
    $('.js-g-expand').addEventListener('click', function (e) { e.stopPropagation(); lbOpen(); });
    stage.addEventListener('click', lbOpen);
    lb.querySelector('.rs-lb__close').addEventListener('click', lbClose);
    lb.querySelector('.rs-lb__prev').addEventListener('click', function () { lbGo(cur - 1); });
    lb.querySelector('.rs-lb__next').addEventListener('click', function () { lbGo(cur + 1); });
    lb.querySelector('.rs-lb__stage').addEventListener('click', function (e) { if (e.target === this) lbClose(); });
    document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'Escape') lbClose();
        else if (e.key === 'ArrowLeft') lbGo(cur - 1);
        else if (e.key === 'ArrowRight') lbGo(cur + 1);
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
        if (tx === null || fotos.length < 2) return;
        var dx = e.changedTouches[0].clientX - tx; tx = null;
        if (Math.abs(dx) > 50) lbGo(cur + (dx < 0 ? 1 : -1));
    });

    $('.js-p-cat').textContent = c.name + ' · ' + p.sub;
    $('.js-p-name').textContent = p.nombre;
    $('.js-p-model').textContent = p.modelo ? 'Modelo: ' + p.modelo : '';
    $('.js-p-price').innerHTML = RS.priceHTML(p);
    var wa = root.querySelectorAll('.js-p-wa');
    wa.forEach(function (a) { a.href = RS.waLink(RS.productMessage(p)); a.target = '_blank'; a.rel = 'noopener'; });

    var colors = p.colores || [], selectedColor = colors.length ? ((colors.find(function (c) { return c.hex === p.colorPrincipal; }) || colors[0]).hex) : null;
    if (colors.length) {
        var colorsBox = document.createElement('div'); colorsBox.className = 'rs-product-colors';
        colorsBox.setAttribute('role', 'group'); colorsBox.setAttribute('aria-label', 'Color del regalo');
        colorsBox.innerHTML = '<p>Color: <strong class="js-color-name">' + RS.esc((colors.find(function (c) { return c.hex === selectedColor; }) || colors[0]).nombre) + '</strong></p>' + colors.map(function (color, index) {
            return '<button type="button" class="rs-color-choice" data-color="' + RS.esc(color.hex) + '" aria-pressed="' + (color.hex === selectedColor) + '" aria-label="' + RS.esc(color.nombre) + '"><span style="background:' + color.hex + '"></span>' + RS.esc(color.nombre) + '</button>';
        }).join('');
        $('.js-p-short').insertAdjacentElement('afterend', colorsBox);
        colorsBox.addEventListener('click', function (e) {
            var button = e.target.closest('[data-color]'); if (!button) return;
            selectedColor = button.dataset.color;
            colorsBox.querySelector('.js-color-name').textContent = colors.find(function (c) { return c.hex === selectedColor; }).nombre;
            colorsBox.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === button)); });
        });
    }
    var badge = $('.js-p-badge');
    var tags = { destacado: 'Más pedido', nuevo: 'Nuevo', temporada: 'Temporada', girasol: 'Girasol' };
    if (p.descuentoPorcentaje > 0) {
        badge.textContent = p.descuentoPorcentaje + '% OFF';
        badge.classList.add('rs-badge--discount');
    } else if (tags[p.tag]) badge.textContent = tags[p.tag];
    else badge.classList.add('rs-hidden');

    var info = '';
    if (p.medida) info += '<p class="rs-pinfo__line"><strong>Medida:</strong> ' + RS.esc(p.medida) + '</p>';
    if (p.incluye && p.incluye.length) info += '<p class="rs-pinfo__label">Incluye:</p><ul class="rs-modal__list">' + p.incluye.map(function (i) { return '<li>' + RS.esc(i) + '</li>'; }).join('') + '</ul>';
    if (p.nota) info += '<p class="rs-modal__note">' + RS.esc(p.nota) + '</p>';
    var descripcionProducto = String(p.descripcion || '').trim();
    if (descripcionProducto) {
        info = /<[a-z][\s\S]*>/i.test(descripcionProducto) ? fichaHtml(descripcionProducto) : '<p>' + RS.esc(descripcionProducto).replace(/\r?\n/g, '<br>') + '</p>';
        $('.js-p-desc').parentElement.classList.add('rs-ficha');
    }
    $('.js-p-desc').innerHTML = info || '<p>Consúltanos por WhatsApp para conocer todos los detalles de este producto.</p>';
    var shortBox = $('.js-p-short');
    var incluye = p.incluye || [];
    shortBox.innerHTML = incluye.length ? '<ul class="rs-modal__list">' + incluye.slice(0, 3).map(function (i) { return '<li>' + RS.esc(i) + '</li>'; }).join('') + '</ul>' + (incluye.length > 3 || descripcionProducto ? '<a href="#descripcion" class="rs-product__more js-p-more" style="display:inline-block;margin-top:6px;font-weight:600;color:#c8283f;text-decoration:underline;">Ver más</a>' : '') : '';
    var moreLink = shortBox.querySelector('.js-p-more');
    if (moreLink) moreLink.addEventListener('click', function (e) {
        e.preventDefault();
        var tabs = document.querySelector('.rs-tabs');
        var descBtn = tabs && tabs.querySelector('.js-tab[data-tab="desc"]');
        if (descBtn) descBtn.click();
        if (tabs) tabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* Fichas configuradas en el administrador: tablas y contenido enriquecido. */
    function safeUrl(value) {
        try { var url = new URL(value, location.href); return /^(https?:)$/.test(url.protocol) ? url.href : ''; } catch (e) { return ''; }
    }
    function fichaHtml(value) {
        var template = document.createElement('template'); template.innerHTML = value || '';
        var allowed = ['P','BR','STRONG','B','EM','I','U','S','UL','OL','LI','H2','H3','H4','H5','H6','BLOCKQUOTE','TABLE','THEAD','TBODY','TFOOT','TR','TH','TD','A','IMG','SPAN','DIV','HR'];
        template.content.querySelectorAll('script,style,iframe,object,embed,form,input,button,svg,math').forEach(function (node) { node.remove(); });
        Array.from(template.content.querySelectorAll('*')).forEach(function (node) {
            if (allowed.indexOf(node.tagName) === -1) { node.replaceWith.apply(node, Array.from(node.childNodes)); return; }
            Array.from(node.attributes).forEach(function (attr) {
                var name = attr.name;
                if (['href','src'].indexOf(name) !== -1) { var url = safeUrl(attr.value); if (url) node.setAttribute(name, url); else node.removeAttribute(name); }
                else if (['alt','title','colspan','rowspan'].indexOf(name) === -1) node.removeAttribute(name);
            });
            if (node.tagName === 'A') node.setAttribute('rel', 'noopener noreferrer');
            if (node.tagName === 'IMG') node.setAttribute('loading', 'lazy');
        });
        return template.content.textContent.trim() || template.content.querySelector('img') ? template.innerHTML : '';
    }
    ['Entrega', 'Pagos'].forEach(function (titulo) {
        var ficha = (p.fichas || []).find(function (f) { return RS.normalizeSearch(f.titulo || '') === RS.normalizeSearch(titulo); });
        if (!ficha) return;
        var content = fichaHtml(ficha.descripcion);
        if (!content) return;
        var key = RS.normalizeSearch(titulo);
        var button = document.createElement('button'); button.type = 'button'; button.className = 'rs-tabs__btn js-tab'; button.dataset.tab = key; button.textContent = titulo;
        $('.rs-tabs__nav').appendChild(button);
        var panel = document.createElement('div'); panel.className = 'rs-tabs__panel js-panel rs-ficha'; panel.dataset.panel = key; panel.innerHTML = content;
        $('.rs-tabs').appendChild(panel);
    });
    // Render anterior de módulos y tablas: desactivado por solicitud del usuario.
    //     var firstFicha = !descripcionProducto;
    //     (p.fichas || []).forEach(function (ficha, index) {
    //         // La descripción del producto es la fuente principal; no se duplica esa pestaña.
    //         if (descripcionProducto && RS.normalizeSearch(ficha.titulo || '') === 'descripcion') return;
    //         var content = '';
    //         if (ficha.tipo === 'tabla') {
    //             var rows = (ficha.caracteristicas || []).filter(function (row) { return String(row.nombre || '').trim(); });
    //             if (rows.length) content = '<div class="rs-ficha__scroll"><table class="rs-ficha__table"><tbody>' + rows.map(function (row) {
    //                 return '<tr><th scope="row">' + RS.esc(row.nombre) + '</th><td>' + RS.esc(row.descripcion || '') + '</td></tr>';
    //             }).join('') + '</tbody></table></div>';
    //         } else content = fichaHtml(ficha.descripcion);
    //         if (!content.trim()) return;
    //         var url = ficha.enlace && safeUrl(ficha.enlace);
    //         if (url) content += '<p><a href="' + RS.esc(url) + '" target="_blank" rel="noopener noreferrer">Ver más información</a></p>';
    //         var key = 'ficha-' + index;
    //         var button = document.createElement('button'); button.type = 'button'; button.className = 'rs-tabs__btn js-tab'; button.dataset.tab = key; button.textContent = ficha.titulo || 'Ficha técnica';
    //         if (firstFicha) {
    //             root.querySelector('[data-tab="desc"]').remove();
    //             root.querySelector('[data-panel="desc"]').remove();
    //             button.classList.add('rs-tabs__btn--active');
    //         }
    //         $('.rs-tabs__nav').appendChild(button);
    //         var panel = document.createElement('div'); panel.className = 'rs-tabs__panel js-panel rs-ficha'; panel.dataset.panel = key; panel.innerHTML = content;
    //         if (firstFicha) panel.classList.add('rs-tabs__panel--active');
    //         $('.rs-tabs').appendChild(panel);
    //         firstFicha = false;
    //     });
    //
    //
    /* Compra */
    var qtyVal = $('.js-qty-val'), addBtn = $('.js-p-add'), buyBtn = $('.js-p-buy');
    if (!canBuy) {
        $('.js-p-buybox').classList.add('rs-hidden');
        $('.js-p-consult').classList.remove('rs-hidden');
    }
    function qty() { return Math.max(1, parseInt(qtyVal.textContent, 10) || 1); }
    function refreshQuantityPrice() {
        if (!p.porCantidad) return;
        var n = qty(), total = RS.lineTotal(p, n);
        var applied = n >= p.porCantidad.desde && total === Math.round(p.porCantidad.unitario * n * 100) / 100;
        var display = Object.assign({}, p, { precio: applied ? p.porCantidad.unitario : p.precio });
        $('.js-p-price').innerHTML = RS.priceHTML(display) + '<small>Total por ' + n + (n === 1 ? ' unidad: ' : ' unidades: ') + RS.money(total) + '</small>';
        wa.forEach(function(a) { a.href = RS.waLink('Hola Detalles Rossety, quiero ' + n + ' de: ' + p.nombre + '. Total de productos: ' + RS.money(total)); });
    }
    refreshQuantityPrice();
    root.addEventListener('click', function (e) {
        if (e.target.closest('.js-qty-dec')) qtyVal.textContent = Math.max(1, qty() - 1);
        if (e.target.closest('.js-qty-inc')) qtyVal.textContent = qty() + 1;
        if (e.target.closest('.js-qty-dec, .js-qty-inc')) refreshQuantityPrice();
        var tab = e.target.closest('.js-tab');
        if (tab) {
            root.querySelectorAll('.js-tab').forEach(function (t) { t.classList.toggle('rs-tabs__btn--active', t === tab); });
            root.querySelectorAll('.js-panel').forEach(function (pn) { pn.classList.toggle('rs-tabs__panel--active', pn.dataset.panel === tab.dataset.tab); });
        }
    });
    addBtn.addEventListener('click', function () {
        if (!RS.cart.add(p.id, qty(), selectedColor)) return;
        addBtn.innerHTML = '<i class="ph-bold ph-check"></i> Agregado';
        addBtn.classList.add('rs-btn--done');
        setTimeout(function () { addBtn.innerHTML = '<i class="ph-bold ph-handbag"></i> Añadir al carrito'; addBtn.classList.remove('rs-btn--done'); }, 1600);
        RS.cart.open();
    });
    buyBtn.addEventListener('click', function () {
        if (!RS.cart.add(p.id, qty(), selectedColor)) return;
        window.location.href = '/checkout';
    });

    /* Relacionados */
    var relBox = document.querySelector('.js-related');
    if (relBox) RS.renderCards(relBox, RS.pick(function (x) { return x.cat === p.cat && x.id !== p.id; }, 4));
})();
