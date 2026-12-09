import React, { useState, useEffect } from "react";
import { useIntl, injectIntl } from "react-intl";
import { styled } from "@mui/material/styles";
import { Box, Paper, Typography, Button, Grid, IconButton, Tooltip } from "@mui/material";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import EditIcon        from "@mui/icons-material/Edit";
import PhoneIcon       from "@mui/icons-material/Phone";
import AddIcon         from "@mui/icons-material/Add";
import RemoveIcon      from "@mui/icons-material/Remove";

import { listar, crear, actualizar, eliminar, actualizarSeccion } from "../../../api/web_faq.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import FaqCmsPanel from "./FaqCmsPanel";
import useCmsPanelLayout from "app/hooks/useCmsPanelLayout";
import { useCmsPanelPush } from "app/contexts/CmsContentPushContext";

const PageBox = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  minHeight: "100vh",
  backgroundColor: "#f0f4f8",
}));

const HeaderBar = styled(Box)(({ theme }) => ({
  padding: theme.spacing(0.8, 1.5),
  marginBottom: theme.spacing(1.5),
  borderRadius: "10px",
  background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  boxShadow: "0 3px 12px rgba(124,58,237,0.25)",
}));

/* ── Lápiz de bloque ───────────────────────────────────────────── */
const Pencil = ({ onClick, tip = "Editar" }) => (
  <Tooltip title={tip} placement="top">
    <IconButton
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      size="small"
      sx={{
        position: "absolute", top: 6, right: 6, zIndex: 10,
        bgcolor: "#7c3aed", color: "#fff", width: 24, height: 24,
        boxShadow: "0 2px 6px rgba(124,58,237,0.35)",
        opacity: 0, transition: "opacity 0.15s",
        "&:hover": { bgcolor: "#6d28d9" },
      }}
      className="block-pencil"
    >
      <EditIcon sx={{ fontSize: 13 }} />
    </IconButton>
  </Tooltip>
);

/* ── Phone row ─────────────────────────────────────────────────── */
const PhoneRow = ({ label, number }) => (
  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
    <Box sx={{
      width: 46, height: 46, borderRadius: "50%", bgcolor: "#f97316",
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, boxShadow: "0 3px 12px rgba(249,115,22,0.35)",
    }}>
      <PhoneIcon sx={{ color: "#fff", fontSize: 20 }} />
    </Box>
    <Box>
      <Typography sx={{ fontSize: "0.68rem", color: "#6b7280", lineHeight: 1.2 }}>{label || "—"}</Typography>
      <Typography sx={{ fontSize: "0.92rem", fontWeight: 700, color: "#111827", lineHeight: 1.3 }}>{number || "—"}</Typography>
    </Box>
  </Box>
);

/* ── Bloque editable con pencil al hover ───────────────────────── */
const EditableBlock = ({ children, onEdit, tip, sx = {} }) => (
  <Box
    sx={{
      position: "relative",
      borderRadius: "10px",
      transition: "box-shadow 0.2s",
      "&:hover": { boxShadow: "0 0 0 2px rgba(124,58,237,0.25)" },
      "&:hover .block-pencil": { opacity: 1 },
      ...sx,
    }}
  >
    {children}
    <Pencil onClick={onEdit} tip={tip} />
  </Box>
);

/* ── Ítem acordeón ─────────────────────────────────────────────── */
const AccordionItem = ({ item, isOpen, onToggle, onEdit }) => (
  <Box
    sx={{
      position: "relative",
      borderRadius: "10px",
      border: "1.5px solid #e5e7eb",
      overflow: "hidden",
      transition: "border-color 0.2s, box-shadow 0.2s",
      "&:hover": { borderColor: "#7c3aed", boxShadow: "0 2px 12px rgba(124,58,237,0.10)" },
      "&:hover .block-pencil": { opacity: 1 },
    }}
  >
    <Box
      onClick={onToggle}
      sx={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        px: 2.2, py: 1.8, cursor: "pointer", bgcolor: "#fff", gap: 1.5,
      }}
    >
      <Typography sx={{ fontSize: "0.88rem", fontWeight: 600, color: "#111827", lineHeight: 1.4, flex: 1, pr: 5 }}>
        {item.pregunta || "—"}
      </Typography>
      <Box sx={{
        width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
        bgcolor: isOpen ? "#f97316" : "#fff",
        border: "2px solid #f97316",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background 0.2s",
      }}>
        {isOpen
          ? <RemoveIcon sx={{ color: "#fff",    fontSize: 15 }} />
          : <AddIcon    sx={{ color: "#f97316", fontSize: 15 }} />}
      </Box>
    </Box>

    {isOpen && (
      <Box sx={{ px: 2.2, pb: 1.8, pt: 0.5, bgcolor: "#fafafa", borderTop: "1px solid #f3f4f6" }}>
        <Typography sx={{ fontSize: "0.82rem", color: "#6b7280", lineHeight: 1.65 }}>
          {item.respuesta || "—"}
        </Typography>
      </Box>
    )}

    <Pencil onClick={onEdit} tip="Editar pregunta" />
  </Box>
);

/* ── Canvas preview ────────────────────────────────────────────── */
const SectionPreview = ({ seccion, items, onEditEncabezado, onEditItem }) => {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <Box sx={{ bgcolor: "#fff", p: { xs: 2.5, md: 4 } }}>
      <Grid container spacing={5} alignItems="flex-start">

        {/* Columna izquierda — un único bloque editable */}
        <Grid item xs={12} md={5}>
          <EditableBlock onEdit={onEditEncabezado} tip="Editar encabezado y teléfonos">
            <Box sx={{ p: 1 }}>
              {/* Badge */}
              <Box sx={{
                display: "inline-block",
                border: "1.5px solid #d1d5db", borderRadius: "50px",
                px: 2.5, py: 0.7, mb: 2,
                fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "#374151",
              }}>
                {seccion?.badge_seccion || "Preguntas Frecuentes"}
              </Box>

              {/* Title */}
              <Typography fontWeight={900} sx={{
                lineHeight: 1.15, mb: 3.5, color: "#111827",
                fontSize: { xs: "1.6rem", md: "2.1rem" },
              }}>
                {seccion?.seccion_titulo || "¿Tienes dudas? Te respondemos"}
              </Typography>

              {/* Phones */}
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.2 }}>
                <PhoneRow label={seccion?.telefono_principal_label}  number={seccion?.telefono_principal} />
                <PhoneRow label={seccion?.telefono_callcenter_label} number={seccion?.telefono_callcenter} />
              </Box>
            </Box>
          </EditableBlock>
        </Grid>

        {/* Columna derecha — cada ítem es un bloque independiente */}
        <Grid item xs={12} md={7}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            {items.length === 0 && (
              <Box sx={{ textAlign: "center", py: 4, color: "#94a3b8" }}>
                <Typography variant="body2">Sin preguntas aún.</Typography>
              </Box>
            )}
            {items.map((item, i) => (
              <AccordionItem
                key={item._key ?? item.id_pregunta}
                item={item}
                isOpen={activeIdx === i}
                onToggle={() => setActiveIdx(activeIdx === i ? -1 : i)}
                onEdit={() => onEditItem(item)}
              />
            ))}
          </Box>
        </Grid>

      </Grid>
    </Box>
  );
};

/* ── Page ──────────────────────────────────────────────────────── */
const FaqIndexPage = (props) => {
  const { setLoading }               = props;
  const intl                         = useIntl();
  const { panelLeft } = useCmsPanelLayout();

  const [seccion,      setSeccion]      = useState({});
  const [items,        setItems]        = useState([]);
  const [panelOpen,    setPanelOpen]    = useState(false);
  useCmsPanelPush(panelOpen);
  const [panelSection, setPanelSection] = useState("encabezado");

  // Estado de edición por sección
  const [panelSeccion,  setPanelSeccion]  = useState({});   // cuando section="encabezado"
  const [panelItem,     setPanelItem]     = useState(null); // cuando section="item"

  const openEncabezado = () => {
    setPanelSeccion({ ...seccion });
    setPanelSection("encabezado");
    setPanelOpen(true);
  };

  const openItem = (item) => {
    setPanelItem({ ...item });
    setPanelSection("item");
    setPanelOpen(true);
  };

  const closePanel = () => {
    setPanelOpen(false);
    setPanelItem(null);
  };

  /* ── Carga ── */
  const cargar = async () => {
    setLoading(true);
    try {
      const data = await listar();
      setItems(data || []);
      if (data && data.length > 0) {
        const f = data[0];
        setSeccion({
          badge_seccion:             f.badge_seccion             || "",
          seccion_titulo:            f.seccion_titulo            || "",
          telefono_principal_label:  f.telefono_principal_label  || "",
          telefono_principal:        f.telefono_principal        || "",
          telefono_callcenter_label: f.telefono_callcenter_label || "",
          telefono_callcenter:       f.telefono_callcenter       || "",
        });
      }
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setLoading(false);
    }
  };

  /* ── Guardado independiente por sección ── */
  const handleSave = async () => {
    setLoading(true);
    try {
      if (panelSection === "encabezado") {
        await actualizarSeccion({
          badge_seccion:             panelSeccion.badge_seccion             || "",
          seccion_titulo:            panelSeccion.seccion_titulo            || "",
          telefono_principal_label:  panelSeccion.telefono_principal_label  || "",
          telefono_principal:        panelSeccion.telefono_principal        || "",
          telefono_callcenter_label: panelSeccion.telefono_callcenter_label || "",
          telefono_callcenter:       panelSeccion.telefono_callcenter       || "",
        });
      } else if (panelSection === "item" && panelItem) {
        await actualizar({
          id_pregunta:               panelItem.id_pregunta,
          pregunta:                  panelItem.pregunta  || "",
          respuesta:                 panelItem.respuesta || "",
          badge_seccion:             seccion.badge_seccion             || "",
          seccion_titulo:            seccion.seccion_titulo            || "",
          telefono_principal_label:  seccion.telefono_principal_label  || "",
          telefono_principal:        seccion.telefono_principal        || "",
          telefono_callcenter_label: seccion.telefono_callcenter_label || "",
          telefono_callcenter:       seccion.telefono_callcenter       || "",
        });
      }

      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.MENSAJE.ACTUALIZADO" }));
      await cargar();
      closePanel();
    } catch (err) {
      handleErrorMessages(intl.formatMessage({ id: "COMMON.ACTION.TITULO.ALERTA" }), err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  /* ── Datos del canvas: usa panel si está abierto ── */
  const seccionCanvas = (panelOpen && panelSection === "encabezado") ? panelSeccion : seccion;
  const itemsCanvas   = (panelOpen && panelSection === "item" && panelItem)
    ? items.map((it) => it.id_pregunta === panelItem.id_pregunta ? panelItem : it)
    : items;

  return (
    <>
      <FaqCmsPanel
        open={panelOpen}
        panelLeft={panelLeft}
        section={panelSection}
        seccion={panelSeccion}
        activeItem={panelItem}
        onChangeSeccion={(field, val) => setPanelSeccion((prev) => ({ ...prev, [field]: val }))}
        onChangeItem={(field, val)    => setPanelItem((prev)    => ({ ...prev, [field]: val }))}
        onSave={handleSave}
        onClose={closePanel}
      />

      <PageBox>

        {/* Header compacto */}
        <HeaderBar>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <HelpOutlineIcon sx={{ fontSize: 16, opacity: 0.85 }} />
            <Typography sx={{ fontSize: "0.82rem", fontWeight: 700, letterSpacing: "0.01em" }}>
              Preguntas Frecuentes (FAQ)
            </Typography>
            <Typography sx={{ fontSize: "0.72rem", opacity: 0.65, ml: 0.5 }}>
              · Sección del landing page
            </Typography>
          </Box>
          <Tooltip title="Editar encabezado" placement="left">
            <IconButton size="small" onClick={openEncabezado}
              sx={{ color: "#fff", width: 28, height: 28, bgcolor: "rgba(255,255,255,0.15)", "&:hover": { bgcolor: "rgba(255,255,255,0.28)" } }}>
              <EditIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </HeaderBar>

        {/* Canvas */}
        <Paper elevation={0} sx={{ borderRadius: "14px", overflow: "hidden", border: "1px solid #e2e8f0", width: "100%" }}>
          <SectionPreview
            seccion={seccionCanvas}
            items={itemsCanvas}
            onEditEncabezado={openEncabezado}
            onEditItem={openItem}
          />
        </Paper>

      </PageBox>
    </>
  );
};

export default injectIntl(WithLoandingPanel(FaqIndexPage));
