import { useEffect, useState } from "react";
import { Box, Button, CircularProgress, InputAdornment, TextField, Typography } from "@mui/material";
import SaveIcon from "@mui/icons-material/SaveOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { cmsGuardarWhatsapp, cmsWhatsapp } from "app/api/elio_cms.api";
import { handleErrorMessages, toastSuccess } from "app/components/notify-messages";
import { FieldLabel } from "./CmsFields";
import { ELIO } from "./elioTheme";

/** Número y mensaje del botón flotante: al pulsarlo se abre WhatsApp con ese mensaje escrito. */
export default function WhatsappConfig() {
  const [datos, setDatos] = useState(null);
  const [numero, setNumero] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    cmsWhatsapp()
      .then((d) => { setDatos(d); setNumero(d.numero || ""); setMensaje(d.mensaje || ""); })
      .catch((e) => handleErrorMessages("No se pudo cargar WhatsApp", e));
  }, []);

  const cambiado = datos && (numero !== (datos.numero || "") || mensaje !== (datos.mensaje || ""));

  const guardar = async () => {
    setGuardando(true);
    try {
      const r = await cmsGuardarWhatsapp({ numero, mensaje });
      setDatos(r.result);
      setNumero(r.result.numero || "");
      setMensaje(r.result.mensaje || "");
      toastSuccess(r.message);
    } catch (e) {
      handleErrorMessages("No se pudo guardar", e);
    } finally {
      setGuardando(false);
    }
  };

  if (!datos) {
    return <Box sx={{ py: 2, display: "flex", justifyContent: "center" }}><CircularProgress size={22} /></Box>;
  }

  return (
    <Box sx={{ p: 1.5, mb: 2, borderRadius: "12px", border: `1px solid ${ELIO.line}`, background: "#fff", display: "grid", gap: 1.4 }}>
      <Box>
        <FieldLabel>Número de WhatsApp</FieldLabel>
        <TextField fullWidth size="small" value={numero} onChange={(e) => setNumero(e.target.value)}
          placeholder="987 654 321" inputProps={{ inputMode: "tel", maxLength: 25 }}
          InputProps={{ startAdornment: <InputAdornment position="start">+</InputAdornment> }}
          helperText="Celular de 9 dígitos (se añade +51) o con código de país. Vacío: el botón lleva al formulario de contacto." />
      </Box>
      <Box>
        <FieldLabel>Mensaje que aparece escrito</FieldLabel>
        <TextField fullWidth size="small" multiline minRows={2} value={mensaje} onChange={(e) => setMensaje(e.target.value)}
          placeholder="Hola, quisiera cotizar un servicio de transporte." inputProps={{ maxLength: 255 }}
          helperText={`${mensaje.length}/255 · La persona puede editarlo antes de enviarlo.`} />
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
        <Button variant="contained" size="small" disableElevation disabled={!cambiado || guardando} onClick={guardar}
          startIcon={guardando ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
          sx={{ textTransform: "none", fontWeight: 700, background: ELIO.blue }}>
          Guardar WhatsApp
        </Button>
        {datos.enlace && !cambiado && (
          <Typography component="a" href={datos.enlace} target="_blank" rel="noopener" fontSize={12.5} fontWeight={600}
            sx={{ color: ELIO.blue, display: "inline-flex", alignItems: "center", gap: 0.4 }}>
            Probar enlace <OpenInNewIcon sx={{ fontSize: 14 }} />
          </Typography>
        )}
      </Box>
      <Typography fontSize={12} color={ELIO.muted}>Se aplica en la web al guardar, sin pulsar Publicar.</Typography>
    </Box>
  );
}
