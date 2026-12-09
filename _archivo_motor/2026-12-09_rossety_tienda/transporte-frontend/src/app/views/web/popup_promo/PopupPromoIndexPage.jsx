import React, { useEffect, useRef, useState, useCallback } from "react";
import { injectIntl } from "react-intl";
import { WithLoandingPanel } from "../../../utils/withLoandingPanel";
import { obtener, actualizar, toggle, historial as fetchHistorial, historial_nueva, historial_restaurar, historial_eliminar } from "../../../api/web_popup_promo.api";
import { handleErrorMessages, handleSuccessMessages } from "../../../components/notify-messages";
import {
  Box, Paper, Typography, Switch, FormControlLabel, TextField,
  Button, Grid, Divider, Chip, CircularProgress, Tooltip, Stack,
  Slider as MuiSlider, ToggleButton, ToggleButtonGroup,
  Dialog, DialogTitle, DialogContent, DialogActions, IconButton,
  Table, TableBody, TableCell, TableHead, TableRow, Avatar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CampaignIcon from "@mui/icons-material/Campaign";
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew";
import SaveIcon from "@mui/icons-material/Save";
import ImageIcon from "@mui/icons-material/Image";
import VisibilityIcon from "@mui/icons-material/Visibility";
import TimerIcon from "@mui/icons-material/Timer";
import CookieIcon from "@mui/icons-material/Cookie";
import AllInclusiveIcon from "@mui/icons-material/AllInclusive";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import DownloadIcon from "@mui/icons-material/Download";
import AspectRatioIcon from "@mui/icons-material/AspectRatio";
import HistoryIcon from "@mui/icons-material/History";
import RestoreIcon from "@mui/icons-material/Restore";
import AddBoxIcon from "@mui/icons-material/AddBox";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CloseIcon from "@mui/icons-material/Close";
import { Modal } from "antd";

// ── Estilos ───────────────────────────────────────────────────────────────────
const PageContainer = styled(Box)({ padding: 20, backgroundColor: "#f0f4f8", minHeight: "100vh" });

const HeaderCard = styled(Paper)({
  padding: "16px 20px", marginBottom: 20, borderRadius: 14,
  background: "linear-gradient(135deg,#121a36 0%,#1f2a52 100%)",
  borderBottom: "3px solid #e7b669",
  color: "#fff", display: "flex", alignItems: "center",
  justifyContent: "space-between", flexWrap: "wrap", gap: 12,
  boxShadow: "0 6px 25px rgba(18,26,54,.35)",
});

const SectionCard = styled(Paper)({
  borderRadius: 14, padding: "20px 22px", marginBottom: 18,
  boxShadow: "0 2px 12px rgba(0,0,0,.07)",
});

const CanvasWrapper = styled(Box)({
  borderRadius: 12, overflow: "hidden",
  boxShadow: "0 8px 32px rgba(0,0,0,.18)",
  background: "#f0f0f0",
  position: "relative",
});

const ACCENT = "#121a36";      // azul marino Valento
const GOLD   = "#e7b669";      // dorado Valento
const COLORES_MARCA = [
  { label: "Azul Valento", value: "#121a36" },
  { label: "Dorado", value: "#b8893f" },
  { label: "Azul medio", value: "#1f2a52" },
];
const POPUP_IMG_PROTOTIPO = `${import.meta.env.BASE_URL}assets/images/prototipos/modelo.jpg`;
const POPUP_IMG_MEDIDAS = {
  width: 644,
  height: 802,
  ratio: "322:401",
};

// ── Canvas preview del popup ──────────────────────────────────────────────────
function PopupCanvas({ data, imageUrl }) {
  const canvasRef = useRef(null);
  const modo = data.modo === "imagen" || data.modo === "oferta_tienda" ? data.modo : "formulario";

  const paintAll = useCallback((loadedImg) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx    = canvas.getContext("2d");
    const W      = canvas.width;
    const H      = canvas.height;
    const accent = data.color_acento || ACCENT;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, W, H);

    // ── Modo solo imagen ───────────────────────────────────
    if (modo === "imagen") {
      const mW = 260, mH = 360;
      const mX = (W - mW) / 2, mY = (H - mH) / 2;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.35)";
      ctx.shadowBlur  = 24;
      ctx.fillStyle   = "#121a36";
      roundRect(ctx, mX, mY, mW, mH, 12);
      ctx.fill();
      ctx.restore();
      ctx.save();
      roundRect(ctx, mX, mY, mW, mH, 12);
      ctx.clip();
      if (loadedImg) {
        const iAR = loadedImg.naturalWidth / loadedImg.naturalHeight;
        const pAR = mW / mH;
        let sx = 0, sy = 0, sw = loadedImg.naturalWidth, sh = loadedImg.naturalHeight;
        if (iAR > pAR) { sw = sh * pAR; sx = (loadedImg.naturalWidth - sw) / 2; }
        else { sh = sw / pAR; sy = (loadedImg.naturalHeight - sh) / 2; }
        ctx.drawImage(loadedImg, sx, sy, sw, sh, mX, mY, mW, mH);
      } else {
        ctx.fillStyle = "#121a36";
        ctx.fillRect(mX, mY, mW, mH);
        ctx.fillStyle = "rgba(255,255,255,0.2)";
        ctx.font = "48px Arial";
        ctx.textAlign = "center";
        ctx.fillText("🖼", mX + mW / 2, mY + mH / 2 + 16);
      }
      ctx.restore();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(mX + mW - 18, mY + 18, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#666";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("✕", mX + mW - 18, mY + 22);
      return;
    }

    // ── Modo oferta tienda (texto izq + imagen der) ────────
    if (modo === "oferta_tienda") {
      const mX = 40, mY = 20, mW = W - 80, mH = H - 40;
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.35)";
      ctx.shadowBlur  = 24;
      ctx.fillStyle   = "#fff";
      roundRect(ctx, mX, mY, mW, mH, 12);
      ctx.fill();
      ctx.restore();

      const leftW = mW * 0.54;
      const imgX  = mX + leftW;
      const imgW  = mW - leftW;
      const r     = 12;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(imgX, mY);
      ctx.lineTo(imgX + imgW - r, mY);
      ctx.quadraticCurveTo(imgX + imgW, mY, imgX + imgW, mY + r);
      ctx.lineTo(imgX + imgW, mY + mH - r);
      ctx.quadraticCurveTo(imgX + imgW, mY + mH, imgX + imgW - r, mY + mH);
      ctx.lineTo(imgX, mY + mH);
      ctx.closePath();
      ctx.clip();

      if (loadedImg) {
        const iAR  = loadedImg.naturalWidth / loadedImg.naturalHeight;
        const pAR  = imgW / mH;
        let sx = 0, sy = 0, sw = loadedImg.naturalWidth, sh = loadedImg.naturalHeight;
        if (iAR > pAR) { sw = sh * pAR; sx = (loadedImg.naturalWidth - sw) / 2; }
        else            { sh = sw / pAR; sy = (loadedImg.naturalHeight - sh) / 2; }
        ctx.drawImage(loadedImg, sx, sy, sw, sh, imgX, mY, imgW, mH);
      } else {
        ctx.fillStyle = "#121a36";
        ctx.fillRect(imgX, mY, imgW, mH);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.font = "52px Arial";
        ctx.textAlign = "center";
        ctx.fillText("👕", imgX + imgW / 2, mY + mH / 2 + 18);
      }
      ctx.restore();

      const cx = mX + leftW / 2;
      let cy = mY + 56;

      ctx.fillStyle = "#eee";
      ctx.beginPath();
      ctx.arc(mX + mW - 20, mY + 20, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#666";
      ctx.font = "bold 12px Arial";
      ctx.textAlign = "center";
      ctx.fillText("✕", mX + mW - 20, mY + 24);

      ctx.fillStyle = "#888";
      ctx.font = "600 12px Arial";
      ctx.fillText(data.titulo || "OFERTA", cx, cy);
      cy += 48;
      ctx.fillStyle = accent;
      ctx.font = "bold 48px Arial";
      ctx.fillText(data.descuento_texto || "10% OFF", cx, cy);
      cy += 28;
      ctx.fillStyle = "#555";
      ctx.font = "14px Arial";
      const subH = wrapCenterText(ctx, data.subtitulo || "Productos fuera de otras ofertas", cx, cy, leftW - 56, 18, 8);
      cy += Math.max(28, subH + 16);
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 24, cy, 48, 2);
      cy += 28;
      const iW = leftW - 56;
      const iX = mX + 28;
      // Si el texto empuja el botón, mantenerlo visible dentro del modal
      if (cy + 44 > mY + mH - 16) cy = mY + mH - 56;
      ctx.fillStyle = accent;
      roundRect(ctx, iX, cy, iW, 40, 6);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 13px Arial";
      ctx.fillText(data.btn_texto || "Ver en tienda", iX + iW / 2, cy + 26);
      return;
    }

    // ── Modo formulario (actual) ───────────────────────────
    const mX = 40, mY = 20, mW = W - 80, mH = H - 40;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur  = 24;
    ctx.fillStyle   = "#fff";
    roundRect(ctx, mX, mY, mW, mH, 12);
    ctx.fill();
    ctx.restore();

    const leftW = mW * 0.54;
    const imgX  = mX + leftW;
    const imgW  = mW - leftW;
    const r     = 12;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(imgX, mY);
    ctx.lineTo(imgX + imgW - r, mY);
    ctx.quadraticCurveTo(imgX + imgW, mY, imgX + imgW, mY + r);
    ctx.lineTo(imgX + imgW, mY + mH - r);
    ctx.quadraticCurveTo(imgX + imgW, mY + mH, imgX + imgW - r, mY + mH);
    ctx.lineTo(imgX, mY + mH);
    ctx.closePath();
    ctx.clip();

    if (loadedImg) {
      const iAR  = loadedImg.naturalWidth / loadedImg.naturalHeight;
      const pAR  = imgW / mH;
      let sx = 0, sy = 0, sw = loadedImg.naturalWidth, sh = loadedImg.naturalHeight;
      if (iAR > pAR) { sw = sh * pAR; sx = (loadedImg.naturalWidth - sw) / 2; }
      else            { sh = sw / pAR; sy = (loadedImg.naturalHeight - sh) / 2; }
      ctx.drawImage(loadedImg, sx, sy, sw, sh, imgX, mY, imgW, mH);
    } else {
      ctx.fillStyle = "#121a36";
      ctx.fillRect(imgX, mY, imgW, mH);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.font = "52px Arial";
      ctx.textAlign = "center";
      ctx.fillText("👕", imgX + imgW / 2, mY + mH / 2 + 18);
    }
    ctx.restore();

    const cx = mX + leftW / 2;
    let cy   = mY + 44;

    ctx.fillStyle = "#eee";
    ctx.beginPath();
    ctx.arc(mX + mW - 20, mY + 20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#666";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("✕", mX + mW - 20, mY + 24);

    ctx.fillStyle = "#888";
    ctx.font = "600 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(data.titulo || "OBTÉN", cx, cy);
    cy += 40;

    ctx.fillStyle = accent;
    ctx.font = "bold 50px Arial";
    ctx.fillText(data.descuento_texto || "10% OFF", cx, cy);
    cy += 14;

    ctx.fillStyle = "#333";
    ctx.font = "700 12px Arial";
    ctx.fillText(data.subtitulo || "EN TU PRIMERA COMPRA", cx, cy);
    cy += 22;

    ctx.fillStyle = accent;
    ctx.fillRect(cx - 24, cy, 48, 2);
    cy += 18;

    const iW = leftW - 56;
    const iX = mX + 28;

    const opciones = Array.isArray(data.opciones) ? data.opciones : [];
    if (data.mostrar_opciones && opciones.length > 0) {
      ctx.fillStyle = "#555";
      ctx.font = "600 11px Arial";
      ctx.textAlign = "left";
      ctx.fillText(data.opciones_label || "¿Qué te interesa?", iX, cy);
      cy += 18;
      opciones.forEach((op, i) => {
        ctx.strokeStyle = i === 0 ? accent : "#ccc";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(iX + 7, cy - 4, 6, 0, Math.PI * 2);
        ctx.stroke();
        if (i === 0) {
          ctx.fillStyle = accent;
          ctx.beginPath();
          ctx.arc(iX + 7, cy - 4, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#333";
        ctx.font = "13px Arial";
        ctx.textAlign = "left";
        ctx.fillText(op, iX + 20, cy);
        cy += 22;
      });
      cy += 6;
    }

    if (data.mostrar_email !== false) {
      drawInput(ctx, iX, cy, iW, 34, data.placeholder_email || "Email", accent);
      cy += 46;
    }
    if (data.mostrar_telefono !== false) {
      drawInput(ctx, iX, cy, iW, 34, data.placeholder_telefono || "Teléfono", accent);
      cy += 46;
    }

    const hasWa = !!(data.whatsapp_numero);
    ctx.fillStyle = hasWa ? "#25d366" : accent;
    roundRect(ctx, iX, cy, iW, 38, 6);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "center";
    const btnLabel = (hasWa ? "📲 " : "") + (data.btn_texto || "¡Lo quiero!");
    ctx.fillText(btnLabel, iX + iW / 2, cy + 24);
    cy += 52;

    ctx.fillStyle = "#aaa";
    ctx.font = "11px Arial";
    ctx.fillText("Consultar Políticas de Privacidad", cx, cy);

  }, [data, modo]);

  useEffect(() => {
    if (!imageUrl) {
      paintAll(null);
      return;
    }
    const img = new window.Image();
    img.onload  = () => paintAll(img);
    img.onerror = () => paintAll(null);
    img.src = imageUrl;
  }, [imageUrl, paintAll, modo]);

  return (
    <CanvasWrapper>
      <canvas
        ref={canvasRef}
        width={680}
        height={420}
        style={{ display: "block", width: "100%", height: "auto" }}
      />
    </CanvasWrapper>
  );
}

function wrapCenterText(ctx, text, cx, cy, maxW, lineH, maxLines = 10) {
  const raw = String(text || "").replace(/\s+/g, " ").trim();
  if (!raw) return 0;
  const words = raw.split(" ");
  const lines = [];
  let line = "";
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);

  let draw = lines;
  if (draw.length > maxLines) {
    draw = lines.slice(0, maxLines);
    const last = draw[maxLines - 1];
    draw[maxLines - 1] = (last.length > 3 ? last.slice(0, -3) : last) + "…";
  }

  draw.forEach((l, i) => {
    ctx.fillText(l, cx, cy + i * lineH);
  });
  return draw.length * lineH;
}

function drawInput(ctx, x, y, w, h, placeholder, accent) {
  ctx.strokeStyle = "#d0d0d0";
  ctx.lineWidth   = 1.2;
  ctx.fillStyle   = "#fff";
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#aaa";
  ctx.font      = "12px Arial";
  ctx.textAlign = "left";
  ctx.fillText(placeholder, x + 10, y + h / 2 + 4);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ── Página principal ──────────────────────────────────────────────────────────
const DEFAULTS = {
  titulo: "OBTÉN", descuento_texto: "10% OFF", subtitulo: "EN TU PRIMERA COMPRA",
  btn_texto: "¡Lo quiero!", placeholder_email: "Email",
  placeholder_telefono: "Número de teléfono", mostrar_email: true,
  mostrar_telefono: true, activo: "N", delay_segundos: 3,
  cookie_dias: 7, cookie_unidad: "dias", color_acento: "#121a36", url_imagen: null,
  mostrar_opciones: false, opciones_label: "¿Qué te interesa?",
  opciones: ["Ropa laboral", "Uniformes", "Textil promocional", "Vestuario deportivo"],
  whatsapp_numero: "", whatsapp_mensaje: "Hola Valento, quiero aprovechar la promoción 👕",
  fecha_inicio: "", fecha_fin: "", descuento_porcentaje: "",
  modo: "formulario",
};

const MODOS_POPUP = [
  {
    value: "formulario",
    label: "Formulario completo",
    desc: "Opciones, email/teléfono y WhatsApp",
  },
  {
    value: "imagen",
    label: "Solo imagen",
    desc: "Modal con la imagen a pantalla completa",
  },
  {
    value: "oferta_tienda",
    label: "Oferta → Tienda",
    desc: "Texto + imagen a la derecha + botón a productos sin oferta",
  },
];

// Configuración de rangos por unidad
const UNIDAD_CONFIG = {
  minutos: { label: "minutos",  min: 1,  max: 120, step: 1,
    marks: [{value:1,label:"1m"},{value:30,label:"30m"},{value:60,label:"1h"},{value:120,label:"2h"}] },
  horas:   { label: "horas",    min: 1,  max: 72,  step: 1,
    marks: [{value:1,label:"1h"},{value:12,label:"12h"},{value:24,label:"1d"},{value:72,label:"3d"}] },
  dias:    { label: "días",     min: 1,  max: 30,  step: 1,
    marks: [{value:1,label:"1d"},{value:7,label:"7d"},{value:15,label:"15d"},{value:30,label:"30d"}] },
  siempre: { label: "siempre",  min: 0,  max: 1,   step: 1, marks: [] },
};

const PopupPromoIndexPage = ({ setLoading }) => {
  const [data,      setData]      = useState(DEFAULTS);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [toggling,  setToggling]  = useState(false);
  const [historial, setHistorial] = useState([]);
  const [histLoading, setHistLoading] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [busyHist, setBusyHist] = useState(false);
  const fileRef = useRef(null);

  const loadHistorial = async () => {
    setHistLoading(true);
    try {
      const rows = await fetchHistorial();
      setHistorial(Array.isArray(rows) ? rows : []);
    } catch {
      setHistorial([]);
    } finally {
      setHistLoading(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const res = await obtener();
      if (res) {
        setData({
          ...DEFAULTS,
          ...res,
          modo: res.modo || DEFAULTS.modo,
          mostrar_opciones: res.mostrar_opciones === true || res.mostrar_opciones === 1,
          mostrar_email:    res.mostrar_email    === true || res.mostrar_email    === 1,
          mostrar_telefono: res.mostrar_telefono === true || res.mostrar_telefono === 1,
          opciones: Array.isArray(res.opciones) && res.opciones.length > 0
            ? res.opciones
            : DEFAULTS.opciones,
        });
      }
      await loadHistorial();
    } catch (e) {
      handleErrorMessages("Error", e);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (field, value) =>
    setData(prev => ({ ...prev, [field]: value }));

  const handleImagePick = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if ((data.modo || "formulario") === "oferta_tienda") {
        if (!data.fecha_inicio || !data.fecha_fin) {
          handleErrorMessages(
            "Fechas requeridas",
            "Define fecha inicio y fecha fin. Sin ellas el anuncio no se muestra en la web."
          );
          setSaving(false);
          return;
        }
      }
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (k === "url_imagen") return;
        if (k === "opciones") {
          fd.append(k, JSON.stringify(Array.isArray(v) ? v : []));
        } else if (typeof v === "boolean") {
          fd.append(k, v ? "1" : "0");
        } else {
          fd.append(k, v ?? "");
        }
      });
      // Asegurar modo aunque falte en el estado
      fd.set("modo", data.modo || "formulario");
      if (imageFile) fd.append("image", imageFile);
      const res = await actualizar(fd);
      if (res) {
        const merged = {
          ...DEFAULTS,
          ...res,
          modo: res.modo || data.modo || DEFAULTS.modo,
          mostrar_opciones: res.mostrar_opciones === true || res.mostrar_opciones === 1,
          mostrar_email:    res.mostrar_email    === true || res.mostrar_email    === 1,
          mostrar_telefono: res.mostrar_telefono === true || res.mostrar_telefono === 1,
          opciones: Array.isArray(res.opciones) && res.opciones.length > 0
            ? res.opciones
            : (Array.isArray(data.opciones) && data.opciones.length > 0 ? data.opciones : DEFAULTS.opciones),
        };
        setData(merged);
      }
      setImageFile(null);
      setPreviewUrl(null);
      handleSuccessMessages("Guardado", "Popup actualizado correctamente");
      await loadHistorial();
    } catch (e) {
      handleErrorMessages("Error", e);
    } finally { setSaving(false); }
  };

  const handleNuevaPromo = () => {
    Modal.confirm({
      title: "Nueva promoción",
      content: (
        <div style={{ fontSize: 13, lineHeight: 1.5, color: "#475569" }}>
          Se archivará la promoción actual en el historial y se limpiarán fechas e imagen para configurar una nueva.
          <br /><br />
          ¿Deseas continuar?
        </div>
      ),
      okText: "Continuar",
      cancelText: "Cancelar",
      centered: true,
      okButtonProps: { style: { background: ACCENT, borderColor: ACCENT } },
      onOk: async () => {
        setBusyHist(true);
        try {
          await historial_nueva();
          handleSuccessMessages("Listo", "Promoción archivada. Configure la nueva promoción.");
          setImageFile(null);
          if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
          await load();
        } catch (e) {
          handleErrorMessages("Error", e);
          throw e;
        } finally {
          setBusyHist(false);
        }
      },
    });
  };

  const handleRestaurar = async (guardarActual) => {
    if (!restoreTarget?.id_historial) return;
    setBusyHist(true);
    try {
      await historial_restaurar({ id_historial: restoreTarget.id_historial, guardar_actual: !!guardarActual });
      handleSuccessMessages(
        "Restaurado",
        guardarActual
          ? "Actual guardada en historial y promoción restaurada"
          : "Promoción restaurada desde el historial"
      );
      setRestoreTarget(null);
      setImageFile(null);
      if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
      await load();
    } catch (e) {
      handleErrorMessages("Error al restaurar", e);
    } finally {
      setBusyHist(false);
    }
  };

  const handleEliminarHist = async () => {
    if (!deleteTarget?.id_historial) return;
    setBusyHist(true);
    try {
      await historial_eliminar({ id_historial: deleteTarget.id_historial });
      handleSuccessMessages("Eliminado", "Entrada eliminada del historial");
      setDeleteTarget(null);
      await loadHistorial();
    } catch (e) {
      handleErrorMessages("Error al eliminar", e);
    } finally {
      setBusyHist(false);
    }
  };

  const fmtFecha = (v) => {
    if (!v) return "—";
    const s = String(v);
    if (s.length >= 16) return s.slice(0, 16).replace("T", " ");
    return s;
  };

  // ── Handlers opciones ─────────────────────────────────────────────────────
  const addOpcion    = () => handleChange("opciones", [...(data.opciones || []), "Nueva opción"]);
  const removeOpcion = (i) => handleChange("opciones", (data.opciones || []).filter((_, idx) => idx !== i));
  const editOpcion   = (i, val) => {
    const arr = [...(data.opciones || [])];
    arr[i] = val;
    handleChange("opciones", arr);
  };

  const handleToggle = async () => {
    setToggling(true);
    try {
      const res = await toggle();
      if (res) setData(prev => ({ ...prev, activo: res.activo }));
      handleSuccessMessages(
        "Estado actualizado",
        res?.activo === "S" ? "Popup activado — visible en la web" : "Popup desactivado"
      );
    } catch (e) {
      handleErrorMessages("Error", e);
    } finally { setToggling(false); }
  };

  const isActive = data.activo === "S";
  const displayImg = previewUrl || data.url_imagen;

  return (
    <PageContainer>

      {/* Header */}
      <HeaderCard elevation={0}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Box sx={{
            width: 46, height: 46, borderRadius: "12px",
            backgroundColor: "rgba(255,255,255,.15)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <CampaignIcon sx={{ fontSize: 24, color: GOLD }} />
          </Box>
          <Box>
            <Typography variant="h6" fontWeight={700}>Popup Promocional</Typography>
            <Typography variant="caption" sx={{ opacity: .85 }}>
              Modal de oferta al ingresar a la página — administrable y con preview en tiempo real
            </Typography>
          </Box>
        </Box>
        <Chip
          icon={<PowerSettingsNewIcon />}
          label={isActive ? "ACTIVO" : "INACTIVO"}
          sx={{
            fontWeight: 700, fontSize: 12, height: 30,
            backgroundColor: isActive ? "rgba(34,197,94,.2)" : "rgba(239,68,68,.18)",
            color: isActive ? "#4ade80" : "#f87171",
            border: `1px solid ${isActive ? "rgba(34,197,94,.4)" : "rgba(239,68,68,.35)"}`,
            "& .MuiChip-icon": { color: isActive ? "#4ade80" : "#f87171", fontSize: 18 },
          }}
        />
      </HeaderCard>

      <Grid container spacing={2.5}>

        {/* Columna izquierda — controles */}
        <Grid item xs={12} lg={5}>

          {/* Toggle on/off */}
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              Estado del Popup
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: "12px 16px", borderRadius: 2, background: isActive ? "rgba(34,197,94,.07)" : "rgba(239,68,68,.06)", border: `1px solid ${isActive ? "rgba(34,197,94,.25)" : "rgba(239,68,68,.2)"}` }}>
              <Box>
                <Typography fontWeight={700} fontSize={14} color={isActive ? "#15803d" : "#b91c1c"}>
                  {isActive ? "Visible en la web" : "Oculto para los visitantes"}
                </Typography>
                <Typography fontSize={12} color="#64748b" sx={{ mt: .3 }}>
                  {isActive ? "El popup aparecerá a los nuevos visitantes" : "Actívalo cuando quieras lanzar la promoción"}
                </Typography>
              </Box>
              <Tooltip title={isActive ? "Desactivar popup" : "Activar popup"}>
                <Switch
                  checked={isActive}
                  onChange={handleToggle}
                  disabled={toggling}
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#16a34a" },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#16a34a" },
                  }}
                />
              </Tooltip>
            </Box>
          </SectionCard>

          {/* Tipo / modo del popup */}
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              Tipo de publicidad
            </Typography>
            <Stack spacing={1}>
              {MODOS_POPUP.map((m) => {
                const selected = (data.modo || "formulario") === m.value;
                return (
                  <Box
                    key={m.value}
                    onClick={() => handleChange("modo", m.value)}
                    sx={{
                      p: "12px 14px",
                      borderRadius: 2,
                      cursor: "pointer",
                      border: `1.5px solid ${selected ? ACCENT : "#e2e8f0"}`,
                      background: selected ? "rgba(18,26,54,.06)" : "#fff",
                      transition: "border-color .15s, background .15s",
                      "&:hover": { borderColor: ACCENT },
                    }}
                  >
                    <Typography fontWeight={700} fontSize={13} color={selected ? ACCENT : "#1e293b"}>
                      {m.label}
                    </Typography>
                    <Typography fontSize={11} color="#64748b" sx={{ mt: 0.3 }}>
                      {m.desc}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
            {(data.modo || "formulario") === "oferta_tienda" && (
              <Box sx={{ mt: 1.5, p: "10px 14px", borderRadius: 2, background: "rgba(37,99,235,.07)", border: "1px solid rgba(37,99,235,.2)" }}>
                <Typography fontSize={12} color={ACCENT} fontWeight={600}>
                  Al hacer clic en el botón se aplica el % a productos libres (sin descuento) vía cookie/sesión
                  hasta la fecha fin. Si el cliente cierra (X), no se aplica el descuento y el anuncio vuelve
                  según la frecuencia configurada abajo. Tras aplicar, el anuncio no vuelve a salir hasta que termine la vigencia.
                </Typography>
              </Box>
            )}
            {(data.modo || "formulario") === "imagen" && (
              <Box sx={{ mt: 1.5, p: "10px 14px", borderRadius: 2, background: "rgba(18,26,54,.06)", border: "1px solid rgba(18,26,54,.2)" }}>
                <Typography fontSize={12} color="#0b1126" fontWeight={600}>
                  Sube la imagen abajo: el modal mostrará solo esa imagen a tamaño completo.
                </Typography>
              </Box>
            )}
          </SectionCard>

          {/* Textos */}
          {(data.modo || "formulario") !== "imagen" && (
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              {(data.modo || "formulario") === "oferta_tienda" ? "Texto de la oferta" : "Textos del Popup"}
            </Typography>
            <Stack spacing={2}>
              <TextField label="Título pequeño" value={data.titulo} onChange={e => handleChange("titulo", e.target.value)} size="small" fullWidth />
              <TextField
                label={(data.modo || "formulario") === "oferta_tienda" ? "Porcentaje / descuento" : "Texto del descuento"}
                value={data.descuento_texto}
                onChange={e => handleChange("descuento_texto", e.target.value)}
                size="small" fullWidth
                helperText="Ej: 15% OFF — se usa para mostrar y aplicar el %"
              />
              {(data.modo || "formulario") === "oferta_tienda" && (
                <TextField
                  label="% numérico (opcional)"
                  type="number"
                  value={data.descuento_porcentaje ?? ""}
                  onChange={e => handleChange("descuento_porcentaje", e.target.value)}
                  size="small" fullWidth
                  inputProps={{ min: 0, max: 100, step: 0.01 }}
                  helperText="Si lo dejas vacío se toma del texto (ej. 15% OFF → 15)"
                />
              )}
              <TextField
                label={(data.modo || "formulario") === "oferta_tienda" ? "Descripción" : "Subtítulo"}
                value={data.subtitulo}
                onChange={e => handleChange("subtitulo", e.target.value)}
                size="small" fullWidth
                multiline
                minRows={(data.modo || "formulario") === "oferta_tienda" ? 3 : 2}
                maxRows={8}
                helperText={`${(data.subtitulo || "").length} caracteres — sin límite práctico`}
              />
              <TextField
                label={(data.modo || "formulario") === "oferta_tienda" ? "Texto del botón (aplicar oferta)" : "Texto del botón CTA"}
                value={data.btn_texto}
                onChange={e => handleChange("btn_texto", e.target.value)}
                size="small" fullWidth
                helperText={(data.modo || "formulario") === "oferta_tienda" ? "Ej: Comprar, Aplicar oferta" : undefined}
              />
              {(data.modo || "formulario") === "oferta_tienda" && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Fecha inicio"
                    type="datetime-local"
                    value={data.fecha_inicio || ""}
                    onChange={e => handleChange("fecha_inicio", e.target.value)}
                    size="small" fullWidth
                    InputLabelProps={{ shrink: true }}
                    helperText="Obligatoria. Sin fechas el anuncio no se muestra en la web"
                  />
                  <TextField
                    label="Fecha fin"
                    type="datetime-local"
                    value={data.fecha_fin || ""}
                    onChange={e => handleChange("fecha_fin", e.target.value)}
                    size="small" fullWidth
                    InputLabelProps={{ shrink: true }}
                    helperText="Obligatoria. Al caducar ya no se muestra ni aplica el descuento"
                  />
                </Stack>
              )}
            </Stack>
          </SectionCard>
          )}

          {/* WhatsApp — solo formulario */}
          {(data.modo || "formulario") === "formulario" && (
          <SectionCard elevation={0}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <WhatsAppIcon sx={{ color: "#25d366", fontSize: 20 }} />
              <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
                Botón WhatsApp
              </Typography>
            </Box>
            <Stack spacing={2}>
              <TextField
                label="Número de WhatsApp"
                value={data.whatsapp_numero}
                onChange={e => handleChange("whatsapp_numero", e.target.value)}
                size="small" fullWidth
                placeholder="51987654321"
                helperText="Código de país + número, sin espacios ni signos. Ej: 51987654321"
                InputProps={{
                  startAdornment: <Typography sx={{ mr: 1, color: "#aaa", fontSize: 14 }}>+</Typography>
                }}
              />
              <TextField
                label="Mensaje predefinido"
                value={data.whatsapp_mensaje}
                onChange={e => handleChange("whatsapp_mensaje", e.target.value)}
                size="small" fullWidth multiline rows={2}
                placeholder="Hola, quiero aprovechar la promoción 🛍️"
                helperText="Texto que aparecerá pre-escrito en WhatsApp al hacer clic"
              />
              {data.whatsapp_numero && (
                <Box sx={{ p: "10px 14px", borderRadius: 2, background: "rgba(37,211,102,.08)", border: "1px solid rgba(37,211,102,.25)", display: "flex", alignItems: "center", gap: 1 }}>
                  <WhatsAppIcon sx={{ color: "#25d366", fontSize: 18 }} />
                  <Typography fontSize={12} color="#15803d">
                    El botón "¡Lo quiero!" abrirá WhatsApp al número <b>+{data.whatsapp_numero}</b>
                  </Typography>
                </Box>
              )}
              {!data.whatsapp_numero && (
                <Box sx={{ p: "10px 14px", borderRadius: 2, background: "rgba(251,191,36,.08)", border: "1px solid rgba(251,191,36,.3)" }}>
                  <Typography fontSize={12} color="#92400e">
                    Sin número configurado el botón cerrará el popup normalmente.
                  </Typography>
                </Box>
              )}
            </Stack>
          </SectionCard>
          )}

          {/* Campos del formulario — solo modo formulario */}
          {(data.modo || "formulario") === "formulario" && (
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              Campos del formulario
            </Typography>
            <Stack spacing={2}>
              <FormControlLabel
                control={<Switch checked={!!data.mostrar_email} onChange={e => handleChange("mostrar_email", e.target.checked)} />}
                label="Mostrar campo Email"
              />
              {data.mostrar_email && (
                <TextField label="Placeholder Email" value={data.placeholder_email} onChange={e => handleChange("placeholder_email", e.target.value)} size="small" fullWidth />
              )}
              <Divider />
              <FormControlLabel
                control={<Switch checked={!!data.mostrar_telefono} onChange={e => handleChange("mostrar_telefono", e.target.checked)} />}
                label="Mostrar campo Teléfono"
              />
              {data.mostrar_telefono && (
                <TextField label="Placeholder Teléfono" value={data.placeholder_telefono} onChange={e => handleChange("placeholder_telefono", e.target.value)} size="small" fullWidth />
              )}
            </Stack>
          </SectionCard>
          )}

          {/* Opciones (radios) — solo modo formulario */}
          {(data.modo || "formulario") === "formulario" && (
          <SectionCard elevation={0}>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
                Opciones de Preferencia
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={!!data.mostrar_opciones}
                    onChange={e => handleChange("mostrar_opciones", e.target.checked)}
                    size="small"
                  />
                }
                label={<Typography fontSize={12} color="#64748b">{data.mostrar_opciones ? "Visible" : "Ocultas"}</Typography>}
                sx={{ m: 0 }}
              />
            </Box>

            <Stack spacing={1.5}>
              <TextField
                label="Etiqueta de la pregunta"
                value={data.opciones_label}
                onChange={e => handleChange("opciones_label", e.target.value)}
                size="small" fullWidth
                placeholder="Ej: ¿Qué te interesa?"
                helperText="Texto que aparece arriba de las opciones"
              />

              {(data.opciones || []).map((op, i) => (
                <Box key={i} sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <DragIndicatorIcon sx={{ fontSize: 18, color: "#cbd5e1", flexShrink: 0 }} />
                  <RadioButtonUncheckedIcon sx={{ fontSize: 16, color: i === 0 ? ACCENT : "#cbd5e1", flexShrink: 0 }} />
                  <TextField
                    value={op}
                    onChange={e => editOpcion(i, e.target.value)}
                    size="small" fullWidth
                    placeholder={`Opción ${i + 1}`}
                    sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px" } }}
                  />
                  <Tooltip title="Eliminar opción">
                    <span>
                      <Button
                        size="small" color="error"
                        onClick={() => removeOpcion(i)}
                        disabled={(data.opciones || []).length <= 1}
                        sx={{ minWidth: 36, p: "4px 6px" }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </Button>
                    </span>
                  </Tooltip>
                </Box>
              ))}

              <Button
                startIcon={<AddCircleOutlineIcon />}
                onClick={addOpcion}
                size="small"
                sx={{
                  color: ACCENT, borderColor: ACCENT, border: "1px dashed",
                  borderRadius: "8px", textTransform: "none", fontWeight: 600,
                  "&:hover": { background: "rgba(18,26,54,.06)" },
                }}
              >
                Agregar opción
              </Button>
            </Stack>
          </SectionCard>
          )}

          {/* Comportamiento */}
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              Comportamiento
            </Typography>
            <Stack spacing={3}>

              {/* Delay de aparición */}
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                  <TimerIcon sx={{ fontSize: 18, color: "#64748b" }} />
                  <Typography fontSize={13} fontWeight={600} color="#334155">
                    Delay de aparición: <b>{data.delay_segundos}s</b>
                  </Typography>
                </Box>
                <MuiSlider
                  value={data.delay_segundos}
                  onChange={(_, v) => handleChange("delay_segundos", v)}
                  min={0} max={15} step={1}
                  marks valueLabelDisplay="auto"
                  sx={{ color: ACCENT }}
                />
              </Box>

              <Divider />

              {/* Frecuencia de reaparición */}
              <Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                  <CookieIcon sx={{ fontSize: 18, color: "#64748b" }} />
                  <Typography fontSize={13} fontWeight={600} color="#334155">
                    Volver a mostrar cada:
                  </Typography>
                </Box>

                {/* Selector de unidad */}
                <ToggleButtonGroup
                  value={data.cookie_unidad}
                  exclusive
                  onChange={(_, v) => { if (v) handleChange("cookie_unidad", v); }}
                  size="small"
                  sx={{ mb: 2, flexWrap: "wrap", gap: .5 }}
                >
                  {[
                    { value: "minutos", label: "Minutos", icon: "⏱" },
                    { value: "horas",   label: "Horas",   icon: "🕐" },
                    { value: "dias",    label: "Días",     icon: "📅" },
                    { value: "siempre", label: "Siempre",  icon: "∞"  },
                  ].map(u => (
                    <ToggleButton
                      key={u.value} value={u.value}
                      sx={{
                        px: 1.5, py: .6, fontSize: 12, fontWeight: 700,
                        borderRadius: "8px !important",
                        border: "1.5px solid #e2e8f0 !important",
                        textTransform: "none",
                        "&.Mui-selected": {
                          background: ACCENT,
                          color: "#fff",
                          borderColor: `${ACCENT} !important`,
                        },
                        "&.Mui-selected:hover": { background: "#0b1126" },
                      }}
                    >
                      <span style={{ marginRight: 4 }}>{u.icon}</span>{u.label}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>

                {/* Siempre activo — descripción */}
                {data.cookie_unidad === "siempre" ? (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, p: "10px 14px", borderRadius: 2, background: "rgba(18,26,54,.07)", border: "1px solid rgba(18,26,54,.2)" }}>
                    <AllInclusiveIcon sx={{ color: ACCENT, fontSize: 20 }} />
                    <Box>
                      <Typography fontSize={13} fontWeight={700} color={ACCENT}>Mostrar en cada visita</Typography>
                      <Typography fontSize={11} color="#64748b">El popup aparecerá cada vez que alguien abra la página, sin límite de tiempo.</Typography>
                    </Box>
                  </Box>
                ) : (
                  /* Slider numérico según unidad */
                  (() => {
                    const cfg = UNIDAD_CONFIG[data.cookie_unidad] || UNIDAD_CONFIG.dias;
                    const val = Math.min(Math.max(data.cookie_dias, cfg.min), cfg.max);
                    return (
                      <Box>
                        <Typography fontSize={12} color="#64748b" sx={{ mb: 1 }}>
                          No volver a mostrar por: <b style={{ color: "#1e293b" }}>{val} {cfg.label}</b>
                        </Typography>
                        <MuiSlider
                          value={val}
                          onChange={(_, v) => handleChange("cookie_dias", v)}
                          min={cfg.min} max={cfg.max} step={cfg.step}
                          marks={cfg.marks}
                          valueLabelDisplay="auto"
                          sx={{ color: ACCENT }}
                        />
                      </Box>
                    );
                  })()
                )}
              </Box>

              <Divider />

              {/* Color acento */}
              <Box>
                <Typography fontSize={13} fontWeight={600} color="#334155" sx={{ mb: 1 }}>
                  Color acento: <span style={{ color: data.color_acento }}>{data.color_acento}</span>
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <input
                    type="color"
                    value={data.color_acento || ACCENT}
                    onChange={e => handleChange("color_acento", e.target.value)}
                    style={{ width: 42, height: 36, border: "none", borderRadius: 6, cursor: "pointer", padding: 2 }}
                  />
                  <TextField
                    value={data.color_acento}
                    onChange={e => handleChange("color_acento", e.target.value)}
                    size="small" sx={{ width: 120 }}
                  />
                </Box>
                {/* Colores de marca Valento (un clic) */}
                <Box sx={{ display: "flex", gap: 1, mt: 1.2, flexWrap: "wrap" }}>
                  {COLORES_MARCA.map((c) => {
                    const sel = String(data.color_acento || "").toLowerCase() === c.value;
                    return (
                      <Chip
                        key={c.value}
                        label={c.label}
                        size="small"
                        onClick={() => handleChange("color_acento", c.value)}
                        avatar={<Box component="span" sx={{ width: 14, height: 14, borderRadius: "50%", bgcolor: c.value, border: "1px solid rgba(0,0,0,.15)" }} />}
                        variant={sel ? "filled" : "outlined"}
                        sx={{
                          fontSize: 11, fontWeight: 600,
                          ...(sel && { bgcolor: "#eef1f7", borderColor: ACCENT }),
                        }}
                      />
                    );
                  })}
                </Box>
              </Box>

            </Stack>
          </SectionCard>

          {/* Imagen — todos los modos excepto no aplica; siempre disponible aquí */}
          <SectionCard elevation={0}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5, color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
              Imagen del Popup
            </Typography>
            <Box
              onClick={() => fileRef.current?.click()}
              sx={{
                border: "2px dashed #cbd5e1", borderRadius: 2, p: 2,
                cursor: "pointer", textAlign: "center",
                transition: "border-color .2s",
                "&:hover": { borderColor: ACCENT },
              }}
            >
              {displayImg
                ? <img src={displayImg} alt="preview" style={{ maxHeight: 140, maxWidth: "100%", borderRadius: 6, objectFit: "cover" }} />
                : <Box sx={{ color: "#94a3b8" }}>
                    <ImageIcon sx={{ fontSize: 40, mb: 1 }} />
                    <Typography fontSize={13}>Haz clic para subir imagen</Typography>
                    <Typography fontSize={11} sx={{ mt: .5 }}>
                      {(data.modo || "formulario") === "imagen"
                        ? "Se mostrará a pantalla completa en el modal"
                        : "Se mostrará en el panel derecho del popup"}
                    </Typography>
                  </Box>
              }
            </Box>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImagePick} />
            <Box sx={{ mt: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
              {displayImg ? (
                <Button size="small" onClick={() => { setImageFile(null); setPreviewUrl(null); setData(p => ({ ...p, url_imagen: null })); }}>
                  Quitar imagen
                </Button>
              ) : <span />}
              {(data.modo || "formulario") === "imagen" && (
                <Button
                  size="small"
                  component="a"
                  href={POPUP_IMG_PROTOTIPO}
                  download="modelo-popup-644x802.jpg"
                  startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                  sx={{
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: 12,
                    color: ACCENT,
                    "&:hover": { bgcolor: "rgba(18,26,54,.06)" },
                  }}
                >
                  Descargar plantilla
                </Button>
              )}
            </Box>

            {(data.modo || "formulario") === "imagen" && (
              <Box sx={{
                mt: 1.5, p: "12px 14px", borderRadius: 2,
                background: "rgba(37,99,235,.06)", border: "1px solid rgba(37,99,235,.2)",
              }}>
                <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                  <AspectRatioIcon sx={{ fontSize: 18, color: "#2563eb", mt: "1px" }} />
                  <Box>
                    <Typography fontSize={12} fontWeight={700} color={ACCENT}>
                      Medidas recomendadas (solo imagen completa)
                    </Typography>
                    <Typography fontSize={12} color="#334155" sx={{ mt: 0.4, lineHeight: 1.55 }}>
                      Sube una imagen de <b>{POPUP_IMG_MEDIDAS.width} × {POPUP_IMG_MEDIDAS.height} px</b>
                      {" "}(relación de aspecto <b>{POPUP_IMG_MEDIDAS.ratio}</b>) para que se vea nítida a pantalla completa.
                      {" "}Puedes descargar la plantilla de referencia con el botón de arriba.
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
          </SectionCard>

          {/* Guardar */}
          <Button
            fullWidth variant="contained" size="large" startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
            onClick={handleSave} disabled={saving}
            sx={{
              background: `linear-gradient(135deg,${ACCENT},#1f2a52)`,
              fontWeight: 700, borderRadius: "10px", height: 48,
              fontSize: 14, textTransform: "none",
              boxShadow: "0 4px 14px rgba(18,26,54,.4)",
              "&:hover": { background: "linear-gradient(135deg,#0b1126,#121a36)" },
            }}
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </Button>

        </Grid>

        {/* Columna derecha — Canvas preview + historial */}
        <Grid item xs={12} lg={7}>
          <SectionCard elevation={0}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
              <VisibilityIcon sx={{ color: "#64748b", fontSize: 18 }} />
              <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
                Preview en tiempo real
              </Typography>
              <Chip label="Canvas" size="small" sx={{ ml: "auto", fontSize: 10, height: 22, backgroundColor: "#e2e8f0", color: "#475569" }} />
            </Box>
            <PopupCanvas data={data} imageUrl={displayImg} />
            <Typography fontSize={11} color="#94a3b8" sx={{ mt: 1.5, textAlign: "center" }}>
              Vista aproximada del popup — el diseño final puede variar ligeramente en la web
            </Typography>

            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5, flexWrap: "wrap" }}>
              <HistoryIcon sx={{ color: "#64748b", fontSize: 18 }} />
              <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1e293b", letterSpacing: ".04em", textTransform: "uppercase", fontSize: "0.72rem" }}>
                Historial de promociones
              </Typography>
              <Button
                size="small"
                variant="outlined"
                startIcon={<AddBoxIcon />}
                onClick={handleNuevaPromo}
                disabled={busyHist || saving}
                sx={{ ml: "auto", textTransform: "none", fontWeight: 600, borderRadius: 2 }}
              >
                Nueva promoción
              </Button>
            </Box>
            <Typography fontSize={12} color="#64748b" sx={{ mb: 1.5 }}>
              Restaura una versión anterior (textos, fechas e imagen). Al restaurar puedes guardar primero la configuración actual.
            </Typography>

            {histLoading ? (
              <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
                <CircularProgress size={28} />
              </Box>
            ) : historial.length === 0 ? (
              <Box sx={{ py: 2.5, textAlign: "center", color: "#94a3b8", fontSize: 13, border: "1px dashed #e2e8f0", borderRadius: 2 }}>
                Aún no hay promociones archivadas. Se guardan al actualizar o al crear una nueva.
              </Box>
            ) : (
              <Box sx={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 2 }}>
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Imagen</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Promoción</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Vigencia</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: 11 }}>Guardado</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: 11 }}>Acciones</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {historial.map((row) => (
                      <TableRow key={row.id_historial} hover>
                        <TableCell>
                          <Avatar
                            variant="rounded"
                            src={row.url_imagen || undefined}
                            sx={{ width: 44, height: 44, bgcolor: "#e2e8f0" }}
                          >
                            <ImageIcon fontSize="small" />
                          </Avatar>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={13} fontWeight={600} noWrap sx={{ maxWidth: 180 }}>
                            {row.titulo || "Sin título"}
                          </Typography>
                          <Typography fontSize={11} color="#64748b" noWrap sx={{ maxWidth: 180 }}>
                            {row.descuento_texto || row.nota || "—"}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={11} color="#475569">
                            {fmtFecha(row.fecha_inicio)}
                          </Typography>
                          <Typography fontSize={11} color="#94a3b8">
                            → {fmtFecha(row.fecha_fin)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography fontSize={11} color="#64748b">
                            {fmtFecha(row.created_at)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="Restaurar">
                            <IconButton
                              size="small"
                              color="primary"
                              disabled={busyHist}
                              onClick={() => setRestoreTarget(row)}
                            >
                              <RestoreIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Eliminar">
                            <IconButton
                              size="small"
                              color="error"
                              disabled={busyHist}
                              onClick={() => setDeleteTarget(row)}
                            >
                              <DeleteOutlineIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            )}
          </SectionCard>
        </Grid>

      </Grid>

      {/* Dialog restaurar */}
      <Dialog open={!!restoreTarget} onClose={() => !busyHist && setRestoreTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: "flex", alignItems: "center", gap: 1, pr: 6 }}>
          <WarningAmberIcon color="warning" />
          Restaurar promoción
          <IconButton
            size="small"
            onClick={() => setRestoreTarget(null)}
            disabled={busyHist}
            sx={{ position: "absolute", right: 12, top: 12 }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography fontSize={14} sx={{ mb: 1.5 }}>
            Vas a restaurar <strong>{restoreTarget?.titulo || "esta promoción"}</strong>
            {restoreTarget?.fecha_inicio ? (
              <> ({fmtFecha(restoreTarget.fecha_inicio)} → {fmtFecha(restoreTarget.fecha_fin)})</>
            ) : null}.
          </Typography>
          <Typography fontSize={13} color="#64748b">
            La configuración actual (textos, fechas e imagen) se perderá si no la guardas primero en el historial.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, flexWrap: "wrap", gap: 1 }}>
          <Button onClick={() => setRestoreTarget(null)} disabled={busyHist} sx={{ textTransform: "none" }}>
            Cancelar
          </Button>
          <Button
            variant="outlined"
            color="warning"
            disabled={busyHist}
            onClick={() => handleRestaurar(false)}
            sx={{ textTransform: "none" }}
          >
            Restaurar sin guardar
          </Button>
          <Button
            variant="contained"
            disabled={busyHist}
            startIcon={busyHist ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            onClick={() => handleRestaurar(true)}
            sx={{ textTransform: "none", background: ACCENT, "&:hover": { background: "#0b1126" } }}
          >
            Guardar actual y restaurar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog eliminar */}
      <Dialog open={!!deleteTarget} onClose={() => !busyHist && setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Eliminar del historial</DialogTitle>
        <DialogContent>
          <Typography fontSize={14}>
            ¿Eliminar permanentemente <strong>{deleteTarget?.titulo || "esta entrada"}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={busyHist} sx={{ textTransform: "none" }}>
            Cancelar
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={busyHist}
            onClick={handleEliminarHist}
            sx={{ textTransform: "none" }}
          >
            Eliminar
          </Button>
        </DialogActions>
      </Dialog>
    </PageContainer>
  );
};

export default injectIntl(WithLoandingPanel(PopupPromoIndexPage));
