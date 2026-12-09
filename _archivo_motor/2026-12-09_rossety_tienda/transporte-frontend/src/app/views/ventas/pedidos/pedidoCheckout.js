export function pedidoCheckout(pedido = {}) {
  const detalle = pedido.rs_checkout_detalle || {};
  const pago = detalle.pago || {};
  const tipo = String(pedido.radio_tipo_pago || '').toLowerCase();
  const esWhatsApp = pago.codigo === 'whatsapp' || tipo === 'whatsapp'
    || String(pedido.metodo_pago || '').toLowerCase() === 'whatsapp';
  const manual = ['yape', 'transferencia'].includes(pago.codigo);
  const enLinea = !esWhatsApp && !manual && (pedido.metodo_pago === 'Pago Online' || Number(pedido.radio_metodo_pago) === 1);
  const entrega = detalle.entrega || {};
  const normalizar = (s) => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();
  const cliente = [pedido.direccion_envio_nombre, pedido.direccion_envio_apellido].filter(Boolean).join(' ') || pedido.cliente_nombre;
  const telefono = (s) => String(s || '').replace(/\D/g, '').slice(-9);
  const mostrarDestinatario = Boolean(entrega.destinatario) && (normalizar(entrega.destinatario) !== normalizar(cliente)
    || (entrega.telefono && telefono(entrega.telefono) !== telefono(pedido.direccion_envio_telefono)));
  return {
    detalle,
    entrega,
    mostrarDestinatario,
    esWhatsApp,
    esContraEntrega: !esWhatsApp && !manual && !enLinea,
    canal: esWhatsApp ? 'Pedido por WhatsApp'
      : (pago.nombre || pedido.pasarela_metodo || (enLinea ? 'Tarjeta / Pasarela Online' : 'Pago contra entrega')),
    modalidad: esWhatsApp || manual ? 'Pago por coordinar'
      : (tipo === 'yape' ? 'Yape con DESCUENTO' : 'Pago Normal'),
    enLinea,
    envioPendiente: Boolean(entrega.por_coordinar),
    envioTexto: entrega.nota_costo || 'Por coordinar',
  };
}
