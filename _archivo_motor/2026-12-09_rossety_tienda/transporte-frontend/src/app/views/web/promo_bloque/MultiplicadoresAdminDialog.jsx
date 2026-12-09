import React, { useEffect, useState } from "react";
import {
  Box, Button, CircularProgress, Dialog, DialogContent, DialogTitle,
  IconButton, Stack, TextField, Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import {
  listar as listarMultiplicadores,
  crear as crearMultiplicador,
  actualizar as actualizarMultiplicador,
  eliminar as eliminarMultiplicador,
} from "../../../api/web_promo_multiplicador.api";
import { handleErrorMessages, toastSuccess } from "../../../components/notify-messages";

const ACCENT = "#8C6B2E";

/**
 * Diálogo para administrar etiquetas/multiplicadores de precio
 * usados en las tarjetas de ofertas (2X, 3X, HASTA, etc.).
 */
export default function MultiplicadoresAdminDialog({ open, onClose, onChanged }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [nueva, setNueva] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await listarMultiplicadores();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      handleErrorMessages("Error al cargar multiplicadores", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setNueva("");
      load();
    }
  }, [open]);

  const notifyChanged = async () => {
    await load();
    onChanged?.();
  };

  const onAdd = async () => {
    const etiqueta = (nueva || "").trim();
    if (!etiqueta) return;
    setSaving(true);
    try {
      await crearMultiplicador({ etiqueta, Activo: "S" });
      setNueva("");
      toastSuccess("Multiplicador agregado");
      await notifyChanged();
    } catch (e) {
      handleErrorMessages("No se pudo agregar", e);
    } finally {
      setSaving(false);
    }
  };

  const onToggle = async (row) => {
    if (!row?.id_promo_multiplicador) return;
    setBusyId(row.id_promo_multiplicador);
    try {
      await actualizarMultiplicador({
        id_promo_multiplicador: row.id_promo_multiplicador,
        Activo: row.Activo === "S" ? "N" : "S",
      });
      await notifyChanged();
    } catch (e) {
      handleErrorMessages("Error al actualizar", e);
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (row) => {
    if (!row?.id_promo_multiplicador) return;
    setBusyId(row.id_promo_multiplicador);
    try {
      await eliminarMultiplicador({ id_promo_multiplicador: row.id_promo_multiplicador });
      toastSuccess("Multiplicador eliminado");
      await notifyChanged();
    } catch (e) {
      handleErrorMessages("Error al eliminar", e);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      sx={{ zIndex: 1800 }}
      PaperProps={{
        sx: {
          bgcolor: "#0f172a",
          color: "#f1f5f9",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 2,
        },
      }}
    >
      <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1, pb: 1 }}>
        <Box>
          <Typography sx={{ fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#e7b669" }}>
            Administrador
          </Typography>
          <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#f1f5f9", lineHeight: 1.2 }}>
            Multiplicadores de precio
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small" sx={{ color: "#94a3b8" }}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1, pb: 2.5 }}>
        <Typography sx={{ fontSize: "0.75rem", color: "#94a3b8", mb: 1.5 }}>
          Agrega etiquetas como 4X, 5X, HASTA, DESDE… Aparecerán en el selector del ítem.
        </Typography>

        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <TextField
            size="small"
            fullWidth
            placeholder="Ej: 4X"
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") onAdd(); }}
            sx={{
              "& .MuiInputBase-root": { bgcolor: "rgba(255,255,255,0.07)", color: "#f1f5f9", borderRadius: 1.5 },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "rgba(255,255,255,0.15)" },
            }}
          />
          <Button
            variant="contained"
            startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <AddIcon />}
            onClick={onAdd}
            disabled={saving || !(nueva || "").trim()}
            sx={{
              bgcolor: ACCENT, color: "#fff", fontWeight: 700, textTransform: "none",
              borderRadius: 1.5, whiteSpace: "nowrap", px: 2,
              "&:hover": { bgcolor: "#a93226" },
            }}
          >
            Agregar
          </Button>
        </Stack>

        {loading ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 3 }}>
            <CircularProgress size={28} sx={{ color: ACCENT }} />
          </Box>
        ) : (
          <Stack spacing={0.75}>
            {rows.length === 0 && (
              <Typography sx={{ fontSize: "0.8rem", color: "#64748b", textAlign: "center", py: 2 }}>
                No hay multiplicadores. Agrega el primero.
              </Typography>
            )}
            {rows.map((row) => {
              const busy = busyId === row.id_promo_multiplicador;
              const activo = row.Activo === "S";
              return (
                <Box
                  key={row.id_promo_multiplicador || row.etiqueta}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.25,
                    py: 0.85,
                    borderRadius: 1.5,
                    border: "1px solid rgba(255,255,255,0.08)",
                    bgcolor: "rgba(255,255,255,0.04)",
                    opacity: activo ? 1 : 0.55,
                  }}
                >
                  <Typography sx={{ flex: 1, fontWeight: 800, fontSize: "0.9rem", letterSpacing: "0.04em" }}>
                    {row.etiqueta}
                  </Typography>
                  <Button
                    size="small"
                    onClick={() => onToggle(row)}
                    disabled={busy || !row.id_promo_multiplicador}
                    sx={{
                      textTransform: "none",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      minWidth: 72,
                      color: activo ? "#4ade80" : "#94a3b8",
                      border: `1px solid ${activo ? "rgba(74,222,128,0.35)" : "rgba(148,163,184,0.35)"}`,
                      borderRadius: 1,
                    }}
                  >
                    {busy ? "…" : (activo ? "Activo" : "Inactivo")}
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => onDelete(row)}
                    disabled={busy || !row.id_promo_multiplicador}
                    sx={{ color: "#e74c3c" }}
                  >
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Box>
              );
            })}
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  );
}
