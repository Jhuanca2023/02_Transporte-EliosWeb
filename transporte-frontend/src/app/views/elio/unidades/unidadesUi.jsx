import { Box, Button, IconButton, Typography } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { ELIO } from "../canvas/elioTheme";
import { authJWTConfig } from "app/authJWTConfig";

export const WEB = (authJWTConfig.domain || "").replace(/\/$/, "");

export const ESTADOS = {
  disponible: { label: "Disponible", color: "#2f7a12", bg: "rgba(79,174,31,.13)", dot: ELIO.green },
  reservada: { label: "Reservada", color: "#7a5a00", bg: "rgba(242,183,5,.18)", dot: "#f2b705" },
  vendida: { label: "Vendida", color: ELIO.muted, bg: ELIO.soft2, dot: ELIO.muted },
};
export const CONDICIONES = { nuevo: "Nuevo", seminuevo: "Seminuevo", usado: "Usado" };

/** Ruta guardada (assets/…, storage_…) → URL completa del sitio */
export const imgUrl = (src) => (!src ? "" : /^https?:\/\//.test(src) ? src : `${WEB}/${String(src).replace(/^\/+/, "")}`);

export const precioTxt = (u) => {
  if (!u.precio || Number(u.precio) <= 0) return "Precio a consultar";
  const n = Number(u.precio).toLocaleString("es-PE", { maximumFractionDigits: 0 });
  return `${u.moneda === "PEN" ? "S/" : "US$"} ${n}`;
};

export const botonPrincipal = {
  borderRadius: "999px", textTransform: "none", fontWeight: 600, px: 2.5, background: ELIO.blue,
  "&:hover": { background: ELIO.blue600 }, "&:active": { transform: "scale(0.97)" },
};

export function EstadoChip({ estado, sx }) {
  const e = ESTADOS[estado] || ESTADOS.disponible;
  return (
    <Box component="span" sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, px: 1.25, py: 0.4, borderRadius: "999px", fontSize: 12, fontWeight: 600, color: e.color, background: e.bg, ...sx }}>
      <Box component="span" sx={{ width: 7, height: 7, borderRadius: "50%", background: e.dot }} />{e.label}
    </Box>
  );
}

/** Paginación del panel: anterior / páginas / siguiente */
export function Paginador({ page, lastPage, total, perPage, onChange, unidad = ["resultado", "resultados"] }) {
  if (!total) return null;
  const desde = (page - 1) * perPage + 1;
  const hasta = Math.min(page * perPage, total);
  const nums = [];
  for (let i = 1; i <= lastPage; i++) {
    if (i === 1 || i === lastPage || Math.abs(i - page) <= 1) nums.push(i);
    else if (nums[nums.length - 1] !== "…") nums.push("…");
  }
  return (
    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1.5, mt: 2.5 }}>
      <Typography sx={{ fontSize: 13.5, color: ELIO.muted, fontVariantNumeric: "tabular-nums" }}>
        {desde}–{hasta} de {total} {total === 1 ? unidad[0] : unidad[1]}
      </Typography>
      {lastPage > 1 && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <IconButton aria-label="Página anterior" disabled={page <= 1} onClick={() => onChange(page - 1)} sx={{ background: "#fff", border: `1px solid ${ELIO.line}` }}><ChevronLeftIcon /></IconButton>
          {nums.map((n, i) => n === "…"
            ? <Box key={`e${i}`} sx={{ px: 0.75, color: ELIO.muted }}>…</Box>
            : (
              <Button key={n} onClick={() => onChange(n)} aria-current={n === page ? "page" : undefined}
                sx={{ minWidth: 38, height: 38, borderRadius: "50%", fontWeight: 600, fontVariantNumeric: "tabular-nums",
                  color: n === page ? "#fff" : ELIO.ink, background: n === page ? ELIO.blue : "transparent",
                  "&:hover": { background: n === page ? ELIO.blue600 : "rgba(0,98,160,.08)" } }}>
                {n}
              </Button>
            ))}
          <IconButton aria-label="Página siguiente" disabled={page >= lastPage} onClick={() => onChange(page + 1)} sx={{ background: "#fff", border: `1px solid ${ELIO.line}` }}><ChevronRightIcon /></IconButton>
        </Box>
      )}
    </Box>
  );
}
