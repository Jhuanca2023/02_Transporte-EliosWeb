import ContactoMensajesIndexPage from "app/views/web/contacto_mensajes/ContactoMensajesIndexPage";

/** Solicitudes de información recibidas desde Venta de unidades (misma bandeja, filtrada). */
export default function SolicitudesPage() {
  return (
    <ContactoMensajesIndexPage
      origenFijo="web-unidades"
      titulo="Solicitudes de unidades"
      subtitulo="Pedidos de información enviados con el botón Solicitar información de cada unidad"
    />
  );
}
