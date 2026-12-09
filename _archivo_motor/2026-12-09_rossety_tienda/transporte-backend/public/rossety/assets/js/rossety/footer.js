/* Detalles Rossety · Footer: las columnas aparecen con animación al acercarse al final de la página */
(function () {
    var footer = document.querySelector('.rs-footer');
    if (!footer) return;
    var done = false;

    function show() {
        if (done) return;
        done = true;
        footer.classList.add('rs-footer--in');
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
    }
    function check() {
        if (footer.getBoundingClientRect().top < window.innerHeight * 0.9) show();
    }

    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
})();

/* Suscripción: resalta las últimas palabras del título con el color de marca */
(function () {
    document.querySelectorAll('.rs-news__title').forEach(function (h) {
        var node = Array.prototype.find.call(h.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
        if (!node) return;
        var words = node.textContent.trim().split(/\s+/);
        if (words.length < 4) return;
        var span = document.createElement('span');
        span.className = 'rs-news__accent';
        span.textContent = words.slice(-3).join(' ');
        node.textContent = words.slice(0, -3).join(' ') + ' ';
        node.parentNode.insertBefore(span, node.nextSibling);
    });
})();
