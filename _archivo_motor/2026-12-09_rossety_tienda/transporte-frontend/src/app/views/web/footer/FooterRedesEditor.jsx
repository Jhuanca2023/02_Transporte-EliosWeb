import React from "react";
import {
  Box, Typography, IconButton, Stack, TextField, MenuItem, Button,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

const DarkField = styled(TextField)(() => ({
  "& .MuiInputBase-root": {
    backgroundColor: "rgba(255,255,255,0.07)",
    color: "#f1f5f9",
    borderRadius: 6,
  },
  "& .MuiInputBase-input": { color: "#f1f5f9" },
  "& .MuiInputLabel-root": { color: "#94a3b8" },
  "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
  "&:hover .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(249,115,22,0.6)" },
  "& .Mui-focused .MuiOutlinedInput-notchedOutline": { borderColor: "#f97316" },
  "& .MuiInputLabel-root.Mui-focused": { color: "#f97316" },
  "& .MuiSelect-icon": { color: "#94a3b8" },
}));

const TIPOS_RED = [
  { value: "facebook", label: "Facebook" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "tiktok", label: "TikTok" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "twitter", label: "Twitter / X" },
];

/* El panel CMS usa zIndex 1600; el menú del Select (default 1300) quedaba detrás. */
const SELECT_MENU_PROPS = {
  MenuProps: {
    sx: { zIndex: 1700 },
    PaperProps: {
      sx: {
        bgcolor: "#1e293b",
        color: "#f1f5f9",
        "& .MuiMenuItem-root:hover": { bgcolor: "rgba(249,115,22,0.15)" },
        "& .MuiMenuItem-root.Mui-selected": { bgcolor: "rgba(249,115,22,0.25)" },
      },
    },
  },
};

const WA_PREFIX = "https://wa.me/";

const waDigitsFromUrl = (url) => String(url || "").replace(/\D/g, "");

const waUrlFromDigits = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return digits ? WA_PREFIX + digits : "";
};

const emptyRed = (orden = 1) => ({
  tipo: "whatsapp",
  url: "",
  etiqueta: "",
  orden,
});

const FooterRedesEditor = ({ redes = [], onChange }) => {
  const list = Array.isArray(redes) ? redes : [];

  const updateList = (next) => onChange(next.map((r, i) => ({ ...r, orden: i + 1 })));

  const setItem = (index, field, value) => {
    const next = [...list];
    next[index] = { ...next[index], [field]: value };
    if (field === "tipo" && value === "whatsapp") {
      next[index].url = waUrlFromDigits(next[index].url);
    }
    updateList(next);
  };

  const addRed = () => updateList([...list, emptyRed(list.length + 1)]);

  const removeRed = (index) => updateList(list.filter((_, i) => i !== index));

  const move = (index, dir) => {
    const j = index + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[index], next[j]] = [next[j], next[index]];
    updateList(next);
  };

  return (
    <Box>
      {list.length === 0 && (
        <Typography variant="caption" sx={{ color: "#64748b", display: "block", mb: 1 }}>
          Sin redes configuradas. Agrega Facebook, WhatsApp, TikTok, etc.
        </Typography>
      )}
      {list.map((red, index) => (
        <Box
          key={`red-${index}`}
          sx={{
            mb: 1.5,
            p: 1.25,
            borderRadius: 1,
            border: "1px solid rgba(255,255,255,0.10)",
            bgcolor: "rgba(0,0,0,0.20)",
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.75 }}>
            <Typography variant="caption" sx={{ color: "#f97316", fontWeight: 700 }}>
              Red #{index + 1}
            </Typography>
            <Stack direction="row" spacing={0.25}>
              <IconButton size="small" onClick={() => move(index, -1)} disabled={index === 0}
                sx={{ color: "#94a3b8" }}>
                <ArrowUpwardIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton size="small" onClick={() => move(index, 1)} disabled={index === list.length - 1}
                sx={{ color: "#94a3b8" }}>
                <ArrowDownwardIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton size="small" onClick={() => removeRed(index)} sx={{ color: "#f87171" }}>
                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Stack>
          </Stack>
          <DarkField
            select
            size="small"
            fullWidth
            label="Tipo"
            value={red.tipo || "whatsapp"}
            onChange={(e) => setItem(index, "tipo", e.target.value)}
            SelectProps={SELECT_MENU_PROPS}
            sx={{ mb: 1 }}
          >
            {TIPOS_RED.map((t) => (
              <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>
            ))}
          </DarkField>
          {red.tipo === "whatsapp" ? (
            <DarkField
              size="small"
              fullWidth
              label="Número de WhatsApp"
              value={waDigitsFromUrl(red.url)}
              placeholder="51964381275"
              helperText={
                waDigitsFromUrl(red.url)
                  ? `Enlace: ${WA_PREFIX}${waDigitsFromUrl(red.url)}`
                  : "Solo el número con código de país (Perú: 51). El enlace wa.me se arma solo."
              }
              onChange={(e) => setItem(index, "url", waUrlFromDigits(e.target.value))}
              sx={{ mb: 1, "& .MuiFormHelperText-root": { color: "#94a3b8", mx: 0.5 } }}
            />
          ) : (
            <DarkField
              size="small"
              fullWidth
              label="URL"
              value={red.url || ""}
              placeholder="https://www.facebook.com/tu-pagina"
              onChange={(e) => setItem(index, "url", e.target.value)}
              sx={{ mb: 1 }}
            />
          )}
          <DarkField
            size="small"
            fullWidth
            label="Etiqueta (opcional)"
            value={red.etiqueta || ""}
            placeholder="WhatsApp ventas"
            onChange={(e) => setItem(index, "etiqueta", e.target.value)}
          />
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addRed}
        sx={{ color: "#f97316", borderColor: "rgba(249,115,22,0.5)", mt: 0.5 }}
        variant="outlined"
      >
        Agregar red social
      </Button>
    </Box>
  );
};

export default FooterRedesEditor;
