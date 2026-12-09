import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import {
  DISTRITOS_LIMA, GRUPO_COLOR, grupoDistrito, latLngToPx, metrosEnPx,
} from './deliveryRules';

const GRUPO_TEXTO = {
  gratis: 'Delivery GRATIS (desde el monto mínimo)',
  especial: 'Distrito especial (costo fijo)',
  otro: 'Otros distritos',
};

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/**
 * Mapa de cobertura en canvas: distritos coloreados por grupo, tienda y radio
 * gratis. Clic en un distrito → cambia su grupo (otro → especial → gratis → otro).
 */
export default function DeliveryMapaCanvas({ form, onToggleDistrito }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [size, setSize] = useState({ w: 640, h: 460 });
  const [hover, setHover] = useState(null); // { nombre, x, y }

  // Tamaño responsivo
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(280, Math.round(entry.contentRect.width));
      setSize({ w, h: Math.round(w * 0.72) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const radioDistrito = Math.max(16, size.w / 30);

  const posiciones = useCallback(
    () => DISTRITOS_LIMA.map((d) => ({ ...d, ...latLngToPx(d.lat, d.lng, size.w, size.h) })),
    [size]
  );

  // Dibujo
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { w: W, h: H } = size;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fondo: tierra + océano al oeste
    const fondo = ctx.createLinearGradient(0, 0, W, H);
    fondo.addColorStop(0, '#f8fafc');
    fondo.addColorStop(1, '#eef2f7');
    ctx.fillStyle = fondo;
    ctx.fillRect(0, 0, W, H);

    const mar = ctx.createLinearGradient(0, 0, W * 0.3, 0);
    mar.addColorStop(0, 'rgba(147, 197, 253, 0.45)');
    mar.addColorStop(1, 'rgba(147, 197, 253, 0)');
    ctx.fillStyle = mar;
    ctx.fillRect(0, 0, W * 0.3, H);
    ctx.save();
    ctx.translate(W * 0.045, H * 0.72);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = 'rgba(30, 64, 175, 0.35)';
    ctx.font = `600 ${Math.max(10, W / 64)}px Roboto, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OCÉANO PACÍFICO', 0, 0);
    ctx.restore();

    // Cuadrícula sutil
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 12; i += 1) {
      ctx.beginPath(); ctx.moveTo((i * W) / 12, 0); ctx.lineTo((i * W) / 12, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, (i * H) / 12); ctx.lineTo(W, (i * H) / 12); ctx.stroke();
    }

    const apagado = !form.delivery_habilitado;

    // Distritos ("otros" primero para que especiales y gratis queden encima)
    const peso = (d) => (grupoDistrito(form, d.nombre) === 'otro' ? 0 : 1);
    posiciones().sort((a, b) => peso(a) - peso(b)).forEach((d) => {
      const grupo = grupoDistrito(form, d.nombre);
      const color = GRUPO_COLOR[grupo];
      const esHover = hover?.nombre === d.nombre;
      // "Otros" más chicos para que el centro de Lima no se sature
      const r = radioDistrito * (grupo === 'otro' ? 0.7 : 1) * (esHover ? 1.2 : 1);

      ctx.beginPath();
      ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
      ctx.fillStyle = hexA(color, grupo === 'otro' ? 0.12 : 0.22);
      ctx.fill();
      ctx.lineWidth = grupo === 'gratis' ? 2.4 : (esHover ? 2 : 1.2);
      ctx.strokeStyle = hexA(color, grupo === 'otro' ? 0.55 : 0.95);
      ctx.stroke();

      // Nombre de "otros" solo si hay espacio (o al pasar el mouse)
      if (grupo === 'otro' && W < 900 && !esHover) return;
      const fs = grupo === 'otro' ? Math.max(8.5, W / 90) : Math.max(10, W / 64);
      ctx.font = `${grupo === 'otro' ? 500 : 700} ${fs}px Roboto, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.strokeText(d.nombre, d.x, d.y);
      ctx.fillStyle = grupo === 'otro' ? '#92400e' : color;
      ctx.fillText(d.nombre, d.x, d.y);
    });

    // Radio gratis + tienda
    const lat = Number(form.tienda_latitud);
    const lng = Number(form.tienda_longitud);
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
      const t = latLngToPx(lat, lng, W, H);
      const rPx = Math.max(6, metrosEnPx(Number(form.radio_metros_gratis) || 0, H));

      if (Number(form.radio_metros_gratis) > 0) {
        const halo = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, rPx);
        halo.addColorStop(0, hexA(GRUPO_COLOR.radio, 0.28));
        halo.addColorStop(1, hexA(GRUPO_COLOR.radio, 0.08));
        ctx.beginPath();
        ctx.arc(t.x, t.y, rPx, 0, Math.PI * 2);
        ctx.fillStyle = halo;
        ctx.fill();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = hexA(GRUPO_COLOR.radio, 0.8);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Pin
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(t.x, t.y);
      ctx.bezierCurveTo(t.x - 10, t.y - 12, t.x - 9, t.y - 26, t.x, t.y - 26);
      ctx.bezierCurveTo(t.x + 9, t.y - 26, t.x + 10, t.y - 12, t.x, t.y);
      ctx.fillStyle = GRUPO_COLOR.tienda;
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(t.x, t.y - 17, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();

      ctx.font = `700 ${Math.max(10, W / 60)}px Roboto, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      const etiqueta = Number(form.radio_metros_gratis) > 0 ? `Tienda · ${form.radio_metros_gratis} m gratis` : 'Tienda';
      ctx.strokeText(etiqueta, t.x, t.y + 5);
      ctx.fillStyle = '#991b1b';
      ctx.fillText(etiqueta, t.x, t.y + 5);
    }

    if (apagado) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.fillRect(0, 0, W, H);
      ctx.font = `700 ${Math.max(14, W / 34)}px Roboto, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#475569';
      ctx.fillText('Delivery desactivado', W / 2, H / 2);
    }
  }, [form, size, hover, posiciones, radioDistrito]);

  const distritoEn = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    let mejor = null;
    posiciones().forEach((d) => {
      const dist = Math.hypot(d.x - x, d.y - y);
      if (dist <= radioDistrito && (!mejor || dist < mejor.dist)) mejor = { ...d, dist };
    });
    return mejor ? { nombre: mejor.nombre, x, y } : null;
  };

  const grupoHover = hover ? grupoDistrito(form, hover.nombre) : null;

  return (
    <Box ref={wrapRef} sx={{ position: 'relative', width: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%', height: size.h, display: 'block', borderRadius: 12,
          border: '1px solid #e2e8f0', cursor: hover ? 'pointer' : 'default',
        }}
        onMouseMove={(e) => setHover(distritoEn(e))}
        onMouseLeave={() => setHover(null)}
        onClick={(e) => {
          const d = distritoEn(e);
          if (d && onToggleDistrito) onToggleDistrito(d.nombre);
        }}
      />

      {hover && (
        <Box
          sx={{
            position: 'absolute', left: Math.min(hover.x + 14, size.w - 230), top: Math.max(hover.y - 58, 6),
            pointerEvents: 'none', bgcolor: '#0f172a', color: '#fff', borderRadius: 1.5,
            px: 1.5, py: 1, boxShadow: '0 8px 24px rgba(15,23,42,.25)', minWidth: 190,
          }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>{hover.nombre}</Typography>
          <Typography sx={{ fontSize: 11.5, color: GRUPO_COLOR[grupoHover] === GRUPO_COLOR.otro ? '#fcd34d' : '#86efac' }}>
            {GRUPO_TEXTO[grupoHover]}
          </Typography>
          <Typography sx={{ fontSize: 10.5, color: '#94a3b8', mt: 0.3 }}>Clic para cambiar de grupo</Typography>
        </Box>
      )}
    </Box>
  );
}
