import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, CircularProgress, FormControlLabel, MenuItem, Pagination, Stack, Switch, Tab, Tabs, TextField, Typography } from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import { apiClient } from '../../../contexts/JWTAuthContext';
import './newsletter.css';
const blank = { tipo: 'oferta', asunto: '', contenido: '', url: '', porcentaje: '', vigencia_dias: 30 };
const types = { oferta: 'Promoción', novedad: 'Novedad', codigo: 'Cupón especial' };
const count = (c, state) => Number(c.envios?.find(e => e.estado === state)?.cantidad || 0);
function status(c) {
  if (c.estado === 'borrador') return ['Borrador', 'default'];
  if (count(c, 'pendiente') + count(c, 'enviando')) return ['Envío en curso', 'info'];
  if (count(c, 'error')) return ['Revisar envíos', 'warning'];
  return [count(c, 'enviado') ? 'Envío completado' : 'Sin destinatarios', 'success'];
}
function errorMessage(e) { return e.response?.data?.errors ? Object.values(e.response.data.errors).flat().join(' ') : e.response?.data?.message || e.message || 'No se pudo completar la acción.'; }
export default function NewsletterIndexPage() {
  const [data, setData] = useState(null), [cfg, setCfg] = useState(null), [tab, setTab] = useState('campaigns');
  const [draft, setDraft] = useState(blank), [editing, setEditing] = useState(false), [preview, setPreview] = useState(null), [discount, setDiscount] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const [subscribers, setSubscribers] = useState(null), [query, setQuery] = useState(''), [page, setPage] = useState(1), [subLoading, setSubLoading] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const couponsEnabled = data?.config?.coupons_enabled === true;
  const form = useRef(null), mounted = useRef(true);
  async function refresh() {
    const r = await apiClient.get('/newsletter');
    if (mounted.current) { setData(r.data); setCfg(prev => prev || r.data.config); }
  }
  useEffect(() => { mounted.current = true; refresh().catch(e => setError(errorMessage(e))); return () => { mounted.current = false; }; }, []);
  const pending = data?.campaigns.some(c => count(c, 'pendiente') + count(c, 'enviando') || c.fallos?.some(e => e.reintentar_at && e.intentos < 3));
  useEffect(() => { if (!pending || busy) return; const timer = setInterval(() => refresh().catch(() => {}), 10000); return () => clearInterval(timer); }, [pending, busy]);
  useEffect(() => {
    if (tab !== 'subscribers') return;
    let active = true; setSubLoading(true);
    const timer = setTimeout(() => apiClient.get('/newsletter/subscribers', { params: { q: query, page } }).then(r => { if (active) setSubscribers(r.data); }).catch(e => { if (active) setError(errorMessage(e)); }).finally(() => { if (active) setSubLoading(false); }), 250);
    return () => { active = false; clearTimeout(timer); };
  }, [tab, query, page]);
  async function run(fn, message) {
    setBusy(true); setError(''); setNotice('');
    try {
      await fn(); setNotice(message);
      try { await refresh(); if (tab === 'subscribers') { const r = await apiClient.get('/newsletter/subscribers', { params: { q: query, page } }); setSubscribers(r.data); } } catch { setError('Los cambios se guardaron, pero no se pudo actualizar la lista. Pulsa Actualizar.'); }
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }
  async function removeSelected() {
    const selected = deleting;
    await run(async () => {
      await apiClient.delete(`/newsletter/campaigns/${selected.id}`);
      if (preview?.id === selected.id) setPreview(null);
      if (draft.id === selected.id) { setEditing(false); setDraft(blank); }
      setDeleting(null);
    }, 'Publicación eliminada. Sus envíos pendientes quedaron cancelados.');
    setDeleting(null);
  }
  function openEditor(c) { setDraft(c ? { ...c, url: c.url || '', porcentaje: c.porcentaje || '' } : { ...blank, vigencia_dias: cfg.vigencia_dias }); setDiscount(Boolean(c?.porcentaje || c?.tipo === 'codigo')); setEditing(true); setPreview(null); setError(''); setNotice(''); }
  async function save(publicar) {
    if (!form.current.reportValidity()) return;
    if ((draft.tipo === 'codigo' || discount) && (!Number(draft.porcentaje) || Number(draft.porcentaje) > 90)) { setError('Indica un descuento entre 1 % y 90 %.'); return; }
    await run(async () => {
      const r = await apiClient.post('/newsletter/campaigns', { ...draft, publicar, porcentaje: discount || draft.tipo === 'codigo' ? Number(draft.porcentaje) : null });
      if (publicar) { setEditing(false); setDraft(blank); } else setDraft(prev => ({ ...prev, id: r.data.id }));
    }, publicar ? 'Publicación guardada. El envío a los suscriptores comienza automáticamente.' : 'Borrador guardado. Puedes seguir editándolo; todavía no se enviaron correos.');
  }
  const field = (key, label, extra = {}) => <TextField fullWidth size="small" label={label} value={draft[key] ?? ''} onChange={e => setDraft(prev => ({ ...prev, [key]: e.target.value }))} {...extra} />;
  function emailPreview(c) {
    return <aside className="nl-preview" aria-label="Vista previa del correo"><div className="nl-preview-label"><MailOutlineIcon fontSize="small" /> Así lo recibirá el suscriptor</div><div className="nl-email"><div className="nl-email-brand">Detalles Rossety</div><div className="nl-email-body"><h2>{c.asunto || 'Asunto del correo'}</h2><p>{c.contenido || 'El mensaje que escribas aparecerá aquí.'}</p>{couponsEnabled && Number(c.porcentaje) > 0 && <div className="nl-email-coupon"><strong>{c.porcentaje}% de descuento</strong><span>Código personal generado para cada suscriptor</span><small>Un uso · Válido por {c.vigencia_dias} días · No incluye envío</small></div>}{c.url && <span className="nl-email-link">Ver en Rossety</span>}<small className="nl-email-bottom">Incluye un enlace para cancelar la suscripción.</small></div></div></aside>;
  }
  if (!data) return <Box p={3}>{error ? <Alert severity="error" action={<Button onClick={() => refresh().catch(e => setError(errorMessage(e)))}>Reintentar</Button>}>{error}</Alert> : <CircularProgress aria-label="Cargando suscripciones" />}</Box>;
  return <div className="nl">
    <header className="nl-head"><div><h1>Suscripciones y promociones</h1><p>Publica novedades y beneficios para quienes se registran en tu web.</p></div><div className="nl-head-meta"><span>{data.suscriptores} suscriptores</span><Chip size="small" label="Envío automático" color="success" variant="outlined" /></div></header>
    <Tabs value={tab} onChange={(_, value) => { setTab(value); setError(''); setNotice(''); }} variant="scrollable" allowScrollButtonsMobile aria-label="Administrar suscripciones" className="nl-tabs"><Tab value="campaigns" label="Promociones" /><Tab value="welcome" label="Bienvenida" /><Tab value="subscribers" label="Suscriptores" /></Tabs>
    {!couponsEnabled && <Alert severity="info" sx={{mb:2}}>Cupones temporalmente desactivados. Se conservan los códigos y las campañas existentes. Puedes publicar novedades sin cupones.</Alert>}
    {data.transporte?.pruebas && <div className="nl-transport">Modo de prueba: los correos se reciben en Mailtrap, no en las bandejas de los clientes.</div>}
    {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}{notice && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setNotice('')}>{notice}</Alert>}
    {tab === 'campaigns' && <>
      {editing ? <><div className="nl-section-head"><div><Button startIcon={<ArrowBackIcon />} disabled={busy} onClick={() => setEditing(false)}>Volver a promociones</Button><h2>{draft.id ? 'Editar borrador' : 'Nueva publicación'}</h2><p>Al publicarla, el sistema prepara el correo para tus {data.suscriptores} suscriptores actuales.</p></div></div>
      <div className="nl-compose"><form ref={form} onSubmit={e => { e.preventDefault(); save(true); }} className="nl-editor">
        <TextField select fullWidth size="small" label="¿Qué vas a compartir?" value={draft.tipo} onChange={e => { const tipo = e.target.value; setDraft(prev => ({ ...prev, tipo })); setDiscount(tipo === 'codigo'); }}><MenuItem value="oferta">Promoción</MenuItem><MenuItem value="novedad">Novedad</MenuItem>{couponsEnabled && <MenuItem value="codigo">Cupón especial</MenuItem>}</TextField>
        {field('asunto', 'Asunto del correo', { required: true, inputProps: { maxLength: 180 }, helperText: 'Es el título que aparecerá en la bandeja de entrada.' })}
        {field('contenido', 'Mensaje para tus suscriptores', { required: true, multiline: true, minRows: 5, inputProps: { maxLength: 10000 } })}
        {field('url', 'Enlace a la tienda o promoción (opcional)', { type: 'url', placeholder: 'https://tu-web.com/tienda' })}
        {couponsEnabled && <div className="nl-discount"><FormControlLabel control={<Switch checked={discount || draft.tipo === 'codigo'} disabled={draft.tipo === 'codigo'} onChange={e => setDiscount(e.target.checked)} />} label="Incluir un cupón de descuento" />{(discount || draft.tipo === 'codigo') && <><div className="nl-fields">{field('porcentaje', 'Descuento (%)', { required: true, type: 'number', inputProps: { min: 1, max: 90 } })}{field('vigencia_dias', 'Vigencia (días)', { required: true, type: 'number', inputProps: { min: 1, max: 365 } })}</div><p>Cada destinatario recibirá un código diferente. Este cupón también se puede usar después de la primera compra.</p></>}</div>}
        <div className="nl-actions"><Button type="submit" variant="contained" disabled={busy}>{busy ? 'Guardando…' : `Publicar ${types[draft.tipo].toLowerCase()}`}</Button><Button disabled={busy} onClick={() => save(false)}>Guardar borrador</Button>{draft.id && <Button color="error" startIcon={<DeleteOutlineIcon />} disabled={busy} onClick={() => setDeleting({ id: draft.id, name: draft.asunto })}>Eliminar borrador</Button>}</div><p className="nl-note">Publicar activa el envío automático. Guardar borrador conserva el contenido sin enviarlo.</p>
      </form>{emailPreview({ ...draft, porcentaje: discount || draft.tipo === 'codigo' ? draft.porcentaje : null })}</div></> : <>
      <div className="nl-section-head"><div><h2>Tus publicaciones</h2><p>Las publicadas se envían automáticamente. El estado se actualiza mientras hay envíos en curso.</p></div><Stack direction="row" spacing={1}><Button startIcon={<RefreshIcon />} disabled={busy} onClick={() => run(async () => {}, 'Lista actualizada.')}>Actualizar</Button><Button startIcon={<AddIcon />} variant="contained" onClick={() => openEditor()}>Nueva publicación</Button></Stack></div>
      {!data.campaigns.length ? <div className="nl-empty"><MailOutlineIcon /><h3>Aún no has publicado promociones</h3><p>Comparte una promoción o una novedad. Nosotros preparamos el correo para tus suscriptores.</p><Button variant="outlined" onClick={() => openEditor()}>Crear primera publicación</Button></div> : <div className="nl-publications">{data.campaigns.map(c => { const [label, color] = status(c); return <article className="nl-publication" key={c.id}><div className="nl-publication-main"><span className="nl-type">{types[c.tipo]}</span><h3>{c.asunto}</h3><p>{c.contenido}</p><div className="nl-delivery-count"><Chip size="small" label={label} color={color} variant="outlined" />{c.estado !== 'borrador' && <span>{count(c, 'enviado')} enviados · {count(c, 'pendiente') + count(c, 'enviando')} pendientes · {count(c, 'error')} fallidos</span>}</div>{c.fallos?.length > 0 && <details><summary>Ver por qué fallaron los correos</summary>{c.fallos.map(f => <div className="nl-failure" key={f.email}><strong>{f.email}</strong><p>{f.error?.includes('Too many emails per second') ? (f.intentos >= 3 ? 'El proveedor sigue limitando el envío después de tres intentos. Puedes reintentar los correos fallidos.' : 'El proveedor limitó el ritmo de envío. Se reintentará automáticamente hasta tres veces.') : f.error}</p></div>)}</details>}</div><div className="nl-publication-actions">{c.estado === 'borrador' ? <Button variant="outlined" disabled={busy || (!couponsEnabled && (c.tipo === 'codigo' || Number(c.porcentaje) > 0))} onClick={() => openEditor(c)}>Continuar borrador</Button> : <Button onClick={() => setPreview(preview?.id === c.id ? null : c)}>Ver correo</Button>}{count(c, 'error') > 0 && <Button disabled={busy} onClick={() => run(() => apiClient.post(`/newsletter/campaigns/${c.id}/retry`), 'Se reintentará el envío de los correos fallidos.')}>Reintentar fallidos</Button>}<Button color="error" startIcon={<DeleteOutlineIcon />} disabled={busy} onClick={() => setDeleting({ id: c.id, name: c.asunto })}>Eliminar</Button></div></article>; })}</div>}
      {preview && <div className="nl-history-preview">{emailPreview(preview)}</div>}
      </>}
    </>}
    {tab === 'welcome' && <><div className="nl-section-head"><div><h2>Bienvenida a suscriptores</h2><p>Se envía automáticamente cuando una persona registra su correo en la web.</p></div></div><div className="nl-compose"><form className="nl-editor" onSubmit={e => { e.preventDefault(); run(async () => { const r = await apiClient.put('/newsletter/config', { ...cfg, activo: Boolean(cfg.activo) }); setCfg(r.data.config); }, 'Bienvenida actualizada. Los nuevos códigos usarán esta configuración.'); }}><FormControlLabel control={<Switch checked={Boolean(cfg.activo)} onChange={e => setCfg(prev => ({ ...prev, activo: e.target.checked }))} />} label="Permitir nuevas suscripciones" />{couponsEnabled && <div className="nl-fields">{[['porcentaje', 'Descuento de primera compra (%)', 90], ['vigencia_dias', 'Vigencia (días)', 365]].map(([key, label, max]) => <TextField key={key} fullWidth required type="number" size="small" label={label} value={cfg[key]} inputProps={{ min: 1, max }} onChange={e => setCfg(prev => ({ ...prev, [key]: e.target.value }))} />)}</div>}<TextField fullWidth required size="small" label="Título que aparece en la web" value={cfg.titulo} onChange={e => setCfg(prev => ({ ...prev, titulo: e.target.value }))} helperText="{porcentaje} se reemplaza por el descuento configurado." /><TextField fullWidth required multiline minRows={2} label="Texto de suscripción" value={cfg.subtitulo} onChange={e => setCfg(prev => ({ ...prev, subtitulo: e.target.value }))} />{couponsEnabled && <div className="nl-rules"><strong>Condiciones del beneficio</strong><p>Solo primera compra · Mismo correo de suscripción · Un uso por código · No incluye envío.</p><p>Los códigos ya entregados conservan su porcentaje y vencimiento.</p></div>}<Button variant="contained" type="submit" disabled={busy}>Guardar bienvenida</Button></form><aside className="nl-preview"><div className="nl-preview-label">Así aparece en tu web</div><div className="nl-web-preview"><h2>{cfg.titulo.replace('{porcentaje}', cfg.porcentaje)}</h2><p>{cfg.subtitulo}</p><div>Correo electrónico <span>Suscribirme</span></div><small>{couponsEnabled ? "El cliente recibirá su código personal al suscribirse." : "El cliente recibirá un correo de bienvenida, sin cupones."}</small></div></aside></div></>}
    {tab === 'subscribers' && <><div className="nl-section-head"><div><h2>Personas suscritas</h2><p>Consulta tus suscriptores. La bienvenida se envía automáticamente; puedes reenviarla si lo necesitan.</p></div><TextField size="small" type="search" label="Buscar por correo" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} /></div>{subLoading ? <CircularProgress size={24} aria-label="Buscando suscriptores" /> : <><div className="nl-subs">{subscribers?.data.map(s => { const c = couponsEnabled ? s.cupon : null; const used = c?.pedido_id; const expired = c && new Date(c.vence_at.replace(' ', 'T')) < new Date(); return <article className="nl-subscriber" key={s.id_suscriptores}><div><strong>{s.email}</strong><span>{c ? `${c.porcentaje}% · ${used ? 'Código utilizado' : expired ? 'Código vencido' : 'Código disponible'}` : (couponsEnabled ? 'Sin código de bienvenida' : 'Suscripción activa')}</span>{c && <code>{c.codigo}</code>}</div><Button disabled={busy} onClick={() => run(() => apiClient.post('/newsletter/welcome', { email: s.email }), 'Bienvenida reenviada al correo del suscriptor.')}>Reenviar bienvenida</Button></article>; })}{!subscribers?.data.length && <p className="nl-note">No hay suscriptores que coincidan con la búsqueda.</p>}</div>{subscribers?.last_page > 1 && <Pagination count={subscribers.last_page} page={page} onChange={(_, p) => setPage(p)} sx={{ mt: 2 }} />}</>}</>}
    <Dialog open={Boolean(deleting)} onClose={() => { if (!busy) setDeleting(null); }} maxWidth="xs" fullWidth aria-labelledby="nl-delete-title">
      <DialogTitle id="nl-delete-title">Eliminar publicación</DialogTitle>
      <DialogContent><DialogContentText sx={{ overflowWrap: 'anywhere' }}><strong>{deleting?.name}</strong><br />Se quitará de la lista y se cancelarán sus envíos pendientes. Los correos ya enviados o en proceso no se pueden retirar; los cupones entregados conservan su vigencia.</DialogContentText></DialogContent>
      <DialogActions><Button disabled={busy} onClick={() => setDeleting(null)}>Cancelar</Button><Button variant="contained" color="error" disabled={busy} onClick={removeSelected}>{busy ? 'Eliminando…' : 'Eliminar'}</Button></DialogActions>
    </Dialog>
  </div>;
}
