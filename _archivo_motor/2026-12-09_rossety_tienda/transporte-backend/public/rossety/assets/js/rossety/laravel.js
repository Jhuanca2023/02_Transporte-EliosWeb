/* Puente: el carrito visual sigue en el navegador y el pedido se registra en Laravel. */
(function () {
    function token() {
        var m = document.querySelector('meta[name="csrf-token"]');
        return m ? m.getAttribute('content') : '';
    }

    function restaurar(btn) {
        btn.disabled = false;
        btn.textContent = btn.dataset.label || 'Finalizar compra';
    }

    window.RS_PLACE_ORDER = function (order, btn) {
        fetch('/rossety/pedido', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': token(),
                'Accept': 'application/json'
            },
            body: JSON.stringify(order)
        }).then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
            .then(function (res) {
                if (!res.ok || res.body.success === false) {
                    restaurar(btn);
                    var m = res.body.message || 'No se pudo registrar el pedido.';
                    var box = document.querySelector('.js-pay-err');
                    if (box) { box.textContent = m; box.hidden = false; } else { alert(m); }
                    return;
                }
                var codigo = null;
                if (Array.isArray(res.body.result)) codigo = res.body.result[0];
                if (codigo) order.id = codigo;
                var wa = res.body.whatsapp_url || '';
                if (wa) order.whatsapp = wa;
                if (res.body.total_final != null) order.total = res.body.total_final;
                if (res.body.envio_costo != null) order.envioCosto = res.body.envio_costo;
                try { sessionStorage.setItem('rs_order', JSON.stringify(order)); sessionStorage.removeItem('rp_state'); } catch (e) { /* sin almacenamiento */ }
                if (wa && res.body.abrir_whatsapp !== false) window.open(wa, '_blank', 'noopener');
                if (window.RS && RS.cart) RS.cart.clear();
                window.location.href = '/gracias';
            }).catch(function () {
                restaurar(btn);
                var box = document.querySelector('.js-pay-err');
                if (box) { box.textContent = 'No se pudo conectar con la tienda. Inténtalo otra vez.'; box.hidden = false; } else { alert('No se pudo conectar con la tienda.'); }
            });
    };
})();
