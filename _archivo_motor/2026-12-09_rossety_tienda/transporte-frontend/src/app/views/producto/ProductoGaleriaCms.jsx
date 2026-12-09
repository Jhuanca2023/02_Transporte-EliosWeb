import React, { useEffect, useRef, useState } from "react";
import { Box, IconButton, Typography, CircularProgress } from "@mui/material";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PhotoLibraryIcon from "@mui/icons-material/PhotoLibrary";
import { authJWTConfig } from "app/authJWTConfig";
import { analizarImagenProducto, PRODUCTO_IMAGEN_RECOMENDACION } from "../../utils/productoImagenValidacion";
import { toasts } from "../../components/notify-messages";
import ProductoImagenRecomendacionModal from "./ProductoImagenRecomendacionModal";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;
const ACCENT = "#8C6B2E";

const fotoUrl = (path) => {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("blob")) return path;
  return DomainBackend + path;
};

/**
 * Galería de subimágenes estilo WordPress para el panel CMS lateral.
 */
export default function ProductoGaleriaCms({
  idProducto,
  fotos = [],
  loading = false,
  onAdd,
  onDelete,
  onReorder,
}) {
  const fileRef = useRef(null);
  const [items, setItems] = useState([]);
  const [dragIndex, setDragIndex] = useState(null);
  const [imgModal, setImgModal] = useState({
    open: false,
    file: null,
    analysis: null,
    previewUrl: null,
  });

  useEffect(() => {
    const sorted = [...(fotos || [])].sort(
      (a, b) => (a.orden ?? 0) - (b.orden ?? 0)
    );
    setItems(sorted);
  }, [fotos]);

  const handlePickFile = async (e) => {
    const raw = e.target.files?.[0];
    if (e.target) e.target.value = "";
    if (!raw || !(raw instanceof File)) return;

    const res = await analizarImagenProducto(raw);
    if (!res.ok) {
      toasts("error", res.error);
      return;
    }
    const previewUrl = URL.createObjectURL(raw);
    setImgModal({ open: true, file: raw, analysis: res, previewUrl });
  };

  const closeImgModal = () => {
    if (imgModal.previewUrl) URL.revokeObjectURL(imgModal.previewUrl);
    setImgModal({ open: false, file: null, analysis: null, previewUrl: null });
    if (fileRef.current) fileRef.current.value = "";
  };

  const confirmImgModal = async () => {
    const { file, previewUrl } = imgModal;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (file && onAdd) await onAdd(file);
    setImgModal({ open: false, file: null, analysis: null, previewUrl: null });
    if (fileRef.current) fileRef.current.value = "";
  };

  const reorder = (from, to) => {
    if (from === to || from == null || to == null) return;
    const updated = [...items];
    const [moved] = updated.splice(from, 1);
    updated.splice(to, 0, moved);
    const withOrden = updated.map((item, index) => ({ ...item, orden: index + 1 }));
    setItems(withOrden);
    onReorder?.(withOrden);
  };

  const handleDragStart = (index) => setDragIndex(index);

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (dragIndex !== null) {
      reorder(dragIndex, dropIndex);
    }
    setDragIndex(null);
  };

  const handleDragEnd = () => setDragIndex(null);

  if (!idProducto) {
    return (
      <Box sx={{
        p: 1.5, borderRadius: "8px",
        border: "1px dashed rgba(255,255,255,0.15)",
        bgcolor: "rgba(255,255,255,0.03)",
        textAlign: "center",
      }}>
        <PhotoLibraryIcon sx={{ fontSize: 28, color: "#475569", mb: 0.5 }} />
        <Typography sx={{ color: "#64748b", fontSize: "0.72rem", lineHeight: 1.4 }}>
          Guarda el producto primero para agregar subimágenes a la galería.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <ProductoImagenRecomendacionModal
        open={imgModal.open}
        file={imgModal.file}
        analysis={imgModal.analysis}
        previewUrl={imgModal.previewUrl}
        onCancel={closeImgModal}
        onConfirm={confirmImgModal}
        titulo="Recomendación de subimagen"
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePickFile}
      />

      <Box sx={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 1,
        mb: 1,
      }}>
        {items.map((foto, index) => {
          const src = fotoUrl(foto.url_imagen);
          const fotoId = foto.id_producto_foto;
          return (
            <Box
              key={fotoId ?? `foto-${index}`}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              sx={{
                position: "relative",
                aspectRatio: "1",
                borderRadius: "8px",
                overflow: "hidden",
                border: dragIndex === index
                  ? `2px solid ${ACCENT}`
                  : "1px solid rgba(255,255,255,0.12)",
                bgcolor: "rgba(255,255,255,0.05)",
                cursor: "grab",
                "&:hover .gal-del": { opacity: 1 },
                "&:hover .gal-drag": { opacity: 1 },
              }}
            >
              {src ? (
                <Box component="img" src={src} alt=""
                  sx={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
              ) : (
                <Box sx={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <PhotoLibraryIcon sx={{ color: "#475569", fontSize: 22 }} />
                </Box>
              )}

              <Box className="gal-drag" sx={{
                position: "absolute", top: 4, left: 4,
                bgcolor: "rgba(0,0,0,0.55)", borderRadius: "4px",
                display: "flex", alignItems: "center", opacity: 0.7, transition: "opacity 0.15s",
              }}>
                <DragIndicatorIcon sx={{ fontSize: 14, color: "#fff" }} />
              </Box>

              <Box sx={{
                position: "absolute", bottom: 4, left: 4,
                bgcolor: "rgba(0,0,0,0.65)", color: "#fff",
                fontSize: "0.58rem", fontWeight: 700, px: 0.6, py: 0.1, borderRadius: "4px",
              }}>
                {index + 1}
              </Box>

              <IconButton
                className="gal-del"
                size="small"
                onClick={() => onDelete?.(foto)}
                sx={{
                  position: "absolute", top: 2, right: 2,
                  opacity: 0, transition: "opacity 0.15s",
                  bgcolor: "rgba(239,68,68,0.9)", color: "#fff",
                  width: 22, height: 22,
                  "&:hover": { bgcolor: "#dc2626" },
                }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          );
        })}

        {/* Botón agregar — estilo WP media library */}
        <Box
          onClick={() => !loading && fileRef.current?.click()}
          sx={{
            aspectRatio: "1",
            borderRadius: "8px",
            border: "2px dashed rgba(255,255,255,0.2)",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            cursor: loading ? "wait" : "pointer",
            bgcolor: "rgba(255,255,255,0.03)",
            transition: "border-color 0.2s, background 0.2s",
            "&:hover": { borderColor: ACCENT, bgcolor: "rgba(196,163,90,0.08)" },
          }}
        >
          {loading ? (
            <CircularProgress size={20} sx={{ color: ACCENT }} />
          ) : (
            <>
              <AddPhotoAlternateIcon sx={{ fontSize: 22, color: "#94a3b8", mb: 0.3 }} />
              <Typography sx={{ color: "#64748b", fontSize: "0.58rem", fontWeight: 600 }}>
                Agregar
              </Typography>
            </>
          )}
        </Box>
      </Box>

      <Typography sx={{ color: "#64748b", fontSize: "0.58rem", lineHeight: 1.35 }}>
        Arrastra las miniaturas para cambiar el orden.
        Ideal {PRODUCTO_IMAGEN_RECOMENDACION.recomendadoPx}×{PRODUCTO_IMAGEN_RECOMENDACION.recomendadoPx} px.
      </Typography>
    </Box>
  );
}
