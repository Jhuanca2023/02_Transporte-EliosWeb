import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Grid, Paper, Chip, Button, TextField,
  IconButton, Collapse, Alert, Snackbar, CircularProgress,
  Divider, InputAdornment, Tooltip, ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import SaveOutlinedIcon from '@mui/icons-material/SaveOutlined';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import KeyOutlinedIcon from '@mui/icons-material/KeyOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { PortletHeader } from '../../../partials/content/Portlet';
import * as pasarelaApi from '../../../api/pasarela.api';

// ─── Colores de marca por pasarela ──────────────────────────────────────────
const GATEWAY_THEME = {
  culqi: {
    primary:    '#0066CC',
    light:      '#e8f2ff',
    border:     '#99c4f5',
    gradient:   'linear-gradient(135deg, #0066CC 0%, #0084ff 100%)',
    logoText:   'CULQI',
  },
  izipay: {
    primary:    '#E31C25',
    light:      '#fff0f1',
    border:     '#f5a0a4',
    gradient:   'linear-gradient(135deg, #E31C25 0%, #ff4d55 100%)',
    logoText:   'IZIPAY',
  },
  stripe: {
  primary:  '#635BFF',
  light:    '#f0efff',
  border:   '#b8b4ff',
  gradient: 'linear-gradient(135deg, #635BFF 0%, #8b85ff 100%)',
  logoText: 'STRIPE',
  },
  paypal: {
    primary:    '#003087',
    light:      '#e6ebf3',
    border:     '#99accf',
    gradient:   'linear-gradient(135deg, #003087 0%, #0070ba 100%)',
    logoText:   'PAYPAL',
  },
  whatsapp: {
    primary:    '#1DA851',
    light:      '#e9faf0',
    border:     '#9be3b7',
    gradient:   'linear-gradient(135deg, #128C7E 0%, #25D366 100%)',
    logoText:   'WHATSAPP',
  },
};

/** Pasarelas sin cobro en línea: no usan claves API ni modo prueba/producción. */
const SIN_PAGO_ONLINE = ['whatsapp'];

/** Ayuda por clave para la card de WhatsApp. */
const WHATSAPP_PLACEHOLDER = {
  WHATSAPP_NUMERO: 'Ej: 51964381275 (vacío = número de WhatsApp del sitio)',
  WHATSAPP_ENCABEZADO: 'Ej: NUEVO PEDIDO — rossety',
};

const DEFAULT_THEME = {
  primary: '#555', light: '#f5f5f5', border: '#ccc',
  gradient: 'linear-gradient(135deg, #555 0%, #888 100%)',
  logoText: '?',
};

/** BD / JSON pueden devolver 1, "1" o true según entorno; no usar === 1 solo */
function esPasarelaActiva(val) {
  return val === true || val === 1 || val === '1';
}

// ─── Logo de pasarela (texto estilizado) ────────────────────────────────────
const GatewayLogo = ({ codigo, nombre, size = 'md' }) => {
  const theme  = GATEWAY_THEME[codigo] || DEFAULT_THEME;
  const sz     = size === 'sm' ? { px: 1.5, py: 0.4, fontSize: '0.7rem' } : { px: 2, py: 0.6, fontSize: '0.95rem' };
  return (
    <Box sx={{
      display: 'inline-flex', alignItems: 'center', gap: 0.75,
      background: theme.gradient,
      borderRadius: 1.5,
      px: sz.px, py: sz.py,
    }}>
      {codigo === 'whatsapp' && (
        <WhatsAppIcon sx={{ color: 'white', fontSize: size === 'sm' ? 14 : 20 }} />
      )}
      <Typography sx={{ color: 'white', fontWeight: 900, fontSize: sz.fontSize, letterSpacing: '0.05em' }}>
        {theme.logoText}
      </Typography>
    </Box>
  );
};

// ─── Encabezado de sección ──────────────────────────────────────────────────
const SectionLabel = ({ children, color = '#666' }) => (
  <Typography sx={{
    fontSize: '0.62rem', fontWeight: 700, color,
    textTransform: 'uppercase', letterSpacing: '0.1em', mb: 1,
  }}>
    {children}
  </Typography>
);

// ════════════════════════════════════════════════════════════════════════════
// COMPONENTE PRINCIPAL
// ════════════════════════════════════════════════════════════════════════════
const PasarelaIndexPage = () => {
  const [pasarelas,      setPasarelas]      = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [activating,     setActivating]     = useState(null);   // id en proceso
  const [saving,         setSaving]         = useState(null);   // codigo en proceso
  const [expandedConfig, setExpandedConfig] = useState(null);   // codigo expandido
  const [editConfigs,    setEditConfigs]    = useState({});     // { codigo: { clave: valor } }
  const [modoActual,     setModoActual]     = useState({});     // { codigo: 'test'|'produccion' }
  const [showSecret,     setShowSecret]     = useState({});     // { uniqueKey: bool }
  const [snack,          setSnack]          = useState({ open: false, msg: '', severity: 'success' });

  // ── Carga de datos ────────────────────────────────────────────────────────
  const cargar = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await pasarelaApi.listar();
      setPasarelas(data);

      // Inicializar estado local de edición y el modo por pasarela
      const ec = {};
      const md = {};
      data.forEach(p => {
        const modo = p.modo || 'produccion';
        md[p.codigo] = modo;
        ec[p.codigo] = {};
        p.configs.forEach(c => {
          ec[p.codigo][c.clave] = (modo === 'test' ? c.valor_test : c.valor) || '';
        });
      });
      setEditConfigs(ec);
      setModoActual(md);
    } catch {
      notify('Error al cargar las pasarelas de pago', 'error');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const notify = (msg, severity = 'success') =>
    setSnack({ open: true, msg, severity });

  const closeSnack = () => setSnack(s => ({ ...s, open: false }));

  const toggleSecret = (key) =>
    setShowSecret(prev => ({ ...prev, [key]: !prev[key] }));

  const handleConfigChange = (codigo, clave, valor) =>
    setEditConfigs(prev => ({ ...prev, [codigo]: { ...prev[codigo], [clave]: valor } }));

  // ── Activar pasarela ──────────────────────────────────────────────────────
  const handleActivar = async (id, nombre) => {
    setActivating(id);
    try {
      await pasarelaApi.activar({ id_pago_pasarela: id });
      notify(`✓ ${nombre} activada como pasarela de pago`);
      await cargar();
    } catch (err) {
      const status = err?.response?.status;
      const body = err?.response?.data;
      console.error('[Pasarelas] activar', { status, body, message: err?.message });
      notify(
        body?.message || err?.message || 'Error al activar la pasarela',
        'error',
      );
    } finally {
      setActivating(null);
    }
  };

  // ── Cambiar modo Test / Producción ────────────────────────────────────────
  const handleCambiarModo = async (pasarela, nuevoModo) => {
    if (!nuevoModo || modoActual[pasarela.codigo] === nuevoModo) return;
    try {
      await pasarelaApi.cambiarModo({ id_pago_pasarela: pasarela.id_pago_pasarela, modo: nuevoModo });
      await cargar({ silent: true });
      notify(`Modo ${nuevoModo === 'test' ? 'PRUEBA (test)' : 'PRODUCCIÓN'} activado para ${pasarela.nombre}`);
    } catch (err) {
      notify(err?.response?.data?.message || 'Error al cambiar de modo', 'error');
    }
  };

  // ── Guardar configuración ─────────────────────────────────────────────────
  const handleGuardarConfig = async (pasarela) => {
    setSaving(pasarela.codigo);
    try {
      const modo = modoActual[pasarela.codigo] || 'produccion';
      const configs = pasarela.configs.map(c => ({
        clave: c.clave,
        valor: editConfigs[pasarela.codigo]?.[c.clave] ?? '',
      }));
      await pasarelaApi.actualizarConfig({ id_pago_pasarela: pasarela.id_pago_pasarela, modo, configs });
      await cargar({ silent: true });
      notify(SIN_PAGO_ONLINE.includes(pasarela.codigo)
        ? `Configuración de ${pasarela.nombre} guardada correctamente`
        : `Claves de ${modo === 'test' ? 'PRUEBA' : 'PRODUCCIÓN'} guardadas correctamente`);
    } catch (error) {
      console.error('[Pasarelas] guardar config', error?.response?.data || error);
      notify(error?.response?.data?.message || 'Error al guardar la configuración', 'error');
    } finally {
      setSaving(null);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* ── Encabezado ─────────────────────────────────────────────────── */}
      <PortletHeader title="Administrador de Pasarelas de Pago" />

      {/* ── Alerta informativa ─────────────────────────────────────────── */}
      <Alert
        severity="info"
        icon={<CreditCardIcon />}
        sx={{ mb: 3, borderRadius: 2, border: '1px solid #bee3f8' }}
      >
        <Typography variant="body2">
          <strong>Solo puede haber una pasarela activa a la vez.</strong>{' '}
          Al activar una pasarela, las demás se desactivan automáticamente.
          La pasarela activa es la que procesará todos los cobros de la tienda.
          Con <strong>WhatsApp</strong> activo no hay cobro en línea: los pedidos se envían al WhatsApp de ventas.
        </Typography>
      </Alert>

      {/* ── Cards de pasarelas ─────────────────────────────────────────── */}
      <Grid container spacing={3}>
        {pasarelas.map(pasarela => {
          const theme       = GATEWAY_THEME[pasarela.codigo] || DEFAULT_THEME;
          const isActive = esPasarelaActiva(pasarela.is_activo);
          const isExpanded  = expandedConfig === pasarela.codigo;
          const isActivating = activating === pasarela.id_pago_pasarela;
          const isSaving    = saving === pasarela.codigo;
          const sinPagoOnline = SIN_PAGO_ONLINE.includes(pasarela.codigo);
          const modo        = sinPagoOnline ? 'produccion' : (modoActual[pasarela.codigo] || 'produccion');
          const esTest      = modo === 'test';

          return (
            <Grid item xs={12} md={6} key={pasarela.id_pago_pasarela}>
              <Paper
                elevation={0}
                sx={{
                  border      : isActive ? `2px solid ${theme.primary}` : '1.5px solid #e0e6ed',
                  borderRadius: 3,
                  overflow    : 'hidden',
                  transition  : 'all 0.25s ease',
                  boxShadow   : isActive ? `0 6px 28px ${theme.primary}20` : '0 2px 8px #0000000a',
                }}
              >
                {/* ── Barra de color superior (solo si activa) ── */}
                {isActive && (
                  <Box sx={{ height: 4, background: theme.gradient }} />
                )}

                {/* ── Cabecera de la card ─────────────────────── */}
                <Box sx={{
                  px: 3, py: 2.5,
                  bgcolor: isActive ? theme.light : '#fafbfc',
                  borderBottom: '1px solid #eaecf0',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2,
                }}>
                  {/* Logo + nombre + estado */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {/* Indicador de selección */}
                    {isActive
                      ? <CheckCircleRoundedIcon sx={{ color: theme.primary, fontSize: 26 }} />
                      : <RadioButtonUncheckedRoundedIcon sx={{ color: '#c0c8d2', fontSize: 26 }} />
                    }
                    <Box>
                      <GatewayLogo codigo={pasarela.codigo} nombre={pasarela.nombre} />
                      <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        {isActive && (
                          <Chip
                            label="ACTIVA"
                            size="small"
                            icon={<CheckIcon sx={{ fontSize: '11px !important', color: 'white !important' }} />}
                            sx={{
                              bgcolor: theme.primary, color: 'white',
                              height: 18, fontSize: '0.58rem', fontWeight: 700,
                              letterSpacing: '0.08em',
                              '& .MuiChip-label': { px: 0.8 },
                            }}
                          />
                        )}
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                          {pasarela.nombre}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  {/* Acción: Activar o badge "En uso" */}
                  {!isActive ? (
                    <Tooltip title={`Cambiar a ${pasarela.nombre}`}>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={isActivating
                          ? <CircularProgress size={13} color="inherit" />
                          : <PowerSettingsNewIcon fontSize="small" />
                        }
                        onClick={() => handleActivar(pasarela.id_pago_pasarela, pasarela.nombre)}
                        disabled={!!activating}
                        sx={{
                          bgcolor: theme.primary, color: 'white',
                          '&:hover': { bgcolor: theme.primary, filter: 'brightness(0.88)' },
                          borderRadius: 2, textTransform: 'none', fontWeight: 600,
                          minWidth: 110, whiteSpace: 'nowrap',
                        }}
                      >
                        {isActivating ? 'Activando...' : 'Activar'}
                      </Button>
                    </Tooltip>
                  ) : (
                    <Chip
                      label="En uso"
                      size="small"
                      icon={<CheckIcon sx={{ fontSize: '12px !important' }} />}
                      sx={{
                        bgcolor: `${theme.primary}12`,
                        color  : theme.primary,
                        border : `1px solid ${theme.border}`,
                        fontWeight: 600, fontSize: '0.72rem',
                      }}
                    />
                  )}
                </Box>

                {/* ── Descripción ─────────────────────────────── */}
                <Box sx={{ px: 3, py: 1.5 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                    {pasarela.descripcion}
                  </Typography>
                </Box>

                {/* ── Footer: contador + botón de config ──────── */}
                <Divider />
                <Box sx={{ px: 3, py: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <KeyOutlinedIcon sx={{ fontSize: 14, color: 'text.disabled' }} />
                    <Typography variant="caption" color="text.disabled">
                      {sinPagoOnline
                        ? 'Sin cobro en línea · pedidos por chat'
                        : `${pasarela.configs?.length ?? 0} claves de configuración`}
                    </Typography>
                  </Box>

                  {/* ── Toggle Modo Test / Producción (solo pasarelas con cobro) ── */}
                  {!sinPagoOnline && (
                  <ToggleButtonGroup
                    size="small"
                    exclusive
                    value={modo}
                    onChange={(e, val) => handleCambiarModo(pasarela, val)}
                    sx={{
                      bgcolor: '#f1f3f6', borderRadius: '20px', p: '3px',
                      '& .MuiToggleButton-root': {
                        border: 'none', borderRadius: '18px !important',
                        textTransform: 'none', fontWeight: 700, fontSize: '0.68rem',
                        letterSpacing: '0.03em', px: 1.4, py: 0.35, color: '#8a94a6', gap: 0.5,
                      },
                      '& .MuiToggleButton-root.Mui-selected[value="produccion"]': {
                        bgcolor: '#e8f7ee', color: '#188a4b',
                        '&:hover': { bgcolor: '#e8f7ee' },
                      },
                      '& .MuiToggleButton-root.Mui-selected[value="test"]': {
                        bgcolor: '#fff4e5', color: '#c07500',
                        '&:hover': { bgcolor: '#fff4e5' },
                      },
                    }}
                  >
                    <ToggleButton value="produccion">
                      <VerifiedOutlinedIcon sx={{ fontSize: 14 }} /> Producción
                    </ToggleButton>
                    <ToggleButton value="test">
                      <ScienceOutlinedIcon sx={{ fontSize: 14 }} /> Prueba
                    </ToggleButton>
                  </ToggleButtonGroup>
                  )}

                  <Button
                    size="small"
                    startIcon={<SettingsOutlinedIcon fontSize="small" />}
                    onClick={() => setExpandedConfig(isExpanded ? null : pasarela.codigo)}
                    sx={{
                      textTransform: 'none', color: theme.primary, fontWeight: 600,
                      fontSize: '0.78rem',
                    }}
                  >
                    {isExpanded
                      ? 'Ocultar configuración'
                      : (sinPagoOnline ? `Configurar ${pasarela.nombre}` : 'Configurar claves')}
                  </Button>
                </Box>

                {/* ── Panel de configuración expandible ──────── */}
                <Collapse in={isExpanded}>
                  <Box sx={{ px: 3, pb: 3, bgcolor: '#fafbfc', borderTop: '1px solid #eaecf0' }}>

                    {sinPagoOnline ? (
                      <Alert
                        severity="success"
                        icon={<WhatsAppIcon fontSize="small" />}
                        sx={{ mt: 2, mb: 2, py: 0.5, fontSize: '0.78rem', borderRadius: 1.5 }}
                      >
                        Con {pasarela.nombre} activo, el checkout no cobra en línea: registra el pedido con su código
                        y abre WhatsApp con el detalle para tu asesor de ventas. Al activar otra pasarela,
                        el checkout vuelve al pago con tarjeta.
                      </Alert>
                    ) : (
                      <>
                        {/* Banner del modo que se está editando */}
                        <Alert
                          severity={esTest ? 'warning' : 'success'}
                          icon={esTest ? <ScienceOutlinedIcon fontSize="small" /> : <VerifiedOutlinedIcon fontSize="small" />}
                          sx={{ mt: 2, mb: 1.5, py: 0.5, fontSize: '0.78rem', borderRadius: 1.5, fontWeight: 600 }}
                        >
                          Estás editando las claves de <strong>{esTest ? 'PRUEBA (test)' : 'PRODUCCIÓN'}</strong>.
                          {' '}El checkout usa este modo mientras esté seleccionado arriba.
                        </Alert>

                        {/* Aviso sobre secretos */}
                        <Alert
                          severity="info"
                          icon={<LockOutlinedIcon fontSize="small" />}
                          sx={{ mb: 2, py: 0.5, fontSize: '0.75rem', borderRadius: 1.5 }}
                        >
                          Los campos son secretos. Si los dejas vacíos, el valor almacenado no se modifica.
                        </Alert>
                      </>
                    )}

                    <SectionLabel color={theme.primary}>
                      {sinPagoOnline
                        ? `Datos de ${pasarela.nombre}`
                        : `Claves API — ${pasarela.nombre} · ${esTest ? 'TEST' : 'PRODUCCIÓN'}`}
                    </SectionLabel>

                    <Grid container spacing={2}>
                      {pasarela.configs?.map(cfg => {
                        const secretKey = `${pasarela.codigo}_${cfg.clave}`;
                        const isVisible = !!showSecret[secretKey];

                        // Etiqueta y ayuda más claras para Culqi / Izipay
                        const isIzipay = pasarela.codigo === 'izipay';
                        const isCulqi  = pasarela.codigo === 'culqi';
                        const isPaypal = pasarela.codigo === 'paypal';
                        const baseLabel = cfg.etiqueta || cfg.clave;
                        const varName   = cfg.clave;
                        const friendlyLabel = (isIzipay || isCulqi || isPaypal)
                          ? `${baseLabel}  ·  ${varName}`
                          : baseLabel;

                        return (
                          <Grid item xs={12} sm={6} key={cfg.clave}>
                            <TextField
                              fullWidth
                              size="small"
                              label={`${cfg.es_secreto ? '🔒 ' : ''}${friendlyLabel}`}
                              type={cfg.es_secreto && !isVisible ? 'password' : 'text'}
                              value={editConfigs[pasarela.codigo]?.[cfg.clave] ?? ''}
                              onChange={e => handleConfigChange(pasarela.codigo, cfg.clave, e.target.value)}
                              placeholder={
                                cfg.es_secreto
                                  ? 'Dejar vacío para conservar valor actual'
                                  : (isIzipay || isCulqi || isPaypal)
                                    ? `${varName} (se usa en el backend/.env)`
                                    : (WHATSAPP_PLACEHOLDER[cfg.clave] || '')
                              }
                              InputLabelProps={sinPagoOnline ? { shrink: true } : undefined}
                              InputProps={{
                                endAdornment: cfg.es_secreto ? (
                                  <InputAdornment position="end">
                                    <Tooltip title={isVisible ? 'Ocultar' : 'Mostrar'}>
                                      <IconButton size="small" onClick={() => toggleSecret(secretKey)}>
                                        {isVisible
                                          ? <VisibilityOffOutlinedIcon sx={{ fontSize: 17 }} />
                                          : <VisibilityOutlinedIcon   sx={{ fontSize: 17 }} />
                                        }
                                      </IconButton>
                                    </Tooltip>
                                  </InputAdornment>
                                ) : undefined,
                              }}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: theme.primary },
                                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: theme.primary },
                                },
                                '& .MuiInputLabel-root.Mui-focused': { color: theme.primary },
                              }}
                            />
                          </Grid>
                        );
                      })}
                    </Grid>

                    {/* Botón guardar */}
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        variant="contained"
                        startIcon={isSaving
                          ? <CircularProgress size={14} color="inherit" />
                          : <SaveOutlinedIcon />
                        }
                        onClick={() => handleGuardarConfig(pasarela)}
                        disabled={isSaving}
                        sx={{
                          bgcolor: theme.primary, color: 'white',
                          '&:hover': { bgcolor: theme.primary, filter: 'brightness(0.88)' },
                          '&.Mui-disabled': { bgcolor: `${theme.primary}70`, color: 'white' },
                          borderRadius: 2, textTransform: 'none', fontWeight: 600, px: 3,
                        }}
                      >
                        {isSaving ? 'Guardando...' : (sinPagoOnline ? `Guardar ${pasarela.nombre}` : 'Guardar configuración')}
                      </Button>
                    </Box>
                  </Box>
                </Collapse>

              </Paper>
            </Grid>
          );
        })}
      </Grid>

      {/* ── Nota adicional: PaymentGatewayManager ──────────────────────── */}
      <Paper
        elevation={0}
        sx={{ mt: 4, p: 2.5, border: '1px solid #e0e6ed', borderRadius: 2, bgcolor: '#fafbfc' }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.8 }}>
          <strong>¿Cómo funciona en el backend?</strong> El servicio{' '}
          <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            PaymentGatewayManager
          </code>{' '}
          lee la pasarela activa desde la base de datos y expone métodos como{' '}
          <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            isCulqi()
          </code>{' '}
          e{' '}
          <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            isIzipay()
          </code>{' '}
          <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            stripe()
          </code>{' '}
          o{' '}
          <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            isPaypal()
          </code>{' '}
          para que el <code style={{ background: '#e8ecf0', padding: '1px 5px', borderRadius: 4 }}>
            CheckoutController
          </code>{' '}
          sepa qué pasarela usar en cada cobro.
        </Typography>
      </Paper>

      {/* ── Snackbar de notificaciones ─────────────────────────────────── */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={closeSnack}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={snack.severity}
          onClose={closeSnack}
          sx={{ borderRadius: 2, minWidth: 260 }}
        >
          {snack.msg}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PasarelaIndexPage;
