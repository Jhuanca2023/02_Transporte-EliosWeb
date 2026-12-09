import React, { useEffect, useRef, useCallback } from "react";
import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";

const PreviewWrap = styled(Box)(() => ({
  borderRadius: 12,
  overflow: "hidden",
  backgroundColor: "#16130F",
  border: "1px solid rgba(196,163,90,0.35)",
}));

// Aspecto 16:6 — similar al hero real del sitio
const ASPECT = 160 / 320;

// ─── Zonas de edición ────────────────────────────────────────────────────────
const ZONES = [
  {
    id:     "contenido",
    hit:    { top: "0%",  left: "0%", width: "100%", height: "72%" },
    pencil: { top: "6%",  left: "50%", transform: "translateX(-50%)" },
    label:  "✏ Editar imagen, título y subtítulo",
    color:  "#e7b669",
  },
  {
    id:     "boton",
    hit:    { top: "72%", left: "0%", width: "100%", height: "28%" },
    pencil: { bottom: "8%", left: "50%", transform: "translateX(-50%)" },
    label:  "✏ Editar botón y enlace",
    color:  "#C4A35A",
  },
];

const stripHtml = (str) => {
  if (!str) return "";
  return String(str)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
};

const wrapText = (ctx, text, maxWidth, maxLines = 3) => {
  if (!text) return [];
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
};

// Colores del hero de la web (public/temp02/css/hero-slider.css)
const HERO = {
  black: "#16130F",
  gold: "#C4A35A",
  goldLight: "#e7b669",
  font: "'Montserrat', system-ui, sans-serif",
};

// letterSpacing en canvas (Chrome/Edge); en otros navegadores se ignora
const setSpacing = (ctx, px) => {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`;
};

// ─── Dibuja el slide igual que el hero de la web (.vl-hero) ─────────────
// Orden: subtítulo dorado (eyebrow) → título → descripción → botón dorado
const drawSlide = (ctx, W, H, imageUrl, slide, token) => {
  const s = W / 320;

  const paint = () => {
    if (!token.valid) return;

    // Overlay .vl-hero__overlay: negro cálido de izquierda a derecha + base
    const g1 = ctx.createLinearGradient(0, 0, W, 0);
    g1.addColorStop(0, "rgba(22,19,15,0.92)");
    g1.addColorStop(0.38, "rgba(22,19,15,0.72)");
    g1.addColorStop(0.75, "rgba(22,19,15,0.18)");
    g1.addColorStop(1, "rgba(22,19,15,0.05)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createLinearGradient(0, H, 0, H * 0.65);
    g2.addColorStop(0, "rgba(22,19,15,0.55)");
    g2.addColorStop(1, "rgba(22,19,15,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    const padL = 26 * s;
    const eyebrow = stripHtml(slide.subtitulo).toUpperCase();
    const titulo = stripHtml(slide.titulo);
    const texto = stripHtml(slide.descripcion);
    const btnTxt = stripHtml(slide.texto_boton).toUpperCase();

    // Medidas (proporcionales al hero real)
    const eyebrowSize = 4.4 * s;
    const titleSize = 15 * s;
    const titleLineH = titleSize * 1.06;
    const textSize = 5.6 * s;
    const textLineH = textSize * 1.65;
    const btnH = 13 * s;

    ctx.save();
    ctx.font = `700 ${titleSize}px ${HERO.font}`;
    const titleLines = titulo ? wrapText(ctx, titulo, W * 0.52, 3) : [];
    ctx.font = `400 ${textSize}px ${HERO.font}`;
    const textLines = texto ? wrapText(ctx, texto, W * 0.46, 3) : [];
    ctx.restore();

    // Altura total del bloque para centrarlo verticalmente (como flex center)
    let blockH = 0;
    if (eyebrow) blockH += eyebrowSize + 8 * s;
    if (titleLines.length) blockH += titleLines.length * titleLineH + 7 * s;
    if (textLines.length) blockH += textLines.length * textLineH + 10 * s;
    if (btnTxt) blockH += btnH;
    let y = Math.max(10 * s, (H - blockH) / 2 - 6 * s);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";

    // ── Subtítulo = etiqueta dorada con línea (.vl-hero__eyebrow) ──────────
    if (eyebrow) {
      ctx.save();
      ctx.fillStyle = HERO.goldLight;
      ctx.fillRect(padL, y + eyebrowSize / 2, 12 * s, Math.max(1, 0.35 * s));
      ctx.font = `600 ${eyebrowSize}px ${HERO.font}`;
      setSpacing(ctx, 1.4 * s);
      ctx.fillText(eyebrow, padL + 16 * s, y);
      ctx.restore();
      y += eyebrowSize + 8 * s;
    }

    // ── Título (.vl-hero__title): Montserrat 700 blanco ───────────────────
    if (titleLines.length) {
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.font = `700 ${titleSize}px ${HERO.font}`;
      titleLines.forEach((ln) => { ctx.fillText(ln, padL, y); y += titleLineH; });
      ctx.restore();
      y += 7 * s;
    }

    // ── Descripción (.vl-hero__text) ──────────────────────────────────────
    if (textLines.length) {
      ctx.save();
      ctx.fillStyle = "rgba(255,255,255,0.82)";
      ctx.font = `400 ${textSize}px ${HERO.font}`;
      textLines.forEach((ln) => { ctx.fillText(ln, padL, y); y += textLineH; });
      ctx.restore();
      y += 10 * s;
    }

    // ── Botón dorado con flecha (.vl-hero__btn) ───────────────────────────
    if (btnTxt) {
      ctx.save();
      ctx.font = `600 ${4.6 * s}px ${HERO.font}`;
      setSpacing(ctx, 0.7 * s);
      const label = `${btnTxt}   →`;
      const btnW = ctx.measureText(label).width + 22 * s;
      ctx.fillStyle = HERO.gold;
      ctx.fillRect(padL, y, btnW, btnH);
      ctx.fillStyle = HERO.black;
      ctx.textBaseline = "middle";
      ctx.fillText(label, padL + 11 * s, y + btnH / 2);
      ctx.restore();
    }

    // ── Marca de agua ─────────────────────────────────────────────────────
    ctx.save();
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(231,182,105,0.45)";
    ctx.font = `400 ${4.5 * s}px ${HERO.font}`;
    ctx.fillText("Vista previa — Valento", W - 6 * s, H - 5 * s);
    ctx.restore();
  };

  // Fondo base (.vl-hero)
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = HERO.black;
  ctx.fillRect(0, 0, W, H);

  if (!imageUrl) {
    const grd = ctx.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, "#2a241b");
    grd.addColorStop(1, HERO.black);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
    paint();
    return;
  }

  const img = new Image();
  img.onload = () => {
    if (!token.valid) return;
    const ratio = Math.max(W / img.width, H / img.height);
    const sw = img.width  * ratio;
    const sh = img.height * ratio;
    const sx = (W - sw) / 2;
    const sy = (H - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh);
    paint();
  };
  img.onerror = () => paint();
  img.src = imageUrl;
};

// ─── COMPONENTE ───────────────────────────────────────────────────────────────
const HeroSlideCanvasPreview = ({ imageUrl, slide, onZoneClick, cmsActive }) => {
  const canvasRef    = useRef(null);
  const containerRef = useRef(null);
  const tokenRef     = useRef({ valid: false });
  const rafRef       = useRef(null);

  const render = useCallback(() => {
    const canvas    = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr  = window.devicePixelRatio || 1;
    const cssW = container.clientWidth;
    if (!cssW) return;
    const cssH = Math.round(cssW * ASPECT);

    tokenRef.current.valid = false;
    const token = { valid: true };
    tokenRef.current = token;

    canvas.width  = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width  = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawSlide(ctx, cssW, cssH, imageUrl, slide || {}, token);
  }, [imageUrl, slide]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    render();
    const ro = new ResizeObserver(() => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(render);
    });
    ro.observe(container);
    return () => {
      ro.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      tokenRef.current.valid = false;
    };
  }, [render]);

  return (
    <PreviewWrap>
      {/* Header del canvas */}
      <Box sx={{
        px: 1.5, py: 0.7,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "#16130F",
        borderBottom: "1px solid rgba(231,182,105,0.15)",
      }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#e7b669",
          }} />
          <Typography sx={{
            fontSize: "0.6rem", fontWeight: 700, color: "rgba(255,255,255,0.7)",
            letterSpacing: 1.5, textTransform: "uppercase",
          }}>
            Preview Hero Slider
          </Typography>
        </Box>
        <Typography sx={{ fontSize: "0.58rem", color: "rgba(255,255,255,0.3)", fontStyle: "italic" }}>
          Valento
        </Typography>
      </Box>

      {/* Canvas con zonas de edición */}
      <Box ref={containerRef} sx={{ width: "100%", lineHeight: 0, position: "relative" }}>
        <canvas ref={canvasRef} style={{ display: "block" }} />

        {onZoneClick && ZONES.map((z) => (
          <Box
            key={z.id}
            title={z.label}
            onClick={() => onZoneClick(z.id)}
            sx={{
              position: "absolute",
              ...z.hit,
              cursor: "pointer",
              border: `2px solid ${cmsActive === z.id ? z.color : "transparent"}`,
              boxSizing: "border-box",
              transition: "border-color 0.2s, background-color 0.2s",
              bgcolor: cmsActive === z.id ? `${z.color}18` : "transparent",
              "&:hover": {
                borderColor: `${z.color}99`,
                bgcolor: `${z.color}12`,
              },
              "&:hover .pencil-fab": { opacity: 1, transform: "translateX(-50%) scale(1)" },
              zIndex: 3,
            }}
          >
            <Box
              className="pencil-fab"
              sx={{
                position: "absolute",
                ...z.pencil,
                opacity: cmsActive === z.id ? 1 : 0,
                transform: `${z.pencil.transform || ""} scale(${cmsActive === z.id ? 1 : 0.7})`,
                transition: "opacity 0.2s, transform 0.2s",
                width: 26, height: 26,
                background: z.color,
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 3px 12px rgba(0,0,0,0.6)",
                pointerEvents: "none",
                zIndex: 10,
              }}
            >
              <EditIcon sx={{ fontSize: 13, color: "#16130F" }} />
            </Box>
          </Box>
        ))}
      </Box>

      {/* Footer del canvas */}
      {onZoneClick && (
        <Box sx={{
          px: 1.5, py: 0.6,
          background: "#16130F",
          borderTop: "1px solid rgba(231,182,105,0.15)",
          display: "flex", gap: 1.5, alignItems: "center",
        }}>
          {ZONES.map((z) => (
            <Box key={z.id} onClick={() => onZoneClick(z.id)} sx={{
              display: "flex", alignItems: "center", gap: 0.5, cursor: "pointer",
              px: 1, py: 0.3, borderRadius: "20px",
              bgcolor: cmsActive === z.id ? `${z.color}20` : "transparent",
              border: `1px solid ${cmsActive === z.id ? z.color : "rgba(255,255,255,0.1)"}`,
              transition: "all 0.15s",
              "&:hover": { borderColor: z.color, bgcolor: `${z.color}15` },
            }}>
              <EditIcon sx={{ fontSize: 9, color: cmsActive === z.id ? z.color : "rgba(255,255,255,0.4)" }} />
              <Typography sx={{
                fontSize: "0.58rem",
                color: cmsActive === z.id ? z.color : "rgba(255,255,255,0.4)",
                fontWeight: cmsActive === z.id ? 700 : 400,
              }}>
                {z.id === "contenido" ? "Imagen & Texto" : "Botón & Enlace"}
              </Typography>
            </Box>
          ))}
          <Typography sx={{ ml: "auto", fontSize: "0.55rem", color: "rgba(255,255,255,0.2)" }}>
            Haz clic en el canvas ↑
          </Typography>
        </Box>
      )}
    </PreviewWrap>
  );
};

export default HeroSlideCanvasPreview;
