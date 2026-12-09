import React, { useEffect, useRef, useCallback } from "react";
import { Box, Typography, Tooltip, IconButton } from "@mui/material";
import { styled } from "@mui/material/styles";
import EditIcon from "@mui/icons-material/Edit";

// ─── Proporción del canvas (ancho:alto ≈ 16:7) ────────────────────────────────
const ASPECT = 240 / 520;

// ─── Zonas editables (% sobre el canvas) ────────────────────────────────────
const ZONES = [
  {
    id: "marca",
    label: "Editar: Logo & Descripción",
    hit:    { top: "0%",   left: "0%",   width: "30%",  height: "82%" },
    pencil: { top: "4%",   left: "1%" },
    color:  "#cc6b8e",
  },
  {
    id: "imagen",
    label: "Editar: Imagen central",
    hit:    { top: "0%",   left: "30%",  width: "32%",  height: "82%" },
    pencil: { top: "4%",   left: "42%",  transform: "translateX(-50%)" },
    color:  "#b8860b",
  },
  {
    id: "cta",
    label: "Editar: Reserva tu Experiencia",
    hit:    { top: "0%",   left: "62%",  width: "38%",  height: "82%" },
    pencil: { top: "4%",   right: "1%" },
    color:  "#cc6b8e",
  },
  {
    id: "footer",
    label: "Editar: Barra inferior",
    hit:    { top: "82%",  left: "0%",   width: "100%", height: "18%" },
    pencil: { bottom: "3%", left: "50%", transform: "translateX(-50%)" },
    color:  "#b8860b",
  },
];

// ─── Utilidades de canvas ────────────────────────────────────────────────────
const wrapText = (ctx, text, maxWidth, maxLines = 4) => {
  if (!text) return [];
  const words = String(text).split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
};

const fitText = (ctx, text, maxPx) => {
  if (!text) return "";
  if (ctx.measureText(text).width <= maxPx) return text;
  let t = text;
  while (t.length > 4 && ctx.measureText(t + "…").width > maxPx) t = t.slice(0, -1);
  return t + "…";
};

const circle = (ctx, x, y, r) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

// ─── Motor de dibujo ─────────────────────────────────────────────────────────
const drawFooter = (ctx, W, H, footer, logoUrl, centroImageUrl, token) => {
  const s = W / 520;  // escala base

  const mainH   = Math.round(H * 0.82);
  const barH    = H - mainH;
  const pad     = 14 * s;

  // Anchos de columna
  const col1W = Math.round(W * 0.285);
  const col2W = Math.round(W * 0.32);
  const col3W = W - col1W - col2W;

  const col1X = 0;
  const col2X = col1W;
  const col3X = col1W + col2W;

  // ── Fondos ───────────────────────────────────────────────────────────────
  ctx.clearRect(0, 0, W, H);

  // Fondo principal oscuro
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, W, mainH);

  // Columna 2 ligeramente más oscura
  ctx.fillStyle = "#0e0e0e";
  ctx.fillRect(col2X, 0, col2W, mainH);

  // Barra inferior muy oscura
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, mainH, W, barH);

  // Línea separadora sutil entre main y barra
  ctx.strokeStyle = "rgba(184,134,11,0.25)";
  ctx.lineWidth   = Math.max(0.5, 0.8 * s);
  ctx.beginPath();
  ctx.moveTo(0, mainH);
  ctx.lineTo(W, mainH);
  ctx.stroke();

  const topY = pad + 6 * s;

  // ══════════════════════════════════════════════════════════════════════
  //  COL 1 — Logo + Descripción + Redes
  // ══════════════════════════════════════════════════════════════════════
  const c1cx = col1X + col1W / 2;

  // Círculo mandala decorativo (placeholder logo)
  const logoPlaceholderR = 18 * s;
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.arc(c1cx, topY + logoPlaceholderR, logoPlaceholderR, 0, Math.PI * 2);
  ctx.stroke();

  // Segundo círculo interior
  ctx.beginPath();
  ctx.arc(c1cx, topY + logoPlaceholderR, logoPlaceholderR * 0.65, 0, Math.PI * 2);
  ctx.stroke();

  // OM text inside
  ctx.fillStyle = "#cc6b8e";
  ctx.font = `bold ${11 * s}px serif`;
  ctx.textAlign = "center";
  ctx.fillText("ॐ", c1cx, topY + logoPlaceholderR + 4 * s);
  ctx.textAlign = "left";

  // Descripción texto
  const descTop = topY + logoPlaceholderR * 2 + 10 * s;
  const descText = footer.sobre_la_empresa || footer.descripcion_footer ||
    "Royal Sensory Experience Massage: relajación profunda para mujeres profesionales en Lima.";
  ctx.fillStyle = "rgba(255,255,255,0.60)";
  ctx.font = `400 ${4.8 * s}px system-ui, sans-serif`;
  let dy = descTop;
  wrapText(ctx, descText, col1W - pad * 1.4, 5).forEach((ln) => {
    ctx.textAlign = "center";
    ctx.fillText(ln, c1cx, dy);
    dy += 7 * s;
  });

  // Iconos sociales (fb, ig, wa)
  const iconsY = mainH - 22 * s;
  const iconsData = [
    { letter: "f", color: "#3b5998" },
    { letter: "ig", color: "#e1306c" },
    { letter: "w", color: "#25d366" },
  ];
  const iconSpacing = 14 * s;
  const iconR = 5.5 * s;
  const iconsStartX = c1cx - iconSpacing;
  iconsData.forEach(({ letter, color }, i) => {
    const ix = iconsStartX + i * iconSpacing;
    ctx.fillStyle = color;
    circle(ctx, ix, iconsY, iconR);
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${5 * s}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(letter === "ig" ? "ig" : letter, ix, iconsY + 1.8 * s);
    ctx.textAlign = "left";
  });

  // Imagen logo async (si existe)
  if (logoUrl) {
    const img = new Image();
    img.onload = () => {
      if (!token.valid) return;
      const lR = logoPlaceholderR * 1.1;
      ctx.fillStyle = "#111111";
      ctx.beginPath();
      ctx.arc(c1cx, topY + logoPlaceholderR, lR, 0, Math.PI * 2);
      ctx.fill();
      const lSize = lR * 2 * 0.9;
      ctx.drawImage(img, c1cx - lSize / 2, topY + logoPlaceholderR - lSize / 2, lSize, lSize);
    };
    img.onerror = () => {};
    img.src = logoUrl;
  }

  // ══════════════════════════════════════════════════════════════════════
  //  COL 2 — Imagen central (photo placeholder)
  // ══════════════════════════════════════════════════════════════════════
  if (centroImageUrl) {
    const img = new Image();
    img.onload = () => {
      if (!token.valid) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(col2X, 0, col2W, mainH);
      ctx.clip();
      // cover-fit
      const iW = img.width, iH = img.height;
      const scaleW = col2W / iW, scaleH = mainH / iH;
      const sc = Math.max(scaleW, scaleH);
      const dw = iW * sc, dh = iH * sc;
      ctx.drawImage(img, col2X + (col2W - dw) / 2, (mainH - dh) / 2, dw, dh);
      ctx.restore();
    };
    img.onerror = () => {};
    img.src = centroImageUrl;
  } else {
    // Placeholder con silueta
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(col2X, 0, col2W, mainH);

    // Líneas decorativas de imagen
    ctx.strokeStyle = "rgba(184,134,11,0.15)";
    ctx.lineWidth = 0.8 * s;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(col2X + i * col2W / 5, 0);
      ctx.lineTo(col2X + col2W, i * mainH / 5);
      ctx.stroke();
    }

    // Ícono de imagen
    const icX = col2X + col2W / 2;
    const icY = mainH / 2;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.2 * s;
    const icSize = 18 * s;
    ctx.strokeRect(icX - icSize, icY - icSize * 0.75, icSize * 2, icSize * 1.5);
    // montaña + sol
    ctx.beginPath();
    ctx.moveTo(icX - icSize * 0.7, icY + icSize * 0.4);
    ctx.lineTo(icX - icSize * 0.1, icY - icSize * 0.2);
    ctx.lineTo(icX + icSize * 0.3, icY + icSize * 0.1);
    ctx.lineTo(icX + icSize * 0.7, icY - icSize * 0.3);
    ctx.lineTo(icX + icSize, icY + icSize * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(icX - icSize * 0.4, icY - icSize * 0.3, icSize * 0.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.font = `400 ${4.5 * s}px system-ui`;
    ctx.textAlign = "center";
    ctx.fillText("Imagen central", icX, icY + icSize * 1.1);
    ctx.textAlign = "left";
  }

  // Overlay sutil sobre la imagen para separar visualmente
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(col2X, 0, col2W, mainH);

  // ══════════════════════════════════════════════════════════════════════
  //  COL 3 — "Reserva tu Experiencia" + datos
  // ══════════════════════════════════════════════════════════════════════
  const c3pad = col3X + pad;
  let c3y = topY;

  // Título grande uppercase
  const ctaTitulo = (footer.footer_cta_titulo || "RESERVA TU EXPERIENCIA").toUpperCase();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${8 * s}px 'Georgia', serif`;
  wrapText(ctx, ctaTitulo, col3W - pad * 1.4, 3).forEach((ln) => {
    ctx.fillText(ln, c3pad, c3y);
    c3y += 11 * s;
  });

  // Línea decorativa dorada
  c3y += 3 * s;
  ctx.strokeStyle = "#b8860b";
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  ctx.moveTo(c3pad, c3y);
  ctx.lineTo(c3pad + 24 * s, c3y);
  ctx.stroke();
  c3y += 8 * s;

  // Subtítulo
  const ctaSub = footer.footer_cta_subtitulo || "¿Lista para reservar tu experiencia?";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `400 ${4.5 * s}px system-ui, sans-serif`;
  ctx.fillText(fitText(ctx, ctaSub.toLowerCase(), col3W - pad * 1.6), c3pad, c3y);
  c3y += 9 * s;

  // Teléfono en dorado
  const tel = footer.contacto_telefono || "+51 964 381 275";
  ctx.fillStyle = "#b8860b";
  ctx.font = `600 ${6 * s}px system-ui, sans-serif`;
  ctx.fillText(`📞 ${tel}`, c3pad, c3y);
  c3y += 10 * s;

  // Bullets de beneficios
  const bullets = [
    "Espacio privado y confidencial",
    "Atención privada en Lima, Perú",
    "+10 años de experiencia",
    "+10.000 mujeres atendidas",
    "Bienestar como estilo de vida",
  ];
  ctx.font = `400 ${4.6 * s}px system-ui, sans-serif`;
  bullets.forEach((b) => {
    ctx.fillStyle = "#b8860b";
    ctx.fillText("✦", c3pad, c3y);
    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.fillText(b, c3pad + 8 * s, c3y);
    c3y += 8 * s;
  });

  // ══════════════════════════════════════════════════════════════════════
  //  BARRA INFERIOR
  // ══════════════════════════════════════════════════════════════════════
  const barCY = mainH + barH / 2 + 2 * s;

  // Copyright izquierda
  const copyText = footer.texto_copyright
    ? `© Royal Masajes, ${footer.texto_copyright}`
    : "© Royal Masajes, Todos los derechos reservados.";
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.font = `400 ${4.5 * s}px system-ui, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(fitText(ctx, copyText, W * 0.38), pad, barCY);

  // Iconos sociales centro
  const barIcons = [
    { letter: "w",  color: "#25d366" },
    { letter: "f",  color: "#3b5998" },
    { letter: "ig", color: "#e1306c" },
  ];
  const biSpacing = 14 * s;
  const biR = 5.5 * s;
  const biStartX = W / 2 - biSpacing;
  barIcons.forEach(({ letter, color }, i) => {
    const bix = biStartX + i * biSpacing;
    ctx.fillStyle = color;
    circle(ctx, bix, barCY - 2 * s, biR);
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${5 * s}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(letter, bix, barCY - 0.2 * s);
    ctx.textAlign = "left";
  });

  // Links derecha
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = `400 ${4.2 * s}px system-ui, sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText("Términos y Condiciones  |  Políticas de Privacidad", W - pad, barCY);
  ctx.textAlign = "left";

  // Watermark
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.font = `400 ${3.5 * s}px system-ui`;
  ctx.textAlign = "right";
  ctx.fillText("Vista previa — Royal Masajes", W - pad, mainH - 4 * s);
  ctx.textAlign = "left";
};

// ─────────────────────────────────────────────────────────────────────────────

const PreviewWrap = styled(Box)(() => ({
  borderRadius: 10,
  overflow: "hidden",
  backgroundColor: "#111111",
  position: "relative",
  border: "1px solid rgba(184,134,11,0.2)",
}));

// ─────────────────────────────────────────────────────────────────────────────

const FooterCanvasPreview = ({ footer, logoUrl, centroImageUrl, onZoneClick, cmsActive }) => {
  const canvasRef    = useRef(null);
  const containerRef = useRef(null);
  const tokenRef     = useRef({ valid: false });
  const rafRef       = useRef(null);

  const render = useCallback(() => {
    const canvas    = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !footer) return;

    const dpr  = window.devicePixelRatio || 1;
    const cssW = container.clientWidth;
    if (!cssW) return;
    const cssH = Math.round(cssW * ASPECT);

    tokenRef.current.valid = false;
    const token = { valid: true };
    tokenRef.current = token;

    canvas.width        = Math.round(cssW * dpr);
    canvas.height       = Math.round(cssH * dpr);
    canvas.style.width  = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawFooter(ctx, cssW, cssH, footer, logoUrl, centroImageUrl, token);
  }, [footer, logoUrl, centroImageUrl]);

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

  if (!footer) return null;

  return (
    <PreviewWrap>
      {/* Cabecera */}
      <Box sx={{
        px: 1.5, py: 0.75,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        borderBottom: "1px solid rgba(184,134,11,0.15)",
        background: "rgba(44,26,14,0.6)",
      }}>
        <Typography
          variant="caption" fontWeight={700}
          sx={{ textTransform: "uppercase", letterSpacing: "0.08em", color: "#b8860b", fontSize: "0.60rem" }}
        >
          Vista previa — Footer Royal Masajes
        </Typography>
        <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.58rem" }}>
          Canvas en tiempo real
        </Typography>
      </Box>

      {/* Canvas + overlay de zonas */}
      <Box ref={containerRef} sx={{ width: "100%", lineHeight: 0, position: "relative" }}>
        <canvas ref={canvasRef} style={{ display: "block" }} />

        {onZoneClick && (
          <Box sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {ZONES.map((zone) => {
              const isActive = cmsActive === zone.id;
              return (
                <Box
                  key={zone.id}
                  sx={{
                    position: "absolute",
                    ...zone.hit,
                    pointerEvents: "all",
                    cursor: "pointer",
                    transition: "background 150ms",
                    "&:hover": {
                      backgroundColor: "rgba(204,107,142,0.08)",
                      outline: `2px dashed ${zone.color}88`,
                      outlineOffset: -2,
                    },
                    ...(isActive && {
                      backgroundColor: "rgba(204,107,142,0.10)",
                      outline: `2px solid ${zone.color}`,
                      outlineOffset: -2,
                    }),
                    "& .pencil-btn": { opacity: isActive ? 1 : 0, transition: "opacity 150ms" },
                    "&:hover .pencil-btn": { opacity: 1 },
                  }}
                  onClick={() => onZoneClick(zone.id)}
                >
                  <Tooltip title={zone.label} placement="top">
                    <IconButton
                      className="pencil-btn"
                      size="small"
                      sx={{
                        position: "absolute",
                        ...zone.pencil,
                        bgcolor: isActive ? zone.color : "rgba(15,10,5,0.85)",
                        color: "#fff",
                        border: `1.5px solid ${zone.color}99`,
                        width: 26, height: 26,
                        "&:hover": { bgcolor: zone.color, transform: "scale(1.12)" },
                        transition: "all 150ms",
                        pointerEvents: "all",
                      }}
                      onClick={(e) => { e.stopPropagation(); onZoneClick(zone.id); }}
                    >
                      <EditIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {onZoneClick && (
        <Box sx={{
          px: 1.5, py: 0.75,
          borderTop: "1px solid rgba(184,134,11,0.1)",
          background: "rgba(44,26,14,0.4)",
        }}>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.3)", fontSize: "0.60rem" }}>
            ✏ Pasa el cursor sobre cada sección y haz clic en el lápiz para editar
          </Typography>
        </Box>
      )}
    </PreviewWrap>
  );
};

export default FooterCanvasPreview;
