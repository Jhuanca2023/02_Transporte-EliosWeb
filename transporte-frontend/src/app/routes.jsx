import { lazy } from "react";
import { Navigate } from "react-router-dom";

import AuthGuard from "./auth/AuthGuard";
import Loadable from "./components/Loadable";
import MatxLayout from "./components/MatxLayout/MatxLayout";
import sessionRoutes from "./views/sessions/session-routes";
import materialRoutes from "app/views/material-kit/MaterialRoutes";

// Admin de Transportes Elio — solo el núcleo (seguridad, menú, correo, mensajes).
// Las pantallas de la tienda anterior se archivaron en _archivo_motor/2026-12-09_rossety_tienda.
const Analytics = Loadable(lazy(() => import("app/views/dashboard/Analytics")));
const AppEchart = Loadable(lazy(() => import("app/views/charts/echarts/AppEchart")));
const UsuarioIndexPage = Loadable(lazy(() => import("app/views/usuarios/UsuarioIndexPage")));
const PerfilesIndexPage = Loadable(lazy(() => import("app/views/perfiles/PerfilesIndexPage")));
const RolesIndexPage = Loadable(lazy(() => import("app/views/roles/RolesIndexPage")));
const MenuIndexPage = Loadable(lazy(() => import("app/views/menu/MenuIndexPage")));
const MenuOrdenSidebarPage = Loadable(lazy(() => import("app/views/menu/MenuOrdenSidebarPage")));
const EtiquetasMenuIndexPage = Loadable(lazy(() => import("app/views/menu/EtiquetasMenuIndexPage")));
const ObjetosIndexPage = Loadable(lazy(() => import("app/views/objetos/ObjetosIndexPage")));
const ProfileIndexPage = Loadable(lazy(() => import("app/views/profile/ProfileIndexPage")));
const BackupIndexPage = Loadable(lazy(() => import("app/views/backup/BackupIndexPage")));
const EmailTemplatesIndexPage = Loadable(lazy(() => import("app/views/web/email_templates/EmailTemplatesIndexPage")));
const MetadatosPaginaIndexPage = Loadable(lazy(() => import("app/views/metadatospagina/MetadatosPaginaIndexPage")));
const AuthProveedorIndexPage = Loadable(lazy(() => import("app/views/configuracion/auth/AuthProveedorIndexPage")));
const FaviconConfigPage = Loadable(lazy(() => import("app/views/configuracion/favicon/FaviconConfigPage")));
const ContactoMensajesIndexPage = Loadable(lazy(() => import("app/views/web/contacto_mensajes/ContactoMensajesIndexPage")));
const ElioCanvasPage = Loadable(lazy(() => import("app/views/elio/ElioCanvasPage")));
const ConvocatoriasPage = Loadable(lazy(() => import("app/views/elio/bolsa/ConvocatoriasPage")));
const PostulacionesPage = Loadable(lazy(() => import("app/views/elio/bolsa/PostulacionesPage")));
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
      { path: "/dashboard/default", element: <Analytics /> },
      { path: "/charts/echarts", element: <AppEchart /> },
      { path: "/usuarios/index", element: <UsuarioIndexPage /> },
      { path: "/perfiles/index", element: <PerfilesIndexPage /> },
      { path: "/roles/index", element: <RolesIndexPage /> },
      { path: "/menu/index", element: <MenuIndexPage /> },
      { path: "/menu/orden", element: <MenuOrdenSidebarPage /> },
      { path: "/administracion-etiquetas/index", element: <EtiquetasMenuIndexPage /> },
      { path: "/objetos/index", element: <ObjetosIndexPage /> },
      { path: "/profile/index", element: <ProfileIndexPage /> },
      { path: "/backup/index", element: <BackupIndexPage /> },
      { path: "/plantillas-correo/index", element: <EmailTemplatesIndexPage /> },
      { path: "/metadatospagina/index", element: <MetadatosPaginaIndexPage /> },
      { path: "/configuracion/auth-proveedor", element: <AuthProveedorIndexPage /> },
      { path: "/configuracion/favicon", element: <FaviconConfigPage /> },
      { path: "/contacto-mensajes/index", element: <ContactoMensajesIndexPage /> },
      { path: "/sitio-web", element: <Navigate to="/sitio-web/inicio" replace /> },
      { path: "/sitio-web/:slug", element: <ElioCanvasPage /> },
      { path: "/bolsa/convocatorias", element: <ConvocatoriasPage /> },
      { path: "/bolsa/postulaciones", element: <PostulacionesPage /> },
      { path: "/informe-sistema/index", element: <InformeSistemaPage /> },
      { path: "/informe_sistema/index", element: <Navigate to="/informe-sistema/index" replace /> },
      // Cualquier pantalla retirada vuelve al inicio del panel
      { path: "*", element: <Navigate to="/dashboard/default" replace /> }
    ]
  },

  ...sessionRoutes
];

export default routes;
