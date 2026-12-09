/* Detalles Rossety · Visor de imágenes: al hacer clic en una captura (.js-shot) se amplía en pantalla completa */
(function () {
    var box;

    function build() {
        box = document.createElement('div');
        box.className = 'rs-lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.innerHTML = '<div class="rs-lightbox__overlay js-lightbox-close"></div>' +
            '<figure class="rs-lightbox__figure"><img class="rs-lightbox__img js-lightbox-img" alt="" /><figcaption class="rs-lightbox__cap js-lightbox-cap"></figcaption></figure>' +
            '<button class="rs-lightbox__close js-lightbox-close" type="button" aria-label="Cerrar"><i class="ph-bold ph-x"></i></button>';
        document.body.appendChild(box);
    }

    function open(src, alt) {
        if (!box) build();
        box.querySelector('.js-lightbox-img').src = src;
        box.querySelector('.js-lightbox-img').alt = alt || '';
        box.querySelector('.js-lightbox-cap').textContent = alt || '';
        box.classList.add('rs-lightbox--open');
        document.body.classList.add('rs-no-scroll');
    }

    function close() {
        if (!box) return;
        box.classList.remove('rs-lightbox--open');
        document.body.classList.remove('rs-no-scroll');
    }

    document.addEventListener('click', function (e) {
        var shot = e.target.closest('.js-shot');
        if (shot) { open(shot.dataset.src, shot.dataset.alt); return; }
        if (e.target.closest('.js-lightbox-close')) close();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
