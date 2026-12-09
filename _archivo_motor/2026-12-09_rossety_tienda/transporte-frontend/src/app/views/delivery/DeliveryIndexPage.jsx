import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, Autocomplete, Box, Button, Checkbox, Chip, CircularProgress, Divider, FormControlLabel,
  Collapse, Grid, InputAdornment, Link, Paper, Switch, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography,
} from '@mui/material';
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import RadarIcon from '@mui/icons-material/Radar';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import ShoppingCartCheckoutIcon from '@mui/icons-material/ShoppingCartCheckout';
import StarsOutlinedIcon from '@mui/icons-material/StarsOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import VpnKeyOutlinedIcon from '@mui/icons-material/VpnKeyOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { PortletHeader } from '../../partials/content/Portlet';
import { obtenerDeliveryConfig, actualizarDeliveryConfig, cambiarEstadoDelivery } from '../../api/delivery_config.api';
import { confirmAction, handleErrorMessages, toastSuccess } from '../../components/notify-messages';
import DeliveryMapaCanvas from './DeliveryMapaCanvas';
import DeliveryGoogleMap from './DeliveryGoogleMap';
import {
  GRUPO_COLOR, NOMBRES_DISTRITOS, advertenciasConfig, grupoDistrito, incluye, normalizar, resolverDelivery,
} from './deliveryRules';

// Colores del admin Valento
const NAVY = '#172144';
const GOLD = '#8C6B2E';

const FORM_INICIAL = {
  delivery_habilitado: true,
  mensaje_delivery_deshabilitado: '',
  tienda_direccion: '',
  google_maps_api_key: '',
  tienda_latitud: -12.177019,
  tienda_longitud: -77.010045,
  radio_metros_gratis: 500,
  monto_minimo_radio: 0,
  costo_distritos_especiales: 10,
  distritos_especiales_sin_minimo: false,
  costo_otros_distritos: 10,
  monto_minimo_compra: 100,
  costo_envio_baja_compra: 5,
  bloquear_bajo_minimo: false,
  distritos_especiales: [],
  distritos_gratis: [],
};

const CAMPOS = Object.keys(FORM_INICIAL);

function desdeApi(data) {
  const f = { ...FORM_INICIAL };
  CAMPOS.forEach((k) => {
    if (data?.[k] !== undefined && data[k] !== null) f[k] = data[k];
  });
  ['delivery_habilitado', 'distritos_especiales_sin_minimo', 'bloquear_bajo_minimo'].forEach((k) => {
    f[k] = f[k] === true || f[k] === 1 || f[k] === '1';
  });
  f.distritos_especiales = Array.isArray(f.distritos_especiales) ? f.distritos_especiales : [];
  f.distritos_gratis = Array.isArray(f.distritos_gratis) ? f.distritos_gratis : [];
  return f;
}

const money = (n) => `S/ ${Number(n || 0).toFixed(2)}`;

// ── Tarjeta de sección ──────────────────────────────────────────────────────
const Seccion = ({ icon, titulo, subtitulo, color = NAVY, children, apagado, accion }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.5, mb: 2, borderRadius: 3, border: '1px solid #e5e9f0',
      boxShadow: '0 2px 10px rgba(15,23,42,.04)', opacity: apagado ? 0.6 : 1, transition: 'opacity .2s',
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: subtitulo ? 0.5 : 2 }}>
      <Box sx={{
        width: 34, height: 34, borderRadius: 2, display: 'grid', placeItems: 'center',
        bgcolor: `${color}14`, color,
      }}
      >
        {icon}
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: 15, color: '#0f172a', flex: 1 }}>{titulo}</Typography>
      {accion}
    </Box>
    {subtitulo && (
      <Typography sx={{ fontSize: 12.5, color: '#64748b', mb: 2, ml: '46px' }}>{subtitulo}</Typography>
    )}
    {children}
  </Paper>
);

const Numero = ({ label, name, value, onChange, prefix = 'S/', step = '0.50', helper, min = 0 }) => (
  <TextField
    fullWidth size="small" type="number" label={label} name={name} value={value}
    onChange={onChange} helperText={helper}
    inputProps={{ min, step }}
    InputProps={prefix ? { startAdornment: <InputAdornment position="start">{prefix}</InputAdornment> } : undefined}
  />
);

// ── Selector de distritos con sugerencias ───────────────────────────────────
const SelectorDistritos = ({ label, value, onChange, color, excluir = [] }) => (
  <Autocomplete
    multiple freeSolo size="small"
    options={NOMBRES_DISTRITOS.filter((d) => !incluye(excluir, d))}
    value={value}
    onChange={(e, nuevos) => {
      const limpios = [];
      nuevos.map((d) => String(d).trim()).filter(Boolean).forEach((d) => {
        if (!incluye(limpios, d)) limpios.push(d);
      });
      onChange(limpios);
    }}
    renderTags={(val, getTagProps) => val.map((d, i) => (
      <Chip
        {...getTagProps({ index: i })}
        key={d}
        label={d}
        size="small"
        sx={{
          bgcolor: `${color}1a`, color, border: `1px solid ${color}66`, fontWeight: 600,
          '& .MuiChip-deleteIcon': { color: `${color}b3`, '&:hover': { color } },
        }}
      />
    ))}
    renderInput={(params) => (
      <TextField {...params} label={label} placeholder="Escribe o elige un distrito…" />
    )}
  />
);

export default function DeliveryIndexPage() {
  const [form, setForm] = useState(FORM_INICIAL);
  const [original, setOriginal] = useState(FORM_INICIAL);
  const [msgDefecto, setMsgDefecto] = useState('');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [cambiandoEstado, setCambiandoEstado] = useState(false);
  const [sim, setSim] = useState({ distrito: 'Miraflores', subtotal: 60, dentroRadio: false });
  const [vistaMapa, setVistaMapa] = useState('google'); // google | esquema
  const [errorMapa, setErrorMapa] = useState('');
  const [verClave, setVerClave] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const res = await obtenerDeliveryConfig();
      const f = desdeApi(res?.data);
      setForm(f);
      setOriginal(f);
      setMsgDefecto(res?.data?.mensaje_delivery_deshabilitado_defecto || '');
    } catch (e) {
      handleErrorMessages('Error al cargar la configuración de delivery', e);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const cambios = useMemo(() => JSON.stringify(form) !== JSON.stringify(original), [form, original]);
  const avisos = useMemo(() => advertenciasConfig(form), [form]);
  const resultadoSim = useMemo(() => resolverDelivery(form, sim), [form, sim]);

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));
  const onInput = (e) => set(e.target.name, e.target.value);

  // Clic en el mapa: otro → especial → gratis → otro
  const ciclarDistrito = (nombre) => {
    setForm((prev) => {
      const grupo = grupoDistrito(prev, nombre);
      const sin = (lista) => lista.filter((d) => normalizar(d) !== normalizar(nombre));
      if (grupo === 'otro') return { ...prev, distritos_especiales: [...sin(prev.distritos_especiales), nombre] };
      if (grupo === 'especial') {
        return { ...prev, distritos_especiales: sin(prev.distritos_especiales), distritos_gratis: [...sin(prev.distritos_gratis), nombre] };
      }
      return { ...prev, distritos_gratis: sin(prev.distritos_gratis) };
    });
  };

  // Interruptor general: se guarda al momento
  const toggleDelivery = async (activar) => {
    if (!activar) {
      const r = await confirmAction('¿Desactivar el delivery? El checkout dejará de cobrar envío y mostrará que la entrega se coordina.', 'Desactivar', 'Cancelar');
      if (!r.isConfirmed) return;
    }
    setCambiandoEstado(true);
    try {
      await cambiarEstadoDelivery(activar);
      set('delivery_habilitado', activar);
      setOriginal((prev) => ({ ...prev, delivery_habilitado: activar }));
      toastSuccess(activar ? 'Delivery activado' : 'Delivery desactivado');
    } catch (e) {
      handleErrorMessages('No se pudo cambiar el estado del delivery', e);
    } finally {
      setCambiandoEstado(false);
    }
  };

  const guardar = async () => {
    setGuardando(true);
    try {
      const num = (k) => Number(form[k]) || 0;
      const res = await actualizarDeliveryConfig({
        ...form,
        tienda_latitud: Number(form.tienda_latitud),
        tienda_longitud: Number(form.tienda_longitud),
        radio_metros_gratis: Math.round(num('radio_metros_gratis')),
        monto_minimo_radio: num('monto_minimo_radio'),
        costo_distritos_especiales: num('costo_distritos_especiales'),
        costo_otros_distritos: num('costo_otros_distritos'),
        monto_minimo_compra: num('monto_minimo_compra'),
        costo_envio_baja_compra: num('costo_envio_baja_compra'),
      });
      const f = desdeApi(res?.data);
      setForm(f);
      setOriginal(f);
      toastSuccess('Configuración de delivery guardada');
    } catch (e) {
      handleErrorMessages('Error al guardar la configuración de delivery', e);
    } finally {
      setGuardando(false);
    }
  };

  const reglas = useMemo(() => {
    const min = Number(form.monto_minimo_compra) || 0;
    const especialesVisibles = form.distritos_especiales.filter((d) => !incluye(form.distritos_gratis, d));
    const bajo = form.bloquear_bajo_minimo
      ? `bajo ${money(min)} no puede comprar (debe agregar productos)`
      : `bajo ${money(min)} paga ${money(form.costo_envio_baja_compra)}`;
    return [
      {
        color: GRUPO_COLOR.radio, titulo: `Radio cercano (${form.radio_metros_gratis} m)`,
        desc: Number(form.radio_metros_gratis) > 0
          ? `GRATIS desde ${money(form.monto_minimo_radio)} · ${money(form.costo_envio_baja_compra)} si es menor (nunca bloquea)`
          : 'Desactivado (radio en 0 m)',
      },
      {
        color: GRUPO_COLOR.gratis, titulo: 'Distritos GRATIS',
        desc: form.distritos_gratis.length
          ? `${form.distritos_gratis.join(', ')} → GRATIS desde ${money(min)} · ${money(form.costo_envio_baja_compra)} si es menor (nunca bloquea)`
          : 'Sin distritos configurados',
      },
      {
        color: GRUPO_COLOR.especial, titulo: 'Distritos especiales',
        desc: especialesVisibles.length
          ? `${especialesVisibles.join(', ')} → ${money(form.costo_distritos_especiales)} ${form.distritos_especiales_sin_minimo ? 'siempre (sin mínimo)' : `desde ${money(min)} · ${bajo}`}`
          : 'Sin distritos configurados',
      },
      {
        color: GRUPO_COLOR.otro, titulo: 'Otros distritos',
        desc: `${money(form.costo_otros_distritos)} desde ${money(min)} · ${bajo}`,
      },
    ];
  }, [form]);

  if (cargando) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 320 }}>
        <CircularProgress />
      </Box>
    );
  }

  const apagado = !form.delivery_habilitado;
  // El mapa de Google usa la clave ya guardada (no la que se está escribiendo)
  const claveGuardada = (original.google_maps_api_key || '').trim();
  const usarGoogle = !!claveGuardada && !errorMapa && vistaMapa === 'google';

  return (
    <Box sx={{ p: { xs: 2, md: 3 }, pb: 12 }}>
      <PortletHeader title="Delivery" />

      {/* ── Interruptor general ─────────────────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          mb: 3, p: { xs: 2, md: 2.5 }, borderRadius: 3, color: '#fff', overflow: 'hidden', position: 'relative',
          background: form.delivery_habilitado
            ? `linear-gradient(120deg, ${NAVY} 0%, #24336b 60%, ${GOLD} 140%)`
            : 'linear-gradient(120deg, #475569 0%, #64748b 100%)',
          transition: 'background .3s',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ width: 52, height: 52, borderRadius: '50%', bgcolor: 'rgba(255,255,255,.14)', display: 'grid', placeItems: 'center' }}>
            <DeliveryDiningIcon sx={{ fontSize: 30 }} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 220 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 18, letterSpacing: '.02em' }}>
              {form.delivery_habilitado ? 'Delivery ACTIVADO' : 'Delivery DESACTIVADO'}
            </Typography>
            <Typography sx={{ fontSize: 13, opacity: 0.85 }}>
              {form.delivery_habilitado
                ? 'El checkout calcula el envío según el distrito con las reglas de abajo.'
                : 'El checkout no cobra envío y muestra que la entrega o el recojo se coordina con el cliente.'}
            </Typography>
          </Box>
          <FormControlLabel
            sx={{ m: 0 }}
            control={(
              <Switch
                checked={form.delivery_habilitado}
                disabled={cambiandoEstado}
                onChange={(e) => toggleDelivery(e.target.checked)}
                sx={{
                  '& .MuiSwitch-switchBase.Mui-checked': { color: '#fff' },
                  '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: '#22c55e', opacity: 1 },
                }}
              />
            )}
            label={<Typography sx={{ fontWeight: 700, fontSize: 13 }}>{cambiandoEstado ? 'Guardando…' : (form.delivery_habilitado ? 'Activo' : 'Inactivo')}</Typography>}
          />
        </Box>

        {apagado && (
          <TextField
            fullWidth multiline minRows={2} size="small" name="mensaje_delivery_deshabilitado"
            value={form.mensaje_delivery_deshabilitado}
            onChange={onInput}
            placeholder={msgDefecto}
            label="Mensaje para el cliente en el checkout (se guarda con «Guardar configuración»)"
            helperText="Si lo dejas vacío se usa el texto de ejemplo."
            InputLabelProps={{ shrink: true }}
            FormHelperTextProps={{ sx: { color: 'rgba(255,255,255,.8)', bgcolor: 'transparent', m: 0, pt: 0.5 } }}
            inputProps={{ maxLength: 300 }}
            sx={{
              mt: 2.5,
              '& .MuiInputBase-root': { bgcolor: 'rgba(255,255,255,.96)', borderRadius: 1.5 },
              '& .MuiInputLabel-root, & .MuiInputLabel-root.Mui-focused': { color: '#fff', fontWeight: 600, transform: 'translate(0, -20px) scale(0.85)' },
              '& legend': { display: 'none' },
            }}
          />
        )}
      </Paper>

      {!apagado && avisos.map((a) => (
        <Alert key={a} severity="warning" icon={<WarningAmberIcon />} sx={{ mb: 2, borderRadius: 2 }}>{a}</Alert>
      ))}

      <Grid container spacing={3}>
        {/* ── Mapa + simulador ─────────────────────────────────────────── */}
        <Grid item xs={12} lg={7}>
          <Seccion
            icon={<MapOutlinedIcon fontSize="small" />}
            titulo="Mapa de cobertura"
            subtitulo={usarGoogle
              ? 'Arrastra el pin rojo para ubicar la tienda. Pasa el mouse sobre un distrito para ver su regla; clic para cambiarlo de grupo.'
              : 'Pasa el mouse sobre un distrito para ver su regla; haz clic para cambiarlo de grupo.'}
            accion={(
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                {claveGuardada && !errorMapa && (
                  <ToggleButtonGroup
                    size="small" exclusive value={vistaMapa} onChange={(e, v) => v && setVistaMapa(v)}
                    sx={{ '& .MuiToggleButton-root': { textTransform: 'none', fontSize: 12, py: 0.3, px: 1.2 } }}
                  >
                    <ToggleButton value="google">Google Maps</ToggleButton>
                    <ToggleButton value="esquema">Esquema</ToggleButton>
                  </ToggleButtonGroup>
                )}
                <Tooltip title="Configurar Google Maps">
                  <Button
                    size="small" startIcon={<VpnKeyOutlinedIcon fontSize="small" />} onClick={() => setVerClave((v) => !v)}
                    sx={{ textTransform: 'none', color: claveGuardada ? '#15803d' : GOLD, fontWeight: 700 }}
                  >
                    {claveGuardada ? 'API key' : 'Activar Google Maps'}
                  </Button>
                </Tooltip>
              </Box>
            )}
          >
            <Collapse in={verClave}>
              <Box sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: '#f8fafc', border: '1px dashed #cbd5e1' }}>
                <TextField
                  fullWidth size="small" name="google_maps_api_key" value={form.google_maps_api_key || ''} onChange={onInput}
                  label="API key de Google Maps (Maps JavaScript API)" placeholder="AIza…"
                  helperText="Se guarda con «Guardar configuración». Si cambias una clave ya cargada, recarga la página."
                  InputProps={{ startAdornment: <InputAdornment position="start"><VpnKeyOutlinedIcon fontSize="small" /></InputAdornment> }}
                />
                <Typography sx={{ fontSize: 12.5, color: '#475569', mt: 1.5, lineHeight: 1.7 }}>
                  <strong>Cómo obtenerla:</strong> 1) Entra a{' '}
                  <Link href="https://console.cloud.google.com/google/maps-apis" target="_blank" rel="noopener">
                    Google Cloud Console <OpenInNewIcon sx={{ fontSize: 12, verticalAlign: '-1px' }} />
                  </Link>{' '}
                  y crea un proyecto. 2) Activa la facturación (Google da una cuota gratuita mensual; un panel admin
                  normalmente no la supera). 3) Habilita <strong>Maps JavaScript API</strong>. 4) En «Credenciales» crea una
                  clave de API y <strong>restríngela</strong> a «Sitios web» con tus dominios (p. ej. <code>rossety.pe/*</code> y{' '}
                  <code>localhost:5173/*</code>) y a la API «Maps JavaScript API». 5) Pégala aquí y guarda.
                </Typography>
              </Box>
            </Collapse>

            {errorMapa && (
              <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setErrorMapa('')}>
                {errorMapa} Se muestra el mapa esquemático.
              </Alert>
            )}

            {usarGoogle ? (
              <DeliveryGoogleMap
                form={form}
                apiKey={claveGuardada}
                onToggleDistrito={ciclarDistrito}
                onMoverTienda={(lat, lng) => setForm((p) => ({ ...p, tienda_latitud: lat, tienda_longitud: lng }))}
                onError={setErrorMapa}
              />
            ) : (
              <DeliveryMapaCanvas form={form} onToggleDistrito={ciclarDistrito} />
            )}
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1.5 }}>
              {[
                ['tienda', 'Tienda'],
                ['radio', `Radio gratis (${form.radio_metros_gratis} m)`],
                ['gratis', 'Distritos gratis'],
                ['especial', 'Distritos especiales'],
                ['otro', 'Otros distritos'],
              ].map(([k, t]) => (
                <Box key={k} sx={{ display: 'flex', alignItems: 'center', gap: 0.7 }}>
                  <Box sx={{ width: 11, height: 11, borderRadius: k === 'tienda' ? '50%' : 0.6, bgcolor: GRUPO_COLOR[k] }} />
                  <Typography sx={{ fontSize: 12, color: '#475569' }}>{t}</Typography>
                </Box>
              ))}
            </Box>
          </Seccion>

          <Seccion
            icon={<CalculateOutlinedIcon fontSize="small" />}
            titulo="Simulador de costo"
            subtitulo="Prueba cómo quedará el delivery con los valores actuales, antes de guardar."
            color={GOLD}
          >
            <Grid container spacing={1.5} alignItems="center">
              <Grid item xs={12} sm={5}>
                <Autocomplete
                  freeSolo size="small" options={NOMBRES_DISTRITOS} value={sim.distrito}
                  onInputChange={(e, v) => setSim((p) => ({ ...p, distrito: v }))}
                  renderInput={(params) => <TextField {...params} label="Distrito del cliente" />}
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <Numero label="Subtotal" value={sim.subtotal} step="1" onChange={(e) => setSim((p) => ({ ...p, subtotal: e.target.value }))} />
              </Grid>
              <Grid item xs={6} sm={4}>
                <FormControlLabel
                  control={<Checkbox size="small" checked={sim.dentroRadio} onChange={(e) => setSim((p) => ({ ...p, dentroRadio: e.target.checked }))} />}
                  label={<Typography sx={{ fontSize: 13 }}>Dentro del radio</Typography>}
                />
              </Grid>
            </Grid>
            {(() => {
              const r = resultadoSim;
              const c = r.bloqueado ? '#dc2626' : (r.deshabilitado ? '#64748b' : (r.gratis ? '#15803d' : NAVY));
              return (
                <Box sx={{ mt: 2, p: 2, borderRadius: 2, border: `1.5px solid ${c}55`, bgcolor: `${c}0d`, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Box sx={{ minWidth: 110 }}>
                    <Typography sx={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: '#64748b' }}>Envío</Typography>
                    <Typography sx={{ fontSize: 24, fontWeight: 800, color: c, lineHeight: 1.2 }}>
                      {r.bloqueado ? 'Bloqueado' : (r.deshabilitado ? 'Por coordinar' : (r.gratis ? 'GRATIS' : money(r.costo)))}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1, minWidth: 200 }}>
                    <Chip size="small" label={r.razon} sx={{ bgcolor: `${c}1f`, color: c, fontWeight: 700, mb: 0.5 }} />
                    <Typography sx={{ fontSize: 13, color: '#334155' }}>{r.mensaje}</Typography>
                    {r.detalle && <Typography sx={{ fontSize: 12, color: '#b45309', mt: 0.3 }}>{r.detalle}</Typography>}
                  </Box>
                </Box>
              );
            })()}
          </Seccion>
        </Grid>

        {/* ── Configuración ────────────────────────────────────────────── */}
        <Grid item xs={12} lg={5}>
          <Seccion icon={<StorefrontOutlinedIcon fontSize="small" />} titulo="Ubicación de la tienda" color="#dc2626" apagado={apagado}>
            <TextField fullWidth size="small" label="Dirección de la tienda" name="tienda_direccion" value={form.tienda_direccion} onChange={onInput} sx={{ mb: 1.5 }} />
            <Grid container spacing={1.5}>
              <Grid item xs={6}>
                <Numero label="Latitud" name="tienda_latitud" value={form.tienda_latitud} onChange={onInput} prefix={null} step="0.0000001" min={-90} />
              </Grid>
              <Grid item xs={6}>
                <Numero label="Longitud" name="tienda_longitud" value={form.tienda_longitud} onChange={onInput} prefix={null} step="0.0000001" min={-180} />
              </Grid>
            </Grid>
          </Seccion>

          <Seccion
            icon={<RadarIcon fontSize="small" />} titulo="Radio de envío GRATIS" color={GRUPO_COLOR.radio} apagado={apagado}
            subtitulo="Clientes que comparten su ubicación y están cerca de la tienda."
          >
            <Grid container spacing={1.5}>
              <Grid item xs={6}>
                <Numero label="Radio" name="radio_metros_gratis" value={form.radio_metros_gratis} onChange={onInput} prefix="m" step="50" helper="0 = sin radio gratis" />
              </Grid>
              <Grid item xs={6}>
                <Numero label="Compra mínima" name="monto_minimo_radio" value={form.monto_minimo_radio} onChange={onInput} step="1" helper="Para que sea gratis" />
              </Grid>
            </Grid>
          </Seccion>

          <Seccion icon={<PaymentsOutlinedIcon fontSize="small" />} titulo="Costos de delivery" color={GOLD} apagado={apagado}>
            <Grid container spacing={1.5}>
              <Grid item xs={6}>
                <Numero label="Distritos especiales" name="costo_distritos_especiales" value={form.costo_distritos_especiales} onChange={onInput} />
              </Grid>
              <Grid item xs={6}>
                <Numero label="Otros distritos" name="costo_otros_distritos" value={form.costo_otros_distritos} onChange={onInput} />
              </Grid>
            </Grid>
          </Seccion>

          <Seccion
            icon={<ShoppingCartCheckoutIcon fontSize="small" />} titulo="Compra mínima" color={NAVY} apagado={apagado}
            subtitulo="Qué pasa cuando el subtotal no llega al mínimo (distritos especiales y otros)."
          >
            <Grid container spacing={1.5}>
              <Grid item xs={6}>
                <Numero label="Monto mínimo" name="monto_minimo_compra" value={form.monto_minimo_compra} onChange={onInput} step="1" helper="0 = sin mínimo" />
              </Grid>
              <Grid item xs={6}>
                <Numero
                  label="Delivery compra baja" name="costo_envio_baja_compra" value={form.costo_envio_baja_compra} onChange={onInput}
                  helper={form.bloquear_bajo_minimo ? 'Solo radio y distritos gratis' : 'Cuando no llega al mínimo'}
                />
              </Grid>
            </Grid>
            <Divider sx={{ my: 1.5 }} />
            <FormControlLabel
              control={<Switch color="error" checked={form.bloquear_bajo_minimo} onChange={(e) => set('bloquear_bajo_minimo', e.target.checked)} />}
              label={(
                <Box>
                  <Typography sx={{ fontSize: 13, fontWeight: 700 }}>Bloquear la compra bajo el mínimo</Typography>
                  <Typography sx={{ fontSize: 12, color: '#64748b' }}>
                    {form.bloquear_bajo_minimo
                      ? 'El cliente debe agregar productos para poder comprar.'
                      : 'El cliente puede comprar pagando el delivery de compra baja.'}
                  </Typography>
                </Box>
              )}
            />
          </Seccion>

          <Seccion
            icon={<StarsOutlinedIcon fontSize="small" />} titulo="Distritos especiales" color={GRUPO_COLOR.especial} apagado={apagado}
            subtitulo={`Pagan ${money(form.costo_distritos_especiales)} fijo.`}
          >
            <SelectorDistritos
              label="Distritos especiales" value={form.distritos_especiales} color={GRUPO_COLOR.especial}
              excluir={form.distritos_gratis}
              onChange={(v) => set('distritos_especiales', v)}
            />
            <FormControlLabel
              sx={{ mt: 1 }}
              control={<Switch color="success" checked={form.distritos_especiales_sin_minimo} onChange={(e) => set('distritos_especiales_sin_minimo', e.target.checked)} />}
              label={<Typography sx={{ fontSize: 13 }}>{form.distritos_especiales_sin_minimo ? 'Costo fijo siempre (sin compra mínima)' : 'Aplican la compra mínima como otros distritos'}</Typography>}
            />
          </Seccion>

          <Seccion
            icon={<CardGiftcardOutlinedIcon fontSize="small" />} titulo="Distritos con delivery GRATIS" color={GRUPO_COLOR.gratis} apagado={apagado}
            subtitulo={`Gratis desde ${money(form.monto_minimo_compra)}; si es menor pagan ${money(form.costo_envio_baja_compra)} (nunca se bloquea).`}
          >
            <SelectorDistritos
              label="Distritos gratis" value={form.distritos_gratis} color={GRUPO_COLOR.gratis}
              onChange={(v) => setForm((p) => ({
                ...p,
                distritos_gratis: v,
                // Un distrito gratis deja de ser especial
                distritos_especiales: p.distritos_especiales.filter((d) => !incluye(v, d)),
              }))}
            />
          </Seccion>
        </Grid>

        {/* ── Resumen de reglas ────────────────────────────────────────── */}
        <Grid item xs={12}>
          <Typography sx={{ fontWeight: 700, color: '#475569', mb: 1.5 }}>Resumen de reglas (en orden de prioridad)</Typography>
          <Grid container spacing={1.5}>
            {reglas.map((r, i) => (
              <Grid item xs={12} sm={6} lg={3} key={r.titulo}>
                <Box sx={{
                  height: '100%', p: 1.8, borderRadius: 2, bgcolor: '#fff', border: '1px solid #e5e9f0',
                  borderTop: `4px solid ${r.color}`, opacity: apagado ? 0.55 : 1,
                }}
                >
                  <Typography sx={{ fontSize: 12, fontWeight: 800, color: r.color, mb: 0.5 }}>{`${i + 1}. ${r.titulo}`}</Typography>
                  <Typography sx={{ fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>{r.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>

      {/* ── Barra de guardado ─────────────────────────────────────────── */}
      <Paper
        elevation={0}
        sx={{
          position: 'sticky', bottom: 12, mt: 3, px: 2.5, py: 1.5, borderRadius: 3, zIndex: 5,
          display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap',
          border: `1px solid ${cambios ? `${GOLD}66` : '#e5e9f0'}`,
          bgcolor: cambios ? '#fffbf2' : '#fff', boxShadow: '0 8px 28px rgba(15,23,42,.10)',
        }}
      >
        <Typography sx={{ flex: 1, fontSize: 13, color: cambios ? '#92400e' : '#64748b', fontWeight: cambios ? 700 : 500 }}>
          {cambios ? 'Tienes cambios sin guardar.' : 'Todo guardado.'}
        </Typography>
        <Tooltip title="Descartar cambios">
          <span>
            <Button variant="outlined" color="inherit" startIcon={<RestartAltIcon />} disabled={!cambios || guardando} onClick={() => setForm(original)}>
              Descartar
            </Button>
          </span>
        </Tooltip>
        <Button
          variant="contained" startIcon={guardando ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
          disabled={!cambios || guardando} onClick={guardar}
          sx={{ bgcolor: NAVY, '&:hover': { bgcolor: '#0f1733' }, textTransform: 'none', fontWeight: 700, px: 3 }}
        >
          {guardando ? 'Guardando…' : 'Guardar configuración'}
        </Button>
      </Paper>
    </Box>
  );
}
