/**
 * Rutas registradas en el SPA admin (React Router).
 * Mantener alineado con src/app/routes.jsx y materialRoutes / sessionRoutes.
 */
export const ADMIN_SPA_ROUTES = [
  { path: "/", label: "Redirección inicio", grupo: "admin" },
  { path: "/dashboard/default", label: "Dashboard", grupo: "admin" },
  { path: "/charts/echarts", label: "Gráficos ECharts", grupo: "admin" },
  { path: "/plantillas-correo/index", label: "Plantillas de correo", grupo: "admin" },
  { path: "/backup/index", label: "Backup", grupo: "admin" },
  { path: "/usuarios/index", label: "Usuarios", grupo: "admin" },
  { path: "/perfiles/index", label: "Perfiles", grupo: "admin" },
  { path: "/roles/index", label: "Roles", grupo: "admin" },
  { path: "/menu/index", label: "Menú", grupo: "admin" },
  { path: "/menu/orden", label: "Orden de mi menú", grupo: "admin" },
  { path: "/objetos/index", label: "Objetos", grupo: "admin" },
  { path: "/profile/index", label: "Mi perfil", grupo: "admin" },
  { path: "/metadatospagina/index", label: "Metadatos página", grupo: "admin" },
  { path: "/configuracion/auth-proveedor", label: "Auth proveedor", grupo: "admin" },
  { path: "/configuracion/favicon", label: "Favicon", grupo: "admin" },
  { path: "/contacto-mensajes/index", label: "Mensajes contacto", grupo: "admin" },
  { path: "/unidades/lista", label: "Venta de unidades: unidades", grupo: "admin" },
  { path: "/unidades/nueva", label: "Venta de unidades: nueva unidad", grupo: "admin" },
  { path: "/unidades/categorias", label: "Venta de unidades: categorías", grupo: "admin" },
  { path: "/unidades/solicitudes", label: "Venta de unidades: solicitudes", grupo: "admin" },
  { path: "/informe-sistema/index", label: "Informe sistema", grupo: "admin" },
  { path: "/material/table", label: "Material: Table", grupo: "material" },
  { path: "/material/form", label: "Material: Form", grupo: "material" },
  { path: "/material/buttons", label: "Material: Buttons", grupo: "material" },
  { path: "/material/icons", label: "Material: Icons", grupo: "material" },
  { path: "/material/progress", label: "Material: Progress", grupo: "material" },
  { path: "/material/menu", label: "Material: Menu", grupo: "material" },
  { path: "/material/checkbox", label: "Material: Checkbox", grupo: "material" },
  { path: "/material/switch", label: "Material: Switch", grupo: "material" },
  { path: "/material/radio", label: "Material: Radio", grupo: "material" },
  { path: "/material/slider", label: "Material: Slider", grupo: "material" },
  { path: "/material/autocomplete", label: "Material: Autocomplete", grupo: "material" },
  { path: "/material/expansion-panel", label: "Material: Expansion panel", grupo: "material" },
  { path: "/material/dialog", label: "Material: Dialog", grupo: "material" },
  { path: "/material/snackbar", label: "Material: Snackbar", grupo: "material" },
  { path: "/session/signup", label: "Registro", grupo: "session" },
  { path: "/session/signin", label: "Iniciar sesión", grupo: "session" },
  { path: "/session/oauth-callback", label: "OAuth callback", grupo: "session" },
  { path: "/session/two-factor", label: "2FA", grupo: "session" },
  { path: "/session/two-factor-setup", label: "Configurar 2FA", grupo: "session" },
  { path: "/session/forgot-password", label: "Recuperar contraseña", grupo: "session" },
];

export function normalizePath(url) {
  if (!url || typeof url !== "string") return "";
  const t = url.trim();
  if (!t) return "";
  if (/^https?:\/\//i.test(t) || t.startsWith("#")) return t;
  return t.startsWith("/") ? t : `/${t}`;
}
