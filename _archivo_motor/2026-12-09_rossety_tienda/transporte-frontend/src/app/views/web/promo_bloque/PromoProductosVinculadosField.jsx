import React, { useState } from "react";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import PromoProductosPickerModal from "./PromoProductosPickerModal";

const SectionTag = ({ children }) => (
  <Typography sx={{
    fontSize: "0.60rem", fontWeight: 700, letterSpacing: "0.10em",
    textTransform: "uppercase", color: "#ff8f9c", mb: 0.6,
  }}>
    {children}
  </Typography>
);

/**
 * Campo reutilizable: abre modal Ant Design y muestra chips de productos vinculados al bloque.
 */
export default function PromoProductosVinculadosField({
  idBloque,
  productosIds = [],
  productosVinculados = [],
  onChange,
  onSave,
  disabled = false,
  saving = false,
  portadaProductId = null,
  requirePortada = false,
  showPortada = false,
}) {
  const [modalOpen, setModalOpen] = useState(false);

  const handleConfirm = async (ids, products, portadaId) => {
    if (onSave) {
      await onSave(ids, products, portadaId);
    } else {
      onChange?.(ids, products, portadaId);
    }
    setModalOpen(false);
  };

  const puedeVincular = Boolean(idBloque);
  const portadaIdNum = Number(portadaProductId) || null;

  return (
    <Box>
      <SectionTag>Productos de la promoción</SectionTag>
      <Typography sx={{ fontSize: "0.62rem", color: "#64748b", mb: 1, lineHeight: 1.45 }}>
        Selecciona los productos de esta promoción. La web conserva la imagen y los datos de cada producto.
      </Typography>

      {!puedeVincular && (
        <Typography sx={{ fontSize: "0.62rem", color: "#f59e0b", mb: 1 }}>
          Guarda el bloque primero para poder vincular productos.
        </Typography>
      )}

      <Button
        fullWidth
        variant="outlined"
        size="small"
        startIcon={<LinkIcon />}
        disabled={disabled || !puedeVincular}
        onClick={() => setModalOpen(true)}
        sx={{
          textTransform: "none",
          borderColor: "rgba(231,182,105,0.55)",
          color: "#ff8f9c",
          mb: 1,
          "&:hover": { borderColor: "#ff8f9c", bgcolor: "rgba(231,182,105,0.08)" },
        }}
      >
        {productosIds.length
          ? `Gestionar productos (${productosIds.length} vinculados)`
          : "Seleccionar productos…"}
      </Button>

      {productosVinculados.length > 0 && (
        <Stack direction="row" flexWrap="wrap" gap={0.5} sx={{ mb: 0.5 }}>
          {productosVinculados.map((p) => {
            const isPortada = showPortada && portadaIdNum && Number(p.id_producto) === portadaIdNum;
            return (
              <Chip
                key={p.id_producto}
                label={`#${p.id_producto} · ${p.nombre || "Producto"}${isPortada ? " · Portada" : ""}`}
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.65rem",
                  bgcolor: isPortada ? "rgba(196,163,90,0.25)" : "rgba(255,255,255,0.08)",
                  color: isPortada ? "#fecaca" : "#e2e8f0",
                  border: isPortada ? "1px solid rgba(196,163,90,0.55)" : "1px solid rgba(255,255,255,0.12)",
                }}
              />
            );
          })}
        </Stack>
      )}

      <PromoProductosPickerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleConfirm}
        selectedIds={productosIds}
        selectedProducts={productosVinculados}
        confirmLoading={saving}
        portadaProductId={portadaProductId}
        requirePortada={requirePortada}
        showPortada={showPortada}
      />
    </Box>
  );
}
