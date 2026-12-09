/* Detalles Rossety · Inicio: categorías, carruseles y bloques de productos */
(function () {
    var RS = window.RS;
    if (!RS) return;

    /* Tarjetas de categoría */
    var cats = document.querySelector('.js-home-cats');
    if (cats) {
        cats.innerHTML = RS.data.categorias.filter(function (c) { return c.mostrarInicio !== false; }).map(function (c, i) {
            var total = RS.data.productos.filter(function (p) { return p.cat === c.slug; }).length;
            var wide = i === 0 ? ' rs-catcard--wide' : '';
            return '<a class="rs-catcard' + wide + '" href="/tienda?cat=' + c.slug + '">' +
                '<img src="' + (c.image || (window.RS_BASE + '/images/inicio/cat-' + c.slug + '.jpg')) + '" alt="' + RS.esc(c.name) + '" loading="lazy" />' +
                '<div class="rs-catcard__body"><h3 class="rs-catcard__name">' + RS.esc(c.name) + '</h3>' +
                '<p class="rs-catcard__text">' + RS.esc(c.blurb) + '</p>' +
                '<span class="rs-catcard__link">' + total + ' productos <i class="ph-bold ph-arrow-right"></i></span></div></a>';
        }).join('');
    }

    /* Bloques con productos */
    function fill(selector, list) {
        var el = document.querySelector(selector);
        if (el) RS.renderCards(el, list, { wa: false });
    }
    function fillSlides(selector, list) {
        var el = document.querySelector(selector);
        if (!el) return;
        el.innerHTML = list.map(function (p) { return '<div class="swiper-slide">' + RS.cardHTML(p, { wa: false }) + '</div>'; }).join('');
    }
    /* Más pedidos: hasta 12 productos fijos elegidos en el admin */
    fillSlides('.js-slides-featured', RS.data.productos.filter(function (p) { return p.masPedidos; })
        .sort(function (x, y) { return (x.ordenMasPedidos || 0) - (y.ordenMasPedidos || 0); }));
    /* Ramos y detalles: hasta 12 productos fijos elegidos en el admin */
    fillSlides('.js-slides-new', RS.data.productos.filter(function (p) { return p.enRamos; })
        .sort(function (x, y) { return (x.ordenRamos || 0) - (y.ordenRamos || 0); }));
    /* Temporada: hasta 12 productos fijos elegidos en el admin, en carrusel de 2 en 2 (sin rotación automática) */
    fillSlides('.js-slides-sun', RS.data.productos.filter(function (p) { return p.temporada; })
        .sort(function (a, b) { return (a.ordenTemporada || 0) - (b.ordenTemporada || 0); }));
    /* Hot Wheels: hasta 12 productos fijos elegidos en el admin */
    fillSlides('.js-slides-hw', RS.data.productos.filter(function (p) { return p.enHotwheels; })
        .sort(function (x, y) { return (x.ordenHotwheels || 0) - (y.ordenHotwheels || 0); }));
    fillSlides('.js-slides-boxes', RS.data.productos.filter(function (p) { return p.enCajas; }).sort(function(a,b){return (a.ordenCajas||0)-(b.ordenCajas||0);}));

    document.querySelectorAll('.js-slider-group').forEach(function (root) {
        var section = (RS.data.seccionesGrupos || []).find(function (s) { return s.key === root.dataset.groupSection; });
        if (!section) return;
        root.querySelector('.js-slides-group').innerHTML = section.productos.map(function (id) { return RS.byId[id]; }).filter(Boolean)
            .map(function (p) { return '<div class="swiper-slide">' + RS.cardHTML(p, { wa: false }) + '</div>'; }).join('');
    });

    /* Carruseles */
    if (typeof Swiper === 'undefined') return;
    function product(selector, extra) {
        var root = typeof selector === "string" ? document.querySelector(selector) : selector;
        if (!root) return;
        var opts = {
            slidesPerView: 1.4, spaceBetween: 14, loop: false,
            navigation: { prevEl: root.querySelector('.swiper-button-prev'), nextEl: root.querySelector('.swiper-button-next') },
            pagination: { el: root.querySelector('.swiper-pagination'), clickable: true },
            breakpoints: { 560: { slidesPerView: 2.2 }, 800: { slidesPerView: 3, spaceBetween: 18 }, 1100: { slidesPerView: 4, spaceBetween: 22 } }
        };
        new Swiper(root.querySelector('.swiper'), Object.assign(opts, extra || {}));
    }
    product('.js-slider-featured');
    document.querySelectorAll('.js-slider-group').forEach(function (root) { product(root); });
    product('.js-slider-new');
    product('.js-slider-hw');
    product('.js-slider-sun', {
        slidesPerView: 1.15, spaceBetween: 14, slidesPerGroup: 1, rewind: true, speed: 700,
        autoplay: { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true },
        breakpoints: { 560: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 16 }, 1100: { slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 18 } }
    });

    /* Cajas con precio por cantidad: carrusel de una en una en escritorio; en móvil se mantiene la cuadrícula */
    function responsiveSwiper(root, mq, opts) {
        if (!root) return;
        var inst = null;
        var query = window.matchMedia(mq);
        function sync() {
            if (query.matches && !inst) inst = new Swiper(root.querySelector('.swiper') || root, opts);
            else if (!query.matches && inst) { inst.destroy(true, true); inst = null; }
        }
        sync();
        if (query.addEventListener) query.addEventListener('change', sync); else query.addListener(sync);
    }
    var boxes = document.querySelector('.js-slider-boxes');
    responsiveSwiper(boxes, '(min-width: 861px)', {
        slidesPerView: 2, slidesPerGroup: 2, spaceBetween: 16, loop: false, rewind: true, speed: 600,
        autoplay: { delay: 4500, disableOnInteraction: false, pauseOnMouseEnter: true },
        navigation: { prevEl: boxes && boxes.querySelector('.swiper-button-prev'), nextEl: boxes && boxes.querySelector('.swiper-button-next') },
        pagination: { el: boxes && boxes.querySelector('.swiper-pagination'), clickable: true }
    });

    /* Tarjetas laterales del banner: carrusel solo en móvil */
    var heroSide = document.querySelector('.js-hero-side');
    responsiveSwiper(heroSide, '(max-width: 640px)', {
        slidesPerView: 1, spaceBetween: 14, speed: 300, rewind: true, watchOverflow: true,
        autoplay: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? false : { delay: 500, disableOnInteraction: false, pauseOnMouseEnter: true },
        pagination: { el: heroSide && heroSide.querySelector('.swiper-pagination'), clickable: true }
    });

    var quotes = document.querySelector('.js-quotes');
    if (quotes) {
        var total = quotes.querySelectorAll('.swiper-slide').length;
        new Swiper(quotes, {
            slidesPerView: 1, spaceBetween: 22, loop: total > 3, watchOverflow: true, autoHeight: false,
            autoplay: total > 1 ? { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true } : false,
            pagination: { el: document.querySelector('.js-quotes-wrap .swiper-pagination'), clickable: true },
            breakpoints: { 760: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } }
        });
    }

    var hero = document.querySelector('.js-hero');
    if (hero) new Swiper(hero, { loop: true, speed: 800, autoplay: { delay: 6000, disableOnInteraction: false } });
})();
