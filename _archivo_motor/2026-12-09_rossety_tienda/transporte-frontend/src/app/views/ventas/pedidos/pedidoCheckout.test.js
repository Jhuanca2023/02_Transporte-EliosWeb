import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedidoCheckout } from './pedidoCheckout.js';

test('WhatsApp no se interpreta como contra entrega aunque el procedimiento devuelva cero', () => {
  for (const pedido of [
    { radio_metodo_pago: 0, radio_tipo_pago: 'whatsapp' },
    { radio_metodo_pago: '0', metodo_pago: 'WhatsApp' },
    { radio_metodo_pago: 1, rs_checkout_detalle: { pago: { codigo: 'whatsapp' } } },
  ]) {
    const info = pedidoCheckout(pedido);
    assert.equal(info.canal, 'Pedido por WhatsApp');
    assert.equal(info.modalidad, 'Pago por coordinar');
    assert.equal(info.esContraEntrega, false);
    assert.equal(info.enLinea, false);
  }
});

test('los pedidos anteriores mantienen la distinción entre pago online y contra entrega', () => {
  assert.equal(pedidoCheckout({ radio_metodo_pago: '1' }).enLinea, true);
  assert.equal(pedidoCheckout({ radio_metodo_pago: 0 }).esContraEntrega, true);
  assert.equal(pedidoCheckout({ radio_tipo_pago: 'yape' }).modalidad, 'Yape con DESCUENTO');
});

test('el pago manual y el flete pendiente conservan su significado', () => {
  const info = pedidoCheckout({ radio_metodo_pago: 1, rs_checkout_detalle: {
    pago: { codigo: 'transferencia', nombre: 'Transferencia bancaria' },
    entrega: { por_coordinar: true, nota_costo: 'Flete a cargo del cliente' },
    dedicatoria: 'Primera línea\nSegunda línea',
  } });
  assert.equal(info.canal, 'Transferencia bancaria');
  assert.equal(info.enLinea, false);
  assert.equal(info.esContraEntrega, false);
  assert.equal(info.envioPendiente, true);
  assert.equal(info.envioTexto, 'Flete a cargo del cliente');
  assert.equal(info.detalle.dedicatoria, 'Primera línea\nSegunda línea');
});

test('se muestra el destinatario solo si cambia respecto del comprador', () => {
  const pedido = { cliente_nombre: 'Jose Huanca', direccion_envio_telefono: '913395342', rs_checkout_detalle: {
    entrega: { destinatario: '  Jose   Huanca ', telefono: '+51 913 395 342' },
  } };
  assert.equal(pedidoCheckout(pedido).mostrarDestinatario, false);
  pedido.rs_checkout_detalle.entrega.destinatario = 'Otra persona';
  assert.equal(pedidoCheckout(pedido).mostrarDestinatario, true);
  pedido.rs_checkout_detalle.entrega.destinatario = 'Jose Huanca';
  pedido.rs_checkout_detalle.entrega.telefono = '999999999';
  assert.equal(pedidoCheckout(pedido).mostrarDestinatario, true);
});
