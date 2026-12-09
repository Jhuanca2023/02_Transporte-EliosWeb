import React, { useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Divider,
  Chip,
  Avatar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import InventoryIcon from "@mui/icons-material/Inventory";
import PersonIcon from "@mui/icons-material/Person";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import PhoneIcon from "@mui/icons-material/Phone";
import { appLogoUrl } from "app/utils/appLogoUrl";
import { cmsPublicImageUrl, cmsPublicImageUrlCandidates, EstadoDeEntrega } from "app/utils/utils";

const imgUrl = (path) => {
  if (!path) return null;
  const p = String(path).trim();
  if (!p) return null;
  if (/^https?:\/\//i.test(p) || p.startsWith("blob:") || p.startsWith("data:")) return p;
  return cmsPublicImageUrl(p) || null;
};

/** Prueba candidatas si la primera URL falla (storage_ / XAMPP / API). */
function ProductThumb({ src, absoluteSrc, alt }) {
  const candidates = useMemo(() => {
    const list = [];
    if (absoluteSrc && /^https?:\/\//i.test(absoluteSrc)) list.push(absoluteSrc);
    if (src) {
      if (/^https?:\/\//i.test(src) || src.startsWith("blob:") || src.startsWith("data:")) {
        list.push(src);
      } else {
        list.push(...cmsPublicImageUrlCandidates(src));
      }
    }
    return [...new Set(list.filter(Boolean))];
  }, [src, absoluteSrc]);
  const [idx, setIdx] = useState(0);
  const current = candidates[idx] || null;

  if (!current) {
    return (
      <Avatar
        variant="rounded"
        sx={{
          width: 56,
          height: 56,
          bgcolor: "#e2e8f0",
          color: "#64748b",
        }}
      >
        <InventoryIcon fontSize="small" />
      </Avatar>
    );
  }

  return (
    <Box
      component="img"
      src={current}
      alt={alt || ""}
      onError={() => setIdx((v) => v + 1)}
      sx={{
        width: 56,
        height: 56,
        objectFit: "cover",
        borderRadius: 1,
        border: "1px solid #e5e7eb",
        display: "block",
        bgcolor: "#f8fafc",
      }}
    />
  );
}

const PrintStyles = () => (
  <style>
    {`
      @media print {
        body * { visibility: hidden !important; }
        #orden-almacen-pdf, #orden-almacen-pdf * { visibility: visible !important; }
        #orden-almacen-pdf {
          position: fixed !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          max-width: none !important;
          margin: 0 !important;
          padding: 12mm !important;
          box-shadow: none !important;
          background: #fff !important;
          overflow: visible !important;
        }
        .no-print { display: none !important; }
        @page {
          size: A4;
          margin: 10mm;
        }
      }
    `}
  </style>
);

const ModalHeader = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "14px 24px",
  background: "linear-gradient(135deg, #121a36 0%, #1f2a52 100%)",
  color: "#fff",
});

const DocSheet = styled(Box)({
  backgroundColor: "#fff",
  padding: "20px 24px 28px",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  color: "#1a1a1a",
});

const MetaGrid = styled(Box)(({ theme }) => ({
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: theme.spacing(2),
  marginBottom: theme.spacing(2.5),
  [theme.breakpoints.down("sm")]: {
    gridTemplateColumns: "1fr",
  },
}));

const MetaBlock = styled(Box)({
  border: "1px solid #e5e7eb",
  borderRadius: 8,
  padding: "12px 14px",
  background: "#fafafa",
});

const ProductsTable = styled("table")({
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
  "& th": {
    background: "#121a36",
    color: "#fff",
    textAlign: "left",
    padding: "10px 8px",
    fontWeight: 600,
    fontSize: 12,
    letterSpacing: "0.02em",
  },
  "& td": {
    borderBottom: "1px solid #e5e7eb",
    padding: "10px 8px",
    verticalAlign: "top",
  },
  "& tbody tr:nth-of-type(even)": {
    background: "#f8fafc",
  },
});

const ProductTitle = styled("div")({
  color: "#b8893f",
  fontWeight: 700,
  fontSize: 13,
  textTransform: "uppercase",
  letterSpacing: "0.02em",
  lineHeight: 1.3,
  marginBottom: 4,
});

const AttrLine = styled("div")({
  color: "#374151",
  fontSize: 12,
  lineHeight: 1.45,
});

function parseLinea(item) {
  const nombreRaw = String(item.pro_nombre || "").trim();
  const tallaFromApi = String(item.pro_talla || "").trim();
  const baseFromApi = String(item.pro_nombre_base || "").trim();
  const match =
    nombreRaw.match(/\s*[·•]\s*Talla\s+(.+)$/i) ||
    nombreRaw.match(/\bTalla\s+([A-Za-z0-9]+)\s*$/i);
  const talla = tallaFromApi || (match ? String(match[1]).trim() : "");
  const nombre =
    baseFromApi ||
    (match ? nombreRaw.replace(match[0], "").trim() : nombreRaw);

  const colorHex = String(item.pro_color || item.color || "").trim();
  let colorNombre = String(item.pro_color_nombre || "").trim();

  // Resolver nombre desde colores_disponibles si el API no lo mandó
  if (!colorNombre || /^#?[0-9a-f]{3,8}$/i.test(colorNombre)) {
    const rawColores = item.pro_colores_disponibles || item.colores_disponibles;
    let lista = [];
    if (Array.isArray(rawColores)) lista = rawColores;
    else if (typeof rawColores === "string" && rawColores.trim()) {
      try {
        const parsed = JSON.parse(rawColores);
        if (Array.isArray(parsed)) lista = parsed;
      } catch {
        /* ignore */
      }
    }
    const hexNorm = colorHex.replace(/^#/, "").toLowerCase();
    const found = lista.find((c) => {
      const h = String(c?.hex || "")
        .replace(/^#/, "")
        .toLowerCase();
      return hexNorm && h === hexNorm;
    });
    if (found?.nombre) colorNombre = String(found.nombre).trim();
  }
  if (!colorNombre && colorHex && !/^#?[0-9a-f]{3,8}$/i.test(colorHex)) {
    colorNombre = colorHex;
  }

  const codigo = String(item.codigo_producto || item.id_producto || "").trim();

  let medidas = String(item.pro_medidas || item.medidas || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Solo la talla elegida en el pedido (nunca el catálogo completo S, M, L…)
  if (!medidas && talla) medidas = talla;
  // Si por error llegó una lista "S, M, L" y hay talla pedida, usar solo la pedida
  if (talla && medidas.includes(",") && medidas.split(",").some((m) => m.trim().toUpperCase() === talla.toUpperCase())) {
    medidas = talla;
  }
  // Si parece lista de catálogo sin talla pedida, no inventar medida
  if (!talla && /,/.test(medidas) && /^(?:\s*[A-Za-z0-9\/\-]+\s*,)+\s*[A-Za-z0-9\/\-]+\s*$/.test(medidas)) {
    medidas = "";
  }

  const precio = Number(item.pro_precio || 0);
  const cantidad = Number(item.pro_cantidad || 0);
  const totalLinea =
    item.pro_total != null && item.pro_total !== ""
      ? Number(item.pro_total)
      : precio * cantidad;
  const imagenRaw = item.pro_url_imagen_rel || item.pro_url_imagen || item.url_imagen || "";
  const imagenAbs = String(item.pro_url_imagen || "").trim();
  return {
    nombre: nombre || "Producto",
    talla,
    colorHex: /^#?[0-9a-f]{3,8}$/i.test(colorHex)
      ? (colorHex.startsWith("#") ? colorHex : `#${colorHex}`)
      : colorHex,
    colorNombre: colorNombre || null,
    codigo,
    medidas,
    precio,
    cantidad,
    totalLinea,
    imagen: String(imagenRaw || "").trim() || null,
    imagenAbs: /^https?:\/\//i.test(imagenAbs) ? imagenAbs : imgUrl(imagenAbs),
  };
}

function labelEstado(estado) {
  const list = EstadoDeEntrega();
  const found = list.find((e) => Number(e.Valor) === Number(estado));
  return found?.Descripcion || "—";
}

/**
 * Modal de orden de almacén: detalle del pedido + productos/características + PDF.
 */
export default function PedidosPickingModal({
  open,
  onClose,
  loading = false,
  listarDetalle = [],
}) {
  const sheetRef = useRef(null);

  const pedido = listarDetalle?.[0] || {};
  const lineas = useMemo(
    () => (Array.isArray(listarDetalle) ? listarDetalle.map(parseLinea) : []),
    [listarDetalle]
  );

  const totalUnidades = lineas.reduce((acc, l) => acc + l.cantidad, 0);
  const subtotal = Number(pedido.pro_total || 0);
  const descuento =
    Number(pedido.pro_descuento || 0) + Number(pedido.pro_descuento_cupon || 0);
  const igv = Number(pedido.pro_igv || 0);
  const costoEnvio = Number(pedido.pro_costo_envio || 0);
  const total = subtotal - descuento + igv + costoEnvio;

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <PrintStyles />
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth="lg"
        fullWidth
        disableEnforceFocus
        PaperProps={{
          sx: {
            borderRadius: "14px",
            overflow: "hidden",
            maxHeight: "92vh",
          },
        }}
      >
        <ModalHeader className="no-print">
          <Box display="flex" alignItems="center" gap={1.25}>
            <InventoryIcon sx={{ fontSize: 22 }} />
            <Typography variant="subtitle1" fontWeight={700}>
              Orden de almacén / picking
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClose} sx={{ color: "#fff" }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </ModalHeader>

        <DialogContent sx={{ p: 0, bgcolor: "#eef2f7" }}>
          {loading ? (
            <Box
              display="flex"
              justifyContent="center"
              alignItems="center"
              minHeight={280}
              gap={1.5}
            >
              <CircularProgress size={28} />
              <Typography color="text.secondary">
                Cargando detalle del pedido…
              </Typography>
            </Box>
          ) : (
            <DocSheet id="orden-almacen-pdf" ref={sheetRef}>
              {/* Encabezado documento */}
              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="flex-start"
                flexWrap="wrap"
                gap={2}
                mb={2}
              >
                <Box display="flex" alignItems="center" gap={1.5}>
                  <Box
                    component="img"
                    src={appLogoUrl()}
                    alt="Logo"
                    sx={{ maxHeight: 52, maxWidth: 120, objectFit: "contain" }}
                  />
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 800,
                        fontSize: 18,
                        letterSpacing: "0.04em",
                        textTransform: "uppercase",
                        color: "#121a36",
                      }}
                    >
                      Orden de preparación
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Documento para almacén — preparar y verificar productos
                    </Typography>
                  </Box>
                </Box>
                <Box textAlign={{ xs: "left", sm: "right" }}>
                  <Typography
                    sx={{ fontWeight: 800, fontSize: 15, color: "#121a36" }}
                  >
                    PEDIDO Nº: {pedido.codigo_pedido || "—"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    ID interno: #{pedido.id_pedido || "—"}
                  </Typography>
                  <Chip
                    size="small"
                    label={labelEstado(pedido.estado)}
                    sx={{
                      mt: 0.75,
                      fontWeight: 600,
                      bgcolor: "#fff3e0",
                      color: "#e65100",
                    }}
                  />
                </Box>
              </Box>

              <Divider sx={{ mb: 2 }} />

              <MetaGrid>
                <MetaBlock>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      color: "#121a36",
                      textTransform: "uppercase",
                    }}
                  >
                    Datos del pedido
                  </Typography>
                  <Box mt={1} display="flex" flexDirection="column" gap={0.75}>
                    <Box display="flex" alignItems="center" gap={0.75}>
                      <CalendarTodayIcon sx={{ fontSize: 16, color: "#64748b" }} />
                      <Typography variant="body2">
                        Fecha:{" "}
                        <strong>{pedido.created_at || "—"}</strong>
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={0.75}>
                      <LocalShippingIcon sx={{ fontSize: 16, color: "#64748b" }} />
                      <Typography variant="body2">
                        Ítems / unidades:{" "}
                        <strong>
                          {lineas.length} / {totalUnidades}
                        </strong>
                      </Typography>
                    </Box>
                    {pedido.nombre_repartidor_asignado ? (
                      <Box display="flex" alignItems="center" gap={0.75}>
                        <PersonIcon sx={{ fontSize: 16, color: "#64748b" }} />
                        <Typography variant="body2">
                          Asignado:{" "}
                          <strong>{pedido.nombre_repartidor_asignado}</strong>
                        </Typography>
                      </Box>
                    ) : null}
                  </Box>
                </MetaBlock>

                <MetaBlock>
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      color: "#121a36",
                      textTransform: "uppercase",
                    }}
                  >
                    Cliente y entrega
                  </Typography>
                  <Box mt={1} display="flex" flexDirection="column" gap={0.75}>
                    <Box display="flex" alignItems="center" gap={0.75}>
                      <PersonIcon sx={{ fontSize: 16, color: "#64748b" }} />
                      <Typography variant="body2">
                        <strong>{pedido.cliente_nombre || "—"}</strong>
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="flex-start" gap={0.75}>
                      <PhoneIcon sx={{ fontSize: 16, color: "#64748b", mt: 0.2 }} />
                      <Typography variant="body2">
                        {pedido.direccion_envio_telefono || "—"}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="flex-start" gap={0.75}>
                      <LocationOnIcon
                        sx={{ fontSize: 16, color: "#64748b", mt: 0.2 }}
                      />
                      <Typography variant="body2">
                        {[
                          pedido.direccion_envio_ubicacion,
                          pedido.direccion_envio_distrito,
                          pedido.direccion_envio_provincia,
                          pedido.direccion_envio_ciudad,
                        ]
                          .filter(Boolean)
                          .join(" · ") || "Por confirmar"}
                      </Typography>
                    </Box>
                  </Box>
                </MetaBlock>
              </MetaGrid>

              <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                mb={1}
              >
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: "#121a36",
                    fontSize: 14,
                  }}
                >
                  Productos a preparar
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Total líneas: {lineas.length}
                </Typography>
              </Box>

              <Box sx={{ overflowX: "auto" }}>
                <ProductsTable>
                  <thead>
                    <tr>
                      <th style={{ width: 36 }}>#</th>
                      <th style={{ width: 200 }}>Producto</th>
                      <th>Características</th>
                      <th style={{ width: 90, textAlign: "right" }}>
                        P. unit.
                      </th>
                      <th style={{ width: 70, textAlign: "center" }}>Cant.</th>
                      <th style={{ width: 90, textAlign: "right" }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineas.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: "center", padding: 24 }}>
                          Sin productos en este pedido.
                        </td>
                      </tr>
                    ) : (
                      lineas.map((linea, idx) => (
                        <tr key={`${linea.codigo}-${idx}`}>
                          <td>{idx + 1}</td>
                          <td>
                            <Box display="flex" alignItems="flex-start" gap={1.25}>
                              <ProductThumb
                                src={linea.imagen}
                                absoluteSrc={linea.imagenAbs}
                                alt={linea.nombre}
                              />
                              <Box minWidth={0}>
                                <ProductTitle>{linea.nombre}</ProductTitle>
                                {linea.codigo ? (
                                  <AttrLine>
                                    Código: <strong>{linea.codigo}</strong>
                                  </AttrLine>
                                ) : null}
                              </Box>
                            </Box>
                          </td>
                          <td>
                            {linea.medidas ? (
                              <AttrLine>
                                Medida: <strong>{linea.medidas}</strong>
                              </AttrLine>
                            ) : null}
                            {(linea.colorNombre || linea.colorHex) ? (
                              <AttrLine>
                                Color:{" "}
                                <strong
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 6,
                                  }}
                                >
                                  {linea.colorHex &&
                                  /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(linea.colorHex) ? (
                                    <span
                                      style={{
                                        width: 12,
                                        height: 12,
                                        borderRadius: 2,
                                        background: linea.colorHex,
                                        border: "1px solid #cbd5e1",
                                        display: "inline-block",
                                      }}
                                    />
                                  ) : null}
                                  {linea.colorNombre || linea.colorHex}
                                </strong>
                              </AttrLine>
                            ) : null}
                            {!linea.medidas &&
                            !linea.colorNombre &&
                            !linea.colorHex ? (
                              <AttrLine style={{ color: "#94a3b8" }}>
                                Sin características registradas
                              </AttrLine>
                            ) : null}
                          </td>
                          <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                            S/ {linea.precio.toFixed(2)}
                          </td>
                          <td style={{ textAlign: "center", fontWeight: 700 }}>
                            {linea.cantidad}
                          </td>
                          <td
                            style={{
                              textAlign: "right",
                              fontWeight: 700,
                              whiteSpace: "nowrap",
                            }}
                          >
                            S/ {linea.totalLinea.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </ProductsTable>
              </Box>

              <Box
                display="flex"
                justifyContent="flex-end"
                mt={2.5}
              >
                <Box
                  sx={{
                    minWidth: 240,
                    border: "1px solid #e5e7eb",
                    borderRadius: 2,
                    p: 1.5,
                    bgcolor: "#f8fafc",
                  }}
                >
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography variant="body2">Subtotal</Typography>
                    <Typography variant="body2">
                      S/ {subtotal.toFixed(2)}
                    </Typography>
                  </Box>
                  {descuento > 0 && (
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="body2">Descuento</Typography>
                      <Typography variant="body2">
                        - S/ {descuento.toFixed(2)}
                      </Typography>
                    </Box>
                  )}
                  {igv > 0 && (
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="body2">IGV</Typography>
                      <Typography variant="body2">
                        S/ {igv.toFixed(2)}
                      </Typography>
                    </Box>
                  )}
                  {costoEnvio > 0 && (
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="body2">Envío</Typography>
                      <Typography variant="body2">
                        S/ {costoEnvio.toFixed(2)}
                      </Typography>
                    </Box>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="space-between">
                    <Typography fontWeight={800}>Total</Typography>
                    <Typography fontWeight={800} color="#121a36">
                      S/ {total.toFixed(2)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box
                mt={3}
                pt={1.5}
                borderTop="1px dashed #cbd5e1"
                display="flex"
                justifyContent="space-between"
                flexWrap="wrap"
                gap={2}
              >
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Preparado por: ______________________
                  </Typography>
                  <br />
                  <Typography variant="caption" color="text.secondary">
                    Fecha / hora: ______________________
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Verificado por: ______________________
                  </Typography>
                </Box>
              </Box>
            </DocSheet>
          )}
        </DialogContent>

        <DialogActions
          className="no-print"
          sx={{
            p: 2,
            gap: 1,
            borderTop: "1px solid #e0e0e0",
            backgroundColor: "#fafafa",
          }}
        >
          <Button
            variant="outlined"
            onClick={onClose}
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 600,
              color: "#666",
              borderColor: "#ddd",
            }}
          >
            Cerrar
          </Button>
          <Button
            variant="contained"
            startIcon={<PictureAsPdfIcon />}
            onClick={handlePrint}
            disabled={loading || lineas.length === 0}
            sx={{
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 600,
              background: "linear-gradient(135deg, #121a36 0%, #1f2a52 100%)",
              boxShadow: "0 4px 12px rgba(18,26,54, 0.3)",
              "&:hover": {
                boxShadow: "0 6px 16px rgba(18,26,54, 0.4)",
              },
            }}
          >
            Generar PDF
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
