import { lazy } from "react";
import { Navigate } from "react-router-dom";

import AuthGuard from "./auth/AuthGuard";
import Loadable from "./components/Loadable";
import MatxLayout from "./components/MatxLayout/MatxLayout";
import sessionRoutes from "./views/sessions/session-routes";
import materialRoutes from "app/views/material-kit/MaterialRoutes";
// E-CHART PAGE
const AppEchart = Loadable(lazy(() => import("app/views/charts/echarts/AppEchart")));
const EmailTemplatesIndexPage = Loadable(lazy(() => import("app/views/web/email_templates/EmailTemplatesIndexPage")));
const NewsletterIndexPage = Loadable(lazy(() => import("app/views/web/newsletter/NewsletterIndexPage")));
// DASHBOARD PAGE
const Analytics = Loadable(lazy(() => import("app/views/dashboard/Analytics")));

// jorge <Inicio de actividades>
const ClientesVentasIndexPage = Loadable(lazy(() => import("app/views/clientes/ClientesIndexPage")));
const EmpleadosIndexPage = Loadable(lazy(() => import("app/views/empleados/EmpleadosIndexPage")));
const VendedorIndexPage = Loadable(lazy(() => import("app/views/vendedor/VendedorIndexPage")));

const PerfilesIndexPage = Loadable(lazy(() => import("app/views/perfiles/PerfilesIndexPage")));
const RolesIndexPage = Loadable(lazy(() => import("app/views/roles/RolesIndexPage")));
const MenuIndexPage = Loadable(lazy(() => import("app/views/menu/MenuIndexPage")));
const MenuOrdenSidebarPage = Loadable(lazy(() => import("app/views/menu/MenuOrdenSidebarPage")));
const EtiquetasMenuIndexPage = Loadable(lazy(() => import("app/views/menu/EtiquetasMenuIndexPage")));
const ObjetosIndexPage = Loadable(lazy(() => import("app/views/objetos/ObjetosIndexPage")));
const UsuarioIndexPage = Loadable(lazy(() => import("app/views/usuarios/UsuarioIndexPage")));
const ProfileIndexPage = Loadable(lazy(() => import("app/views/profile/ProfileIndexPage")));

const ProductoIndexPage = Loadable(lazy(() => import("app/views/producto/ProductoIndexPage")));
const ProductoImportPage = Loadable(lazy(() => import("app/views/producto/ProductoImportPage")));
const FooterIndexPage = Loadable(lazy(() => import("app/views/web/footer/FooterIndexPage")));
const SliderIndexPage = Loadable(lazy(() => import("app/views/web/slider/SliderIndexPage")));
// const MasVendidosIndexPage = Loadable(lazy(() => import("app/views/web/masvendidos/MasVendidosIndexPage")));
const AboutIndexPage = Loadable(lazy(() => import("app/views/web/about/AboutIndexPage")));
const PlanesIndexPage = Loadable(lazy(() => import("app/views/web/planes/PlanesIndexPage")));

const PedidosIndexPage = Loadable(lazy(() => import("app/views/ventas/pedidos/PedidosIndexPage")));
const FacturasIndexPage = Loadable(lazy(() => import("app/views/ventas/facturas/FacturasIndexPage")));
const BalanceVentasIndexPage = Loadable(lazy(() => import("app/views/ventas/balance_ventas/BalanceVentasIndexPage")));
const CategoriaIndexPage = Loadable(lazy(() => import("app/views/categoria/CategoriaIndexPage")));

const PromocionIndexPage = Loadable(lazy(() => import("app/views/promocion/PromocionIndexPage")));
const OfertaDelDiaIndexPage = Loadable(lazy(() => import("app/views/ofertas/OfertaDelDiaIndexPage")));
const MetadatosPaginaIndexPage = Loadable(lazy(() => import("app/views/metadatospagina/MetadatosPaginaIndexPage")));
const EnviosIndexPage = Loadable(lazy(() => import("app/views/envios/EnviosIndexPage")));
const PopularIndexPage = Loadable(lazy(() => import("app/views/web/popular_categoria/PopularIndexPage")));
const LibroReclamoIndexPage = Loadable(lazy(() => import("app/views/web/libro_reclamo/LibroReclamoIndexPage")));
const PasarelaIndexPage = Loadable(lazy(() => import("app/views/configuracion/pasarela/PasarelaIndexPage")));
const DeliveryIndexPage = Loadable(lazy(() => import("app/views/delivery/DeliveryIndexPage")));
const AuthProveedorIndexPage = Loadable(lazy(() => import("app/views/configuracion/auth/AuthProveedorIndexPage")));
const FaviconConfigPage = Loadable(lazy(() => import("app/views/configuracion/favicon/FaviconConfigPage")));
const BackupIndexPage = Loadable(lazy(() => import("app/views/backup/BackupIndexPage")));
const BeneficioIndexPage = Loadable(lazy(() => import("app/views/web/beneficio/BeneficioIndexPage")));
const LegalRossetyIndexPage = Loadable(lazy(() => import("app/views/web/legal_rossety/LegalRossetyIndexPage")));
const FaqIndexPage = Loadable(lazy(() => import("app/views/web/faq/FaqRossetyIndexPage")));
const NuestroEquipoIndexPage = Loadable(lazy(() => import("app/views/web/nuestro_equipo/NuestroEquipoIndexPage")));
const TestimoniosIndexPage = Loadable(lazy(() => import("app/views/web/testimonios/TestimoniosIndexPage")));
const HeaderIndexPage      = Loadable(lazy(() => import("app/views/web/header/HeaderIndexPage")));
const CarruselIndexPage    = Loadable(lazy(() => import("app/views/web/carrusel/CarruselIndexPage")));
const ContadoresIndexPage  = Loadable(lazy(() => import("app/views/web/contadores/ContadoresIndexPage")));
const PaginaNosotrosIndexPage = Loadable(lazy(() => import("app/views/web/pagina_nosotros/PaginaNosotrosIndexPage")));
const PaginaProductosIndexPage = Loadable(lazy(() => import("app/views/web/pagina_productos/PaginaProductosIndexPage")));
const PaginaMaquinariasIndexPage = Loadable(lazy(() => import("app/views/web/pagina_maquinarias/PaginaMaquinariasIndexPage")));
const PaginaContactoIndexPage = Loadable(lazy(() => import("app/views/web/pagina_contacto/PaginaContactoIndexPage")));
const ProductoDestacadoIndexPage = Loadable(lazy(() => import("app/views/web/mas_pedidos/MasPedidosIndexPage")));
const HomeColeccionIndexPage = Loadable(lazy(() => import("app/views/web/home_coleccion/HomeColeccionIndexPage")));
const PopupPromoIndexPage   = Loadable(lazy(() => import("app/views/web/popup_promo/PopupPromoIndexPage")));
const ProductoCatalogoIndexPage = Loadable(lazy(() => import("app/views/web/producto_catalogo/ProductoCatalogoIndexPage")));
const LineaProductoIndexPage = Loadable(lazy(() => import("app/views/web/linea_producto/LineaProductoIndexPage")));
const VideosIndexPage = Loadable(lazy(() => import("app/views/web/videos/VideosIndexPage")));
const WebClientesIndexPage = Loadable(lazy(() => import("app/views/web/clientes/ClientesIndexPage")));
const PromoBloqueIndexPage = Loadable(lazy(() => import("app/views/web/promo_bloque/PromoBloqueIndexPage")));
const PaginaGaleriaIndexPage = Loadable(lazy(() => import("app/views/web/pagina_galeria/PaginaGaleriaIndexPage")));
const LookbookIndexPage = Loadable(lazy(() => import("app/views/web/lookbook/LookbookIndexPage")));
const FooterBannerIndexPage = Loadable(lazy(() => import("app/views/web/footer_banner/FooterBannerIndexPage")));
const ContactoMensajesIndexPage = Loadable(lazy(() => import("app/views/web/contacto_mensajes/ContactoMensajesIndexPage")));
const WhatsappConfigIndexPage = Loadable(lazy(() => import("app/views/web/whatsapp/WhatsappConfigIndexPage")));
const PasosPedidoIndexPage = Loadable(lazy(() => import("app/views/web/pasos_pedido/PasosPedidoIndexPage")));
const CuentasPagoIndexPage = Loadable(lazy(() => import("app/views/web/cuentas_pago/CuentasPagoIndexPage")));
const HeroRossetyIndexPage = Loadable(lazy(() => import("app/views/web/hero_rossety/HeroRossetyIndexPage")));
const RamosDetallesIndexPage = Loadable(lazy(() => import("app/views/web/ramos_detalles/RamosDetallesIndexPage")));
const CajasIndexPage = Loadable(lazy(() => import("app/views/web/cajas/CajasIndexPage")));
const HotWheelsIndexPage = Loadable(lazy(() => import("app/views/web/hot_wheels/HotWheelsIndexPage")));
const CheckoutConfigIndexPage = Loadable(lazy(() => import("app/views/web/checkout_config/CheckoutConfigIndexPage")));
const TemporadaIndexPage = Loadable(lazy(() => import("app/views/web/temporada/TemporadaIndexPage")));
const ListaDetalleConfigIndexPage = Loadable(lazy(() => import("app/views/web/carrito/ListaDetalleConfigIndexPage")));
const AboutCaracteristicaIndexPage = Loadable(lazy(() => import("app/views/web/about_caracteristica/AboutCaracteristicaIndexPage")));
const ConfianzaItemIndexPage = Loadable(lazy(() => import("app/views/web/confianza_item/ConfianzaItemIndexPage")));
const InformeSistemaPage = Loadable(lazy(() => import("app/views/informe_sistema/InformeSistemaPage")));
const routes = [
  { path: "/", element: <Navigate to="dashboard/default" /> },
  {
    element: (
      <AuthGuard>
        <MatxLayout />
      </AuthGuard>
    ),
    children: [
      ...materialRoutes,

      // jorge <Inicio de actividades>
      { path: "/clientes-ventas/index", element: <ClientesVentasIndexPage /> },
      { path: "/empleados/index", element: <EmpleadosIndexPage /> },
      { path: "/vendedor/index", element: <VendedorIndexPage /> },
      { path: "/backup/index", element: <BackupIndexPage /> },
      { path: "/beneficio/index", element: <BeneficioIndexPage /> },
      { path: "/usuarios/index", element: <UsuarioIndexPage /> },
      { path: "/perfiles/index", element: <PerfilesIndexPage /> },
      { path: "/roles/index", element: <RolesIndexPage /> },
      { path: "/menu/index", element: <MenuIndexPage /> },
      { path: "/menu/orden", element: <MenuOrdenSidebarPage /> },
      { path: "/administracion-etiquetas/index", element: <EtiquetasMenuIndexPage /> },
      { path: "/objetos/index", element: <ObjetosIndexPage /> },
      { path: "/profile/index", element: <ProfileIndexPage /> },

      { path: "/producto/index", element: <ProductoIndexPage /> },
      { path: "/producto/importar", element: <ProductoImportPage /> },
      { path: "/footer/index", element: <FooterIndexPage /> },
      { path: "/slider/index", element: <SliderIndexPage /> },
      { path: "/about/index", element: <AboutIndexPage /> },
      { path: "/planes/index", element: <PlanesIndexPage /> },
      { path: "/nuestro_equipo/index", element: <NuestroEquipoIndexPage /> },


      { path: "/plantillas-correo/index", element: <EmailTemplatesIndexPage /> },
      { path: "/suscripciones/index", element: <NewsletterIndexPage /> },
      { path: "/pedidos/index", element: <PedidosIndexPage /> },
      { path: "/facturas/index", element: <FacturasIndexPage /> },
      { path: "/balance_ventas/index", element: <BalanceVentasIndexPage /> },
      { path: "/categoria/index", element: <CategoriaIndexPage /> },
      { path: "/promocion/index", element: <PromocionIndexPage /> },
      { path: "/ofertas/index", element: <OfertaDelDiaIndexPage /> },
      { path: "/metadatospagina/index", element: <MetadatosPaginaIndexPage /> },
      { path: "/envios/index", element: <EnviosIndexPage /> },
      { path: "/popular/index", element: <PopularIndexPage /> },
      { path: "/libro_reclamo/index", element: <LibroReclamoIndexPage /> },
      { path: "/configuracion/pasarela", element: <PasarelaIndexPage /> },
      { path: "/delivery/index", element: <DeliveryIndexPage /> },
      { path: "/configuracion/auth-proveedor", element: <AuthProveedorIndexPage /> },
      { path: "/configuracion/favicon", element: <FaviconConfigPage /> },
      { path: "/dashboard/default", element: <Analytics /> },
      { path: "/charts/echarts", element: <AppEchart /> },

      { path: "/faq/index", element: <FaqIndexPage /> },
      { path: "/legal-rossety/index", element: <LegalRossetyIndexPage /> },
      { path: "/testimonios/index", element: <TestimoniosIndexPage /> },
      { path: "/header/index", element: <HeaderIndexPage /> },
      { path: "/carrusel/index", element: <CarruselIndexPage /> },
      { path: "/nuestros-clientes/index", element: <CarruselIndexPage /> },
      { path: "/lookbook/index", element: <LookbookIndexPage /> },
      { path: "/footer-banner/index", element: <FooterBannerIndexPage /> },
      { path: "/contadores/index", element: <ContadoresIndexPage /> },
      { path: "/pagina-nosotros/index", element: <PaginaNosotrosIndexPage /> },
      { path: "/pagina-productos/index", element: <PaginaProductosIndexPage /> },
      { path: "/pagina-maquinarias/index", element: <PaginaMaquinariasIndexPage /> },
      { path: "/pagina-contacto/index", element: <PaginaContactoIndexPage /> },
      { path: "/producto-destacado/index", element: <ProductoDestacadoIndexPage /> },
      { path: "/home-coleccion/index", element: <HomeColeccionIndexPage /> },
      { path: "/popup-promo/index",   element: <PopupPromoIndexPage /> },
      { path: "/producto-catalogo/index", element: <ProductoCatalogoIndexPage /> },
      { path: "/linea-producto/index", element: <LineaProductoIndexPage /> },
      { path: "/videos/index", element: <VideosIndexPage /> },
      { path: "/clientes/index", element: <WebClientesIndexPage /> },
      { path: "/promo-bloque/index", element: <PromoBloqueIndexPage /> },
      { path: "/pagina-galeria/index", element: <PaginaGaleriaIndexPage /> },
      { path: "/contacto-mensajes/index", element: <ContactoMensajesIndexPage /> },
      { path: "/whatsapp/index", element: <WhatsappConfigIndexPage /> },
      { path: "/pasos-pedido/index", element: <PasosPedidoIndexPage /> },
      { path: "/cuentas-pago/index", element: <CuentasPagoIndexPage /> },
      { path: "/hero-slide/index", element: <HeroRossetyIndexPage /> },
      { path: "/hero-card/index", element: <HeroRossetyIndexPage /> },
      { path: "/temporada/index", element: <TemporadaIndexPage /> },
      { path: "/checkout-config/index", element: <CheckoutConfigIndexPage /> },
      { path: "/cajas/index", element: <CajasIndexPage /> },
      { path: "/hot-wheels/index", element: <HotWheelsIndexPage /> },
      { path: "/ramos-detalles/index", element: <RamosDetallesIndexPage /> },
      { path: "/lista-detalle/index", element: <ListaDetalleConfigIndexPage /> },
      { path: "/about-caracteristica/index", element: <AboutCaracteristicaIndexPage /> },
      { path: "/confianza-item/index", element: <ConfianzaItemIndexPage /> },
      { path: "/informe-sistema/index", element: <InformeSistemaPage /> },
      { path: "/informe_sistema/index", element: <Navigate to="/informe-sistema/index" replace /> },
    ]
  },

  // session pages route
  ...sessionRoutes
];

export default routes;
