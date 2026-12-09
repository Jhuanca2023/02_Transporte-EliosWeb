/* Detalles Rossety · Página de favoritos (/favoritos): lista los productos marcados con el corazón */
(function () {
    var RS = window.RS, root = document.querySelector('.js-fav-page');
    if (!RS || !root) return;
    var grid = root.querySelector('.js-fav-grid'), empty = root.querySelector('.js-fav-empty'),
        bar = root.querySelector('.js-fav-bar'), total = root.querySelector('.js-fav-total');

    function render() {
        var list = RS.fav.list().map(function (id) { return RS.byId[id]; }).filter(Boolean);
        grid.innerHTML = list.map(function (p) { return RS.cardHTML(p); }).join('');
        total.textContent = list.length;
        bar.classList.toggle('rs-hidden', list.length === 0);
        empty.classList.toggle('rs-hidden', list.length !== 0);
        RS.fav.sync();
    }
    render();
    document.addEventListener('rs:fav', render);
})();
