import React, { useEffect, useState } from "react";
import { styled } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Form, { Item, GroupItem, RequiredRule } from "devextreme-react/form";
import { Button as ButtonDev } from "devextreme-react";
import {
  HourglassEmptyRounded as HourglassIcon,
  AutorenewRounded as InProgressIcon,
  CheckCircleRounded as CheckIcon,
  CancelRounded as CancelIcon,
  DescriptionOutlined as DescriptionIcon,
  AttachFileRounded as AttachFileIcon,
  PictureAsPdfOutlined as PdfIcon,
  ImageOutlined as ImageIcon,
  ArticleOutlined as DocIcon,
  BarChartRounded as SheetIcon,
  PersonOutlineRounded as PersonIcon,
  CalendarTodayOutlined as CalendarIcon,
  ManageAccountsOutlined as ManageIcon,
  BuildOutlined as ToolsIcon,
  PlaceOutlined as LocationIcon,
} from "@mui/icons-material";
import { authJWTConfig } from "app/authJWTConfig";

export const DomainBackend = authJWTConfig.domain;

// ─── TOKENS (paleta Valento sobria) ────────────────────────────────────────
const COLOR = {
  navy:    '#172144',
  gold:    '#8C6B2E',
  text:    '#1e293b',
  muted:   '#64748b',
  label:   '#94a3b8',
  border:  '#e5e9f0',
  soft:    '#f8fafc',
  page:    '#f4f6f9',
  white:   '#ffffff',
};

// Solo el estado conserva color (es la información que importa)
const ESTADO_CFG = {
  pendiente:  { label: 'Pendiente',  color: '#b45309', bg: '#fef3c7', step: 0 },
  en_proceso: { label: 'En proceso', color: '#1d4ed8', bg: '#dbeafe', step: 1 },
  resuelto:   { label: 'Resuelto',   color: '#15803d', bg: '#dcfce7', step: 2 },
  rechazado:  { label: 'Rechazado',  color: '#b91c1c', bg: '#fee2e2', step: -1 },
};

const ESTADOS_OPCIONES = [
  { value: 'pendiente',  text: 'Pendiente' },
  { value: 'en_proceso', text: 'En Proceso' },
  { value: 'resuelto',   text: 'Resuelto' },
  { value: 'rechazado',  text: 'Rechazado' },
];

// ─── STYLED ────────────────────────────────────────────────────────────────
const PageWrap = styled('div')(({ theme }) => ({
  padding: '16px',
  background: COLOR.page,
  minHeight: '100vh',
  [theme.breakpoints.down('sm')]: { padding: '10px' },
}));

const Card = styled('div')({
  background: COLOR.white,
  borderRadius: '10px',
  border: `1px solid ${COLOR.border}`,
  overflow: 'hidden',
  marginBottom: '12px',
});

const CardHeader = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  padding: '10px 16px',
  borderBottom: `1px solid ${COLOR.border}`,
  color: COLOR.muted,
});

const CardBody = styled('div')({
  padding: '12px 16px',
});

const SectionTitle = styled('span')({
  fontWeight: 700,
  fontSize: '12px',
  textTransform: 'uppercase',
  letterSpacing: '0.6px',
  color: COLOR.navy,
});

const SubTitle = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '11px',
  fontWeight: 700,
  color: COLOR.gold,
  textTransform: 'uppercase',
  letterSpacing: '0.6px',
  margin: '4px 0 6px',
});

// ─── MINI COMPONENTS ───────────────────────────────────────────────────────
const Chip = ({ text, color = COLOR.muted, bg = COLOR.soft, border }) => (
  <span style={{
    background: bg, color, border: border ? `1px solid ${border}` : 'none',
    padding: '2px 10px', borderRadius: '999px',
    fontSize: '11.5px', fontWeight: 700, letterSpacing: '0.2px',
    display: 'inline-flex', alignItems: 'center', gap: '4px', whiteSpace: 'nowrap',
  }}>
    {text}
  </span>
);

// Dato compacto: etiqueta pequeña arriba, valor abajo, sin subrayado
const Field = ({ label, value }) => (
  <div style={{ minWidth: 0 }}>
    <div style={{
      fontSize: '10.5px', fontWeight: 600, textTransform: 'uppercase',
      letterSpacing: '0.5px', color: COLOR.label, marginBottom: '1px',
    }}>
      {label}
    </div>
    <div style={{
      fontSize: '13.5px', lineHeight: 1.4, color: value ? COLOR.text : COLOR.label,
      fontStyle: value ? 'normal' : 'italic', wordBreak: 'break-word',
    }}>
      {value || '—'}
    </div>
  </div>
);

const SectionHead = ({ icon, title, right }) => (
  <CardHeader>
    <span style={{ display: 'flex', alignItems: 'center', color: COLOR.navy }}>{icon}</span>
    <SectionTitle>{title}</SectionTitle>
    {right && <span style={{ marginLeft: 'auto' }}>{right}</span>}
  </CardHeader>
);

// Avance de estado compacto
const StatusProgress = ({ estado }) => {
  const steps = [
    { key: 'pendiente',  label: 'Pendiente',  Icon: HourglassIcon },
    { key: 'en_proceso', label: 'En proceso', Icon: InProgressIcon },
    { key: 'resuelto',   label: 'Resuelto',   Icon: CheckIcon },
  ];
  const cfg = ESTADO_CFG[estado] || ESTADO_CFG.pendiente;

  if (estado === 'rechazado') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: cfg.color, fontWeight: 700, fontSize: '12.5px' }}>
        <CancelIcon style={{ fontSize: 18 }} /> Reclamo rechazado
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', minWidth: 240 }}>
      {steps.map((s, i) => {
        const active = s.key === estado;
        const done = cfg.step > i;
        const on = active || done;
        const StepIcon = done ? CheckIcon : s.Icon;
        return (
          <React.Fragment key={s.key}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{
                width: 22, height: 22, borderRadius: '50%',
                display: 'grid', placeItems: 'center',
                background: on ? COLOR.navy : COLOR.soft,
                color: on ? COLOR.white : COLOR.label,
                border: on ? 'none' : `1px solid ${COLOR.border}`,
              }}>
                <StepIcon style={{ fontSize: 13 }} />
              </span>
              <span style={{ fontSize: '11.5px', fontWeight: active ? 700 : 500, color: on ? COLOR.navy : COLOR.label }}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div style={{ flex: 1, minWidth: 18, height: '2px', margin: '0 8px', background: done ? COLOR.navy : COLOR.border }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ─── FILE PREVIEW ──────────────────────────────────────────────────────────
const getFileExt = (nombre) => (nombre || '').split('.').pop().toLowerCase();
const isImageExt = (ext) => ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext);
const isPdfExt   = (ext) => ext === 'pdf';

const fileIconChar = (ext) => {
  if (isImageExt(ext)) return <ImageIcon fontSize="small" />;
  if (isPdfExt(ext))   return <PdfIcon fontSize="small" />;
  if (['doc', 'docx'].includes(ext)) return <DocIcon fontSize="small" />;
  if (['xls', 'xlsx'].includes(ext)) return <SheetIcon fontSize="small" />;
  return <AttachFileIcon fontSize="small" />;
};

const formatBytes = (bytes) => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
};

const botonSuave = {
  padding: '3px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer',
  border: `1px solid ${COLOR.border}`, borderRadius: '6px',
  background: COLOR.white, color: COLOR.navy, textDecoration: 'none', lineHeight: 1.5,
};

const FileCard = ({ archivo, url, index, previewsOpen, setPreviewsOpen }) => {
  const ext        = getFileExt(archivo.nombre_original);
  const canPreview = isImageExt(ext) || isPdfExt(ext);
  const open       = !!previewsOpen[index];
  const toggle     = () => setPreviewsOpen(p => ({ ...p, [index]: !p[index] }));

  return (
    <div style={{ borderRadius: '8px', border: `1px solid ${open ? COLOR.navy : COLOR.border}`, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 10px', background: COLOR.soft }}>
        <span style={{ color: COLOR.muted, display: 'flex' }}>{fileIconChar(ext)}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: '12.5px', fontWeight: 600, color: COLOR.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {archivo.nombre_original}
          </div>
          {archivo.tamanio && (
            <div style={{ fontSize: '11px', color: COLOR.label }}>
              {formatBytes(archivo.tamanio)} · {ext.toUpperCase()}
            </div>
          )}
        </div>
        {canPreview && (
          <button onClick={toggle} style={{ ...botonSuave, background: open ? COLOR.navy : COLOR.white, color: open ? COLOR.white : COLOR.navy }}>
            {open ? 'Cerrar' : 'Ver'}
          </button>
        )}
        <a href={url} target="_blank" rel="noopener noreferrer" title="Abrir en nueva pestaña" style={botonSuave}>
          Abrir ↗
        </a>
      </div>

      {open && (
        <div style={{ borderTop: `1px solid ${COLOR.border}` }}>
          {isPdfExt(ext) ? (
            <iframe src={url} title={archivo.nombre_original} width="100%" height="520px" style={{ display: 'block', border: 'none' }} />
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px', background: COLOR.soft }}>
              <img src={url} alt={archivo.nombre_original} style={{ maxWidth: '100%', maxHeight: '460px', objectFit: 'contain', borderRadius: '6px' }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────
const LibroReclamoEditPage = props => {
  const { accessButton, dataRowEditNew } = props;

  const [gestionData, setGestionData] = useState({
    estado: '',
    comentario_atencion: '',
    usuario_atencion: '',
  });
  const [archivos, setArchivos]         = useState([]);
  const [previewsOpen, setPreviewsOpen] = useState({});

  useEffect(() => {
    if (dataRowEditNew?.id_web_reclamos) {
      setGestionData({
        id_web_reclamos:     dataRowEditNew.id_web_reclamos,
        estado:              dataRowEditNew.estado || 'pendiente',
        comentario_atencion: dataRowEditNew.comentario_atencion || '',
        usuario_atencion:    dataRowEditNew.usuario_atencion || '',
      });

      if (dataRowEditNew.archivos_adjuntos) {
        try {
          const parsed = typeof dataRowEditNew.archivos_adjuntos === 'string'
            ? JSON.parse(dataRowEditNew.archivos_adjuntos)
            : dataRowEditNew.archivos_adjuntos;
          setArchivos(Array.isArray(parsed) ? parsed : []);
        } catch {
          setArchivos([]);
        }
      } else {
        setArchivos([]);
      }
    }
  }, [dataRowEditNew]);

  function grabar(e) {
    const result = e.validationGroup.validate();
    if (result.isValid) {
      props.actualizarReclamo({
        ...gestionData,
        id_web_reclamos: dataRowEditNew.id_web_reclamos,
      });
    }
  }

  const tipoLabel   = dataRowEditNew.tipo_solicitud === 'complaint' ? 'Queja' : 'Reclamo';
  const numReclamo  = `REC-${String(dataRowEditNew.id_web_reclamos).padStart(4, '0')}`;
  const estadoCfg   = ESTADO_CFG[dataRowEditNew.estado] || ESTADO_CFG.pendiente;
  const fecha       = (v) => (v ? new Date(v).toLocaleString('es-PE') : '—');
  const conRazon    = !!dataRowEditNew.razon_social;

  const nombreCompleto = [
    dataRowEditNew.nombres,
    dataRowEditNew.apellido_paterno,
    dataRowEditNew.apellido_materno,
  ].filter(Boolean).join(' ');

  return (
    <PageWrap>

      {/* ── CABECERA ── */}
      <div style={{
        background: COLOR.white, border: `1px solid ${COLOR.border}`, borderLeft: `4px solid ${COLOR.navy}`,
        borderRadius: '10px', padding: '12px 16px', marginBottom: '12px',
        display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px 24px',
      }}>
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '20px', fontWeight: 800, color: COLOR.navy, letterSpacing: '-0.3px' }}>{numReclamo}</span>
            <Chip text={tipoLabel} color={COLOR.gold} bg="#faf6ee" border="#ead9b5" />
            <Chip text={estadoCfg.label} color={estadoCfg.color} bg={estadoCfg.bg} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', marginTop: '4px', fontSize: '12.5px', color: COLOR.muted }}>
            {nombreCompleto && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <PersonIcon style={{ fontSize: 16 }} /> {nombreCompleto}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <CalendarIcon style={{ fontSize: 14 }} /> Registrado {fecha(dataRowEditNew.fecha_registro)}
            </span>
          </div>
        </div>

        <div style={{ flex: '1 1 300px' }}>
          <StatusProgress estado={dataRowEditNew.estado} />
        </div>

        <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
          {accessButton.editar && (
            <ButtonDev
              icon="save" text="Guardar" type="default" stylingMode="contained"
              hint="Guardar gestión" onClick={grabar} useSubmitBehavior={true} validationGroup="FormGestion"
            />
          )}
          <ButtonDev icon="close" text="Cancelar" type="normal" stylingMode="outlined" hint="Cancelar" onClick={props.cancelarEdicion} />
        </div>
      </div>

      <Grid container spacing={1.5}>

        {/* ─ COLUMNA IZQUIERDA ─ */}
        <Grid item xs={12} md={7}>

          {/* Consumidor: datos personales + domicilio */}
          <Card>
            <SectionHead icon={<PersonIcon fontSize="small" />} title="Consumidor" />
            <CardBody>
              <SubTitle>Datos personales</SubTitle>
              <Grid container spacing={1.5}>
                <Grid item xs={6} sm={3}><Field label="Tipo doc." value={dataRowEditNew.tipo_documento} /></Grid>
                <Grid item xs={6} sm={3}><Field label="N° documento" value={dataRowEditNew.numero_documento} /></Grid>
                <Grid item xs={12} sm={6}><Field label="Nombre completo" value={nombreCompleto} /></Grid>
                {conRazon && (
                  <Grid item xs={12} sm={6}><Field label="Razón social" value={dataRowEditNew.razon_social} /></Grid>
                )}
                <Grid item xs={12} sm={conRazon ? 3 : 6}><Field label="Teléfono" value={dataRowEditNew.telefono} /></Grid>
                <Grid item xs={12} sm={conRazon ? 3 : 6}><Field label="Email" value={dataRowEditNew.email} /></Grid>
              </Grid>

              <div style={{ borderTop: `1px dashed ${COLOR.border}`, margin: '12px 0 4px' }} />
              <SubTitle><LocationIcon style={{ fontSize: 14 }} /> Domicilio</SubTitle>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}><Field label="Dirección" value={dataRowEditNew.direccion} /></Grid>
                <Grid item xs={12} sm={6}>
                  <Field
                    label="Distrito · Provincia · Departamento"
                    value={[dataRowEditNew.distrito, dataRowEditNew.provincia, dataRowEditNew.departamento].filter(Boolean).join(', ')}
                  />
                </Grid>
              </Grid>
            </CardBody>
          </Card>

          {/* Detalle de la solicitud */}
          <Card>
            <SectionHead
              icon={<DescriptionIcon fontSize="small" />}
              title="Detalle de la solicitud"
              right={<Chip text={tipoLabel} color={COLOR.gold} bg="#faf6ee" border="#ead9b5" />}
            />
            <CardBody>
              {(dataRowEditNew.bien_contratado || dataRowEditNew.monto_reclamado) && (
                <Grid container spacing={1.5} style={{ marginBottom: 10 }}>
                  {dataRowEditNew.bien_contratado && (
                    <Grid item xs={12} sm={8}><Field label="Bien / servicio contratado" value={dataRowEditNew.bien_contratado} /></Grid>
                  )}
                  {dataRowEditNew.monto_reclamado && (
                    <Grid item xs={12} sm={4}><Field label="Monto reclamado" value={`S/ ${dataRowEditNew.monto_reclamado}`} /></Grid>
                  )}
                </Grid>
              )}
              <div style={{
                fontSize: '10.5px', fontWeight: 600, textTransform: 'uppercase',
                letterSpacing: '0.5px', color: COLOR.label, marginBottom: 4,
              }}>
                Descripción
              </div>
              <div style={{
                background: COLOR.soft, border: `1px solid ${COLOR.border}`, borderRadius: '8px',
                padding: '10px 12px', fontSize: '13.5px', lineHeight: 1.6,
                color: dataRowEditNew.detalles_solicitud ? COLOR.text : COLOR.label,
                fontStyle: dataRowEditNew.detalles_solicitud ? 'normal' : 'italic',
                whiteSpace: 'pre-wrap', minHeight: 56,
              }}>
                {dataRowEditNew.detalles_solicitud || 'Sin detalles'}
              </div>
            </CardBody>
          </Card>

          {/* Archivos adjuntos */}
          {archivos.length > 0 && (
            <Card>
              <SectionHead
                icon={<AttachFileIcon fontSize="small" />}
                title="Archivos adjuntos"
                right={<Chip text={`${archivos.length} archivo${archivos.length > 1 ? 's' : ''}`} />}
              />
              <CardBody>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {archivos.map((archivo, idx) => {
                    // La ruta guardada es "/storage/reclamos/filename.ext" → /api/storage_reclamo/{filename}
                    const filename = archivo.ruta ? archivo.ruta.split('/').pop() : '';
                    const url = `${DomainBackend}/api/storage_reclamo/${filename}`;
                    return (
                      <FileCard
                        key={idx}
                        archivo={archivo}
                        url={url}
                        index={idx}
                        previewsOpen={previewsOpen}
                        setPreviewsOpen={setPreviewsOpen}
                      />
                    );
                  })}
                </div>
              </CardBody>
            </Card>
          )}
        </Grid>

        {/* ─ COLUMNA DERECHA ─ */}
        <Grid item xs={12} md={5}>

          {/* Gestión */}
          <Card style={{ borderTop: `3px solid ${COLOR.navy}` }}>
            <SectionHead icon={<ManageIcon fontSize="small" />} title="Gestión del reclamo" />
            <CardBody>
              <Form formData={gestionData} id="formGestion" validationGroup="FormGestion" labelLocation="top">
                <GroupItem itemType="group" colCount={1} colSpan={1}>
                  <Item
                    dataField="estado"
                    label={{ text: "Estado del reclamo" }}
                    isRequired={true}
                    editorType="dxSelectBox"
                    editorOptions={{ items: ESTADOS_OPCIONES, valueExpr: "value", displayExpr: "text", stylingMode: "outlined" }}
                  >
                    <RequiredRule message="El estado es obligatorio" />
                  </Item>
                  <Item
                    dataField="usuario_atencion"
                    label={{ text: "Responsable de atención" }}
                    editorOptions={{ stylingMode: "outlined", placeholder: "Nombre del responsable" }}
                  />
                  <Item
                    dataField="comentario_atencion"
                    label={{ text: "Respuesta / comentario" }}
                    editorType="dxTextArea"
                    editorOptions={{ height: 120, stylingMode: "outlined", placeholder: "Escribe aquí la respuesta o acción tomada..." }}
                  />
                </GroupItem>
              </Form>
            </CardBody>
          </Card>

          {/* Última atención */}
          {dataRowEditNew.fecha_atencion && (
            <Card>
              <SectionHead icon={<CheckIcon fontSize="small" />} title="Última atención" />
              <CardBody>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: '12.5px' }}>
                  <span style={{ fontWeight: 700, color: COLOR.text }}>{dataRowEditNew.usuario_atencion || 'Sin especificar'}</span>
                  <span style={{ color: COLOR.muted }}>{fecha(dataRowEditNew.fecha_atencion)}</span>
                </div>
                {dataRowEditNew.comentario_atencion && (
                  <div style={{
                    marginTop: 6, padding: '8px 10px', background: COLOR.soft, borderRadius: 6,
                    borderLeft: `3px solid ${COLOR.gold}`, fontSize: '13px', color: COLOR.text, whiteSpace: 'pre-wrap',
                  }}>
                    {dataRowEditNew.comentario_atencion}
                  </div>
                )}
              </CardBody>
            </Card>
          )}

          {/* Datos técnicos */}
          <Card>
            <SectionHead icon={<ToolsIcon fontSize="small" />} title="Datos técnicos" />
            <CardBody>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px' }}>
                <span style={{ color: COLOR.label, fontWeight: 600, textTransform: 'uppercase', fontSize: '10.5px', letterSpacing: '0.5px' }}>IP cliente</span>
                <code style={{ color: COLOR.text }}>{dataRowEditNew.ip_cliente || '—'}</code>
              </div>
              {dataRowEditNew.user_agent && (
                <div style={{ marginTop: 6, fontSize: '11px', color: COLOR.muted, fontFamily: 'monospace', wordBreak: 'break-all', lineHeight: 1.5 }}>
                  {dataRowEditNew.user_agent.substring(0, 120)}
                  {dataRowEditNew.user_agent.length > 120 ? '…' : ''}
                </div>
              )}
            </CardBody>
          </Card>
        </Grid>
      </Grid>

    </PageWrap>
  );
};

export default LibroReclamoEditPage;
