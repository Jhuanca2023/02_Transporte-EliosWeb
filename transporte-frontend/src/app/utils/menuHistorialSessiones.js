/**
 * Cache local del historial de menús frecuentes por usuario.
 * Clave: menu_historial_sessiones_{idUsuario}
 */
const PREFIX = "menu_historial_sessiones_";
export const MENU_HISTORIAL_MAX = 6;

const EXCLUDE = new Set([
  "/",
  "/dashboard",
  "/dashboard/default",
  "/profile/index",
  "/signin",
  "/login",
]);

export function historialStorageKey(userId) {
  return `${PREFIX}${userId || "guest"}`;
}

export function normalizeMenuPath(path) {
  if (!path) return "";
  let p = String(path).trim();
  if (!p) return "";
  if (!p.startsWith("/")) p = `/${p}`;
  if (p.startsWith("/admin/")) p = `/${p.slice(7)}`;
  else if (p === "/admin") p = "/";
  return p.replace(/\/$/, "") || "/";
}

export function isExcludedMenuPath(path) {
  return EXCLUDE.has(normalizeMenuPath(path));
}

export function readHistorialLocal(userId) {
  try {
    const raw = localStorage.getItem(historialStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeHistorialLocal(userId, items) {
  try {
    localStorage.setItem(
      historialStorageKey(userId),
      JSON.stringify(Array.isArray(items) ? items.slice(0, 40) : [])
    );
  } catch {
    /* ignore quota */
  }
}

/** Quita una ruta del cache local, o todo el cache si no se pasa `path`. */
export function removeHistorialLocal(userId, path) {
  if (!path) {
    writeHistorialLocal(userId, []);
    return [];
  }
  const key = normalizeMenuPath(path);
  const list = readHistorialLocal(userId).filter(
    (i) => normalizeMenuPath(i.path) !== key
  );
  writeHistorialLocal(userId, list);
  return rankHistorial(list);
}

/** Top N por visitas (luego última visita). */
export function rankHistorial(items, limit = MENU_HISTORIAL_MAX) {
  return [...(items || [])]
    .filter((i) => i?.path && !isExcludedMenuPath(i.path) && (i.visitas || 0) > 0)
    .sort((a, b) => {
      const dv = (b.visitas || 0) - (a.visitas || 0);
      if (dv !== 0) return dv;
      return String(b.ultima_visita || "").localeCompare(String(a.ultima_visita || ""));
    })
    .slice(0, limit);
}

/**
 * Incrementa visita en cache local y retorna top chips.
 */
export function bumpHistorialLocal(userId, { path, titulo, icon }) {
  const key = normalizeMenuPath(path);
  if (!key || isExcludedMenuPath(key)) {
    return rankHistorial(readHistorialLocal(userId));
  }

  const now = new Date().toISOString();
  const list = readHistorialLocal(userId);
  const idx = list.findIndex((i) => normalizeMenuPath(i.path) === key);
  if (idx >= 0) {
    list[idx] = {
      ...list[idx],
      titulo: titulo || list[idx].titulo,
      icon: icon || list[idx].icon,
      visitas: (list[idx].visitas || 0) + 1,
      ultima_visita: now,
    };
  } else {
    list.push({
      path: key,
      titulo: titulo || key,
      icon: icon || null,
      visitas: 1,
      ultima_visita: now,
    });
  }
  writeHistorialLocal(userId, list);
  return rankHistorial(list);
}
