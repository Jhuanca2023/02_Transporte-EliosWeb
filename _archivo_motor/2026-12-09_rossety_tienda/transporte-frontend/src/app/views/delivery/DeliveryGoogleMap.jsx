import React, { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { DISTRITOS_LIMA, GRUPO_COLOR, grupoDistrito } from './deliveryRules';
import { loadGoogleMaps, onGoogleMapsAuthError } from './googleMapsLoader';

const GRUPO_TEXTO = {
  gratis: 'Delivery GRATIS (desde el monto mínimo)',
  especial: 'Distrito especial (costo fijo)',
  otro: 'Otros distritos',
};

// Estilo limpio: sin puntos de interés ni transporte, para que resalten las zonas
const ESTILO_MAPA = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
];

const PIN_TIENDA = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="46" viewBox="0 0 34 46">'
  + '<path d="M17 45C17 45 3 27 3 17a14 14 0 0 1 28 0c0 10-14 28-14 28z" fill="#dc2626" stroke="#fff" stroke-width="2.5"/>'
  + '<circle cx="17" cy="17" r="5.5" fill="#fff"/></svg>'
);

/**
 * Mapa de cobertura sobre Google Maps.
 * - Pin de la tienda arrastrable → onMoverTienda(lat, lng)
 * - Círculo del radio gratis
 * - Distritos coloreados por grupo; clic → onToggleDistrito(nombre)
 */
export default function DeliveryGoogleMap({ form, apiKey, onToggleDistrito, onMoverTienda, onError }) {
  const divRef = useRef(null);
  const ref = useRef({ map: null, tienda: null, radio: null, distritos: {}, info: null });
  const callbacks = useRef({ onToggleDistrito, onMoverTienda });
  callbacks.current = { onToggleDistrito, onMoverTienda };
  const [estado, setEstado] = useState('cargando'); // cargando | listo | error

  // Carga del script + creación del mapa (una vez por clave)
  useEffect(() => {
    let vivo = true;
    const off = onGoogleMapsAuthError((msg) => {
      if (!vivo) return;
      setEstado('error');
      onError && onError(msg);
    });

    loadGoogleMaps(apiKey)
      .then((gm) => {
        if (!vivo || !divRef.current) return;
        const centro = { lat: Number(form.tienda_latitud) || -12.1, lng: Number(form.tienda_longitud) || -77.02 };
        const map = new gm.Map(divRef.current, {
          center: centro,
          zoom: 12,
          styles: ESTILO_MAPA,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          clickableIcons: false,
          gestureHandling: 'cooperative',
        });
        const info = new gm.InfoWindow({ disableAutoPan: true });

        const tienda = new gm.Marker({
          map,
          position: centro,
          draggable: true,
          title: 'Tienda (arrástrala para cambiar la ubicación)',
          icon: { url: PIN_TIENDA, scaledSize: new gm.Size(34, 46), anchor: new gm.Point(17, 45) },
          zIndex: 1000,
        });
        tienda.addListener('dragend', (e) => {
          callbacks.current.onMoverTienda?.(Number(e.latLng.lat().toFixed(7)), Number(e.latLng.lng().toFixed(7)));
        });

        const radio = new gm.Circle({
          map, center: centro, radius: 0, clickable: false, zIndex: 5,
          strokeColor: GRUPO_COLOR.radio, strokeOpacity: 0.9, strokeWeight: 2,
          fillColor: GRUPO_COLOR.radio, fillOpacity: 0.15,
        });

        const distritos = {};
        DISTRITOS_LIMA.forEach((d) => {
          const circulo = new gm.Circle({ map, center: { lat: d.lat, lng: d.lng }, radius: 1100, clickable: true, zIndex: 2 });
          const etiqueta = new gm.Marker({
            map, position: { lat: d.lat, lng: d.lng }, clickable: false, zIndex: 3,
            icon: { path: gm.SymbolPath.CIRCLE, scale: 0, strokeOpacity: 0 },
          });
          circulo.addListener('click', () => callbacks.current.onToggleDistrito?.(d.nombre));
          circulo.addListener('mouseover', () => {
            info.setContent(`<div style="font:600 13px Roboto,sans-serif;color:#0f172a">${d.nombre}</div>`
              + `<div style="font:12px Roboto,sans-serif;color:#475569;margin-top:2px">${GRUPO_TEXTO[circulo.get('grupo')] || ''}</div>`
              + '<div style="font:11px Roboto,sans-serif;color:#94a3b8;margin-top:3px">Clic para cambiar de grupo</div>');
            info.setPosition({ lat: d.lat + 0.012, lng: d.lng });
            info.open({ map });
          });
          circulo.addListener('mouseout', () => info.close());
          distritos[d.nombre] = { circulo, etiqueta };
        });

        ref.current = { map, tienda, radio, distritos, info };
        setEstado('listo');
      })
      .catch((e) => {
        if (!vivo) return;
        setEstado('error');
        onError && onError(e.message);
      });

    return () => {
      vivo = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey]);

  // Sincroniza el mapa con el formulario
  useEffect(() => {
    const { map, tienda, radio, distritos } = ref.current;
    if (estado !== 'listo' || !map) return;

    const lat = Number(form.tienda_latitud);
    const lng = Number(form.tienda_longitud);
    if (Number.isFinite(lat) && Number.isFinite(lng) && lat && lng) {
      const pos = { lat, lng };
      tienda.setPosition(pos);
      radio.setCenter(pos);
    }
    radio.setRadius(Math.max(0, Number(form.radio_metros_gratis) || 0));

    const apagado = !form.delivery_habilitado;
    Object.entries(distritos).forEach(([nombre, { circulo, etiqueta }]) => {
      const grupo = grupoDistrito(form, nombre);
      const color = GRUPO_COLOR[grupo];
      circulo.set('grupo', grupo);
      circulo.setOptions({
        radius: grupo === 'otro' ? 750 : 1150,
        strokeColor: color,
        strokeOpacity: apagado ? 0.25 : (grupo === 'otro' ? 0.6 : 0.95),
        strokeWeight: grupo === 'gratis' ? 3 : 1.5,
        fillColor: color,
        fillOpacity: apagado ? 0.05 : (grupo === 'otro' ? 0.12 : 0.28),
        zIndex: grupo === 'otro' ? 2 : 4,
      });
      etiqueta.setLabel(grupo === 'otro' ? null : {
        text: nombre, color: apagado ? '#94a3b8' : color, fontSize: '11px', fontWeight: '700',
      });
    });
  }, [form, estado]);

  return (
    <Box sx={{ position: 'relative', width: '100%' }}>
      <Box ref={divRef} sx={{ width: '100%', height: { xs: 360, md: 480 }, borderRadius: 3, overflow: 'hidden', border: '1px solid #e2e8f0' }} />

      {estado === 'cargando' && (
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', bgcolor: 'rgba(248,250,252,.8)', borderRadius: 3 }}>
          <CircularProgress size={28} />
        </Box>
      )}

      {estado === 'listo' && !form.delivery_habilitado && (
        <Box sx={{
          position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', px: 2, py: 0.8,
          bgcolor: 'rgba(71,85,105,.92)', color: '#fff', borderRadius: 5, pointerEvents: 'none',
        }}
        >
          <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Delivery desactivado</Typography>
        </Box>
      )}
    </Box>
  );
}
