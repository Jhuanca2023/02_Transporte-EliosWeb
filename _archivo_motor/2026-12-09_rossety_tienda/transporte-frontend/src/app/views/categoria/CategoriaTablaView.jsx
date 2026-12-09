import React from "react";
import {
  Box, Typography, Chip, IconButton, Tooltip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";
import CategoryIcon from "@mui/icons-material/Category";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import { authJWTConfig } from "app/authJWTConfig";

const DomainBackend = `${(authJWTConfig.domain || "").replace(/\/$/, "")}/`;

const C = {
  dark: "#1e293b",
  accent: "#c0392b",
  border: "#e2e8f0",
  muted: "#94a3b8",
  head: "#f8fafc",
};

function imgSrc(path) {
  if (!path) return null;
  if (String(path).startsWith("http") || String(path).startsWith("blob")) return path;
  return DomainBackend + String(path).replace(/^\//, "");
}

/**
 * Vista tabla de categorías (mismo criterio que ProductoTablaView).
 */
export default function CategoriaTablaView({
  categorias = [],
  onEdit,
  onDelete,
  activeId = null,
}) {
  return (
    <Paper elevation={0} sx={{
      borderRadius: 0, border: "none", overflow: "hidden", bgcolor: "#fff",
    }}>
      <Box sx={{
        px: 2.5, py: 1.5, bgcolor: C.head, borderBottom: `1px solid ${C.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1,
      }}>
        <Typography sx={{
          fontSize: "0.72rem", fontWeight: 800, color: C.dark,
          textTransform: "uppercase", letterSpacing: 0.5,
        }}>
          Lista de categorías — vista tabla
        </Typography>
        <Typography sx={{ fontSize: "0.72rem", color: C.muted }}>
          {categorias.length} categoría{categorias.length === 1 ? "" : "s"}
        </Typography>
      </Box>

      {!categorias.length ? (
        <Box sx={{ textAlign: "center", py: 8, color: C.muted }}>
          <CategoryIcon sx={{ fontSize: 48, opacity: 0.3, mb: 1 }} />
          <Typography>No hay categorías registradas</Typography>
        </Box>
      ) : (
        <TableContainer sx={{ maxHeight: "68vh", width: "100%" }}>
          <Table
            stickyHeader
            size="small"
            sx={{
              width: "100%",
              tableLayout: "fixed",
              minWidth: 640, // evita que la columna Categoría (auto) quede en 0 en pantallas angostas
              // El tema global deja la primera celda sin padding y corta la miniatura
              "& th:first-of-type, & td:first-of-type": { pl: 2 },
            }}
          >
            <TableHead>
              <TableRow>
                {[
                  { id: "img", label: "Imagen", w: "80px" },
                  { id: "nombre", label: "Categoría", w: "auto" },
                  { id: "inicio", label: "Inicio", w: "120px" },
                  { id: "activo", label: "Activo", w: "120px" },
                  { id: "acciones", label: "Acciones", w: "110px", align: "right" },
                ].map((col) => (
                  <TableCell
                    key={col.id}
                    align={col.align || "left"}
                    sx={{
                      width: col.w,
                      bgcolor: C.head, color: C.dark, fontWeight: 800,
                      fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: 0.4,
                      borderBottom: `2px solid ${C.border}`, whiteSpace: "nowrap",
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {categorias.map((cat) => {
                const img = imgSrc(cat.url_imagen);
                const activo = String(cat.Activo || cat.activo || "S").toUpperCase() === "S";
                const enInicio = cat.mostrar_panel_principal === "S";
                const isActive = activeId != null
                  && String(activeId) === String(cat.id_producto_categoria);

                return (
                  <TableRow
                    key={cat.id_producto_categoria}
                    hover
                    selected={isActive}
                    sx={{
                      "&:hover": { bgcolor: "rgba(192,57,43,0.04)" },
                      "&.Mui-selected": { bgcolor: "rgba(37,99,235,0.06)" },
                      "& td": { borderColor: C.border, py: 1.1 },
                    }}
                  >
                    <TableCell>
                      <Avatar
                        variant="rounded"
                        src={img || undefined}
                        alt={cat.nombre}
                        onClick={() => onEdit?.(cat)}
                        sx={{
                          width: 48, height: 48, bgcolor: "#f1f5f9", cursor: "pointer",
                          border: `1px solid ${C.border}`,
                          "& img": { objectFit: "cover" },
                        }}
                      >
                        <ImageOutlinedIcon sx={{ color: C.muted, fontSize: 22 }} />
                      </Avatar>
                    </TableCell>

                    <TableCell sx={{ overflow: "hidden" }}>
                      <Typography
                        onClick={() => onEdit?.(cat)}
                        title={cat.nombre}
                        sx={{
                          fontWeight: 700, fontSize: "0.84rem", color: C.dark, cursor: "pointer",
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                          textTransform: "uppercase", letterSpacing: 0.4,
                          "&:hover": { color: C.accent },
                        }}
                      >
                        {cat.nombre || "—"}
                      </Typography>
                      <Typography sx={{ fontSize: "0.68rem", color: C.muted, mt: 0.2 }}>
                        ID #{cat.id_producto_categoria}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      {enInicio ? (
                        <Chip
                          icon={<HomeOutlinedIcon sx={{ fontSize: "14px !important" }} />}
                          label="Inicio"
                          size="small"
                          sx={{
                            height: 22, fontSize: "0.68rem", fontWeight: 700,
                            bgcolor: "rgba(37,99,235,0.12)", color: "#1d4ed8",
                          }}
                        />
                      ) : (
                        <Typography sx={{ fontSize: "0.75rem", color: C.muted }}>—</Typography>
                      )}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={activo ? "Activo" : "Inactivo"}
                        size="small"
                        sx={{
                          height: 22, fontSize: "0.68rem", fontWeight: 700,
                          bgcolor: activo ? "rgba(22,163,74,0.12)" : "rgba(148,163,184,0.2)",
                          color: activo ? "#15803d" : "#64748b",
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 0.5 }}>
                        <Tooltip title="Editar">
                          <IconButton
                            size="small"
                            onClick={() => onEdit?.(cat)}
                            sx={{ color: "#2563eb" }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Eliminar">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => onDelete?.(cat)}
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
}
