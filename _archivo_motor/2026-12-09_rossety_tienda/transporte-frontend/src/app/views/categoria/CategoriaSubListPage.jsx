import React, { useEffect, useState, useCallback, useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import Chip from "@mui/material/Chip";
import Collapse from "@mui/material/Collapse";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import SubdirectoryArrowRightIcon from "@mui/icons-material/SubdirectoryArrowRight";
import { listar_obtener } from "../../api/producto_categoria_sub.api";
import { handleErrorMessages, toastSuccess } from "../../components/notify-messages";
import { useIntl } from "react-intl";

const CategoriaSubListPage = ({
  datosSubCategorias,
  registrarSubCategoria,
  actualizarSubCategoria,
  eliminarSubCategoria,
}) => {
  const intl = useIntl();
  const { id_producto_categoria } = datosSubCategorias;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Add new row ──
  const [addOpen, setAddOpen] = useState(false);
  const [addValue, setAddValue] = useState("");
  const [addSaving, setAddSaving] = useState(false);
  const addRef = useRef(null);

  // ── Edit row ──
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const editRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listar_obtener({ id_producto_categoria });
      setItems(data || []);
    } catch (_) {}
    finally { setLoading(false); }
  }, [id_producto_categoria]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (addOpen && addRef.current) addRef.current.focus();
  }, [addOpen]);

  useEffect(() => {
    if (editingId !== null && editRef.current) editRef.current.focus();
  }, [editingId]);

  // ── Add ──
  const handleAdd = useCallback(async () => {
    const nombre = addValue.trim();
    if (!nombre) return;
    setAddSaving(true);
    try {
      await registrarSubCategoria({ id_producto_categoria, nombre, Activo: "S" });
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.MENSAJE.REGISTRO" }));
      setAddValue("");
      setAddOpen(false);
      fetchData();
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setAddSaving(false);
    }
  }, [addValue, id_producto_categoria, registrarSubCategoria, fetchData, intl]);

  const handleAddKeyDown = (e) => {
    if (e.key === "Enter") handleAdd();
    if (e.key === "Escape") { setAddOpen(false); setAddValue(""); }
  };

  // ── Edit ──
  const startEdit = useCallback((item) => {
    setEditingId(item.id_producto_categoria_sub);
    setEditValue(item.nombre);
  }, []);

  const handleEdit = useCallback(async (item) => {
    const nombre = editValue.trim();
    if (!nombre) return;
    setEditSaving(true);
    try {
      await actualizarSubCategoria({ ...item, id_producto_categoria_sub: item.id_producto_categoria_sub, nombre, Activo: "S" });
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.MENSAJE.ACTUALIZADO" }));
      setEditingId(null);
      fetchData();
    } catch (err) {
      handleErrorMessages("Error", err);
    } finally {
      setEditSaving(false);
    }
  }, [editValue, actualizarSubCategoria, fetchData, intl]);

  const handleEditKeyDown = (e, item) => {
    if (e.key === "Enter") handleEdit(item);
    if (e.key === "Escape") setEditingId(null);
  };

  // ── Delete ──
  const handleDelete = useCallback(async (item) => {
    try {
      await eliminarSubCategoria(item);
      toastSuccess(intl.formatMessage({ id: "COMMON.ACTION.DELETE" }));
      fetchData();
    } catch (err) {
      handleErrorMessages("Error", err);
    }
  }, [eliminarSubCategoria, fetchData, intl]);

  return (
    <Box>
      {/* ── Header bar ── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
          <SubdirectoryArrowRightIcon sx={{ fontSize: 18, color: "text.secondary" }} />
          <Typography variant="body2" fontWeight={700} color="text.secondary" sx={{ textTransform: "uppercase", letterSpacing: 0.5, fontSize: "0.7rem" }}>
            Subcategorías
          </Typography>
          <Chip
            label={items.length}
            size="small"
            sx={{ height: 18, fontSize: "10px", fontWeight: 700 }}
          />
        </Box>
        {!addOpen && (
          <Button
            size="small"
            startIcon={<AddIcon />}
            onClick={() => { setAddOpen(true); setAddValue(""); }}
            variant="outlined"
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontSize: "0.75rem",
              py: 0.4,
              px: 1.2,
            }}
          >
            Agregar
          </Button>
        )}
      </Box>

      {/* ── Add form ── */}
      <Collapse in={addOpen}>
        <Box
          sx={{
            display: "flex",
            gap: 1,
            mb: 1.5,
            p: 1.5,
            borderRadius: "10px",
            border: "1px dashed",
            borderColor: "primary.main",
            bgcolor: "rgba(25,118,210,0.03)",
          }}
        >
          <TextField
            inputRef={addRef}
            size="small"
            placeholder="Nombre de subcategoría"
            value={addValue}
            onChange={(e) => setAddValue(e.target.value)}
            onKeyDown={handleAddKeyDown}
            fullWidth
            sx={{ "& .MuiOutlinedInput-root": { borderRadius: "8px", fontSize: "0.85rem" } }}
          />
          <Tooltip title="Guardar (Enter)">
            <IconButton
              size="small"
              color="primary"
              onClick={handleAdd}
              disabled={addSaving || !addValue.trim()}
            >
              {addSaving ? <CircularProgress size={16} /> : <CheckIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Cancelar (Esc)">
            <IconButton
              size="small"
              onClick={() => { setAddOpen(false); setAddValue(""); }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Box>
      </Collapse>

      {/* ── List ── */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={28} />
        </Box>
      ) : items.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4, color: "text.disabled" }}>
          <SubdirectoryArrowRightIcon sx={{ fontSize: 36, opacity: 0.2 }} />
          <Typography variant="body2" sx={{ mt: 1, fontSize: "0.8rem" }}>
            Sin subcategorías — agrega la primera
          </Typography>
        </Box>
      ) : (
        <List disablePadding sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
          {items.map((item, idx) => (
            <ListItem
              key={item.id_producto_categoria_sub}
              disablePadding
              sx={{
                borderRadius: "10px",
                border: "1px solid",
                borderColor: editingId === item.id_producto_categoria_sub ? "primary.main" : "divider",
                bgcolor: editingId === item.id_producto_categoria_sub ? "rgba(25,118,210,0.04)" : "background.paper",
                px: 1.5,
                py: 0.75,
                transition: "all 0.15s ease",
                "&:hover": { borderColor: "primary.light", bgcolor: "action.hover" },
              }}
            >
              <Box
                sx={{ display: "flex", alignItems: "center", gap: 1, width: "100%" }}
              >
                {/* Index badge */}
                <Typography
                  variant="caption"
                  sx={{
                    minWidth: 22,
                    height: 22,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "10px",
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {idx + 1}
                </Typography>

                {/* Name or edit field */}
                {editingId === item.id_producto_categoria_sub ? (
                  <TextField
                    inputRef={editRef}
                    size="small"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => handleEditKeyDown(e, item)}
                    fullWidth
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "6px",
                        fontSize: "0.82rem",
                        height: 30,
                      },
                      "& .MuiOutlinedInput-input": { py: 0.4, px: 1 },
                    }}
                  />
                ) : (
                  <Typography
                    variant="body2"
                    sx={{ flex: 1, fontSize: "0.82rem", fontWeight: 500 }}
                    noWrap
                  >
                    {item.nombre}
                  </Typography>
                )}

                {/* Actions */}
                <Box sx={{ display: "flex", gap: 0.25, flexShrink: 0 }}>
                  {editingId === item.id_producto_categoria_sub ? (
                    <>
                      <Tooltip title="Guardar (Enter)">
                        <IconButton
                          size="small"
                          color="primary"
                          onClick={() => handleEdit(item)}
                          disabled={editSaving || !editValue.trim()}
                        >
                          {editSaving ? (
                            <CircularProgress size={14} />
                          ) : (
                            <CheckIcon sx={{ fontSize: 16 }} />
                          )}
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Cancelar (Esc)">
                        <IconButton
                          size="small"
                          onClick={() => setEditingId(null)}
                        >
                          <CloseIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </>
                  ) : (
                    <>
                      <Tooltip title="Editar">
                        <IconButton
                          size="small"
                          onClick={() => startEdit(item)}
                          sx={{ color: "primary.main", opacity: 0.7, "&:hover": { opacity: 1 } }}
                        >
                          <EditIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Eliminar">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(item)}
                          sx={{ opacity: 0.7, "&:hover": { opacity: 1 } }}
                        >
                          <DeleteIcon sx={{ fontSize: 15 }} />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Box>
              </Box>
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  );
};

export default CategoriaSubListPage;
