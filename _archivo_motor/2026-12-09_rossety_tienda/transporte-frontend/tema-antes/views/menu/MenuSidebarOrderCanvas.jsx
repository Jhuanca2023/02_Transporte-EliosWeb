import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Chip,
  Tooltip,
  CircularProgress,
  IconButton,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import { alpha } from "@mui/material/styles";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import MenuIcon from "@mui/icons-material/Menu";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import MenuSidebarIcon from "./MenuSidebarIcon";

export const menuOrdenItemKey = (it) => (
  it?.tipo === "modulo" ? `m-${it.id_modulo}` : `n-${it.id_menu}`
);

export function patchMenuOrdenTree(nodes, key, patch) {
  return (nodes || []).map((n) => {
    const hit = menuOrdenItemKey(n) === key;
    const next = hit ? { ...n, ...patch } : n;
    return { ...next, hijos: patchMenuOrdenTree(next.hijos || [], key, patch) };
  });
}

export function removeMenuOrdenNode(nodes, key) {
  const { nodes: next } = removeNode(nodes, key);
  return recountTree(next);
}

function countHijos(hijos) {
  return (hijos || []).reduce((acc, h) => acc + 1 + countHijos(h.hijos), 0);
}

function recountTree(nodes) {
  return (nodes || []).map((n) => {
    const hijos = recountTree(n.hijos || []);
    return { ...n, hijos, hijos_count: countHijos(hijos) };
  });
}

function collectDescendantKeys(node, acc = new Set()) {
  (node?.hijos || []).forEach((h) => {
    acc.add(menuOrdenItemKey(h));
    collectDescendantKeys(h, acc);
  });
  return acc;
}

function removeNode(nodes, key) {
  const next = [];
  let removed = null;
  let fromParentKey = null;
  let fromIndex = -1;

  (nodes || []).forEach((n, i) => {
    if (menuOrdenItemKey(n) === key) {
      removed = n;
      fromIndex = i;
      return;
    }
    const childRes = removeNode(n.hijos || [], key);
    if (childRes.removed) {
      removed = childRes.removed;
      fromParentKey = childRes.fromParentKey ?? menuOrdenItemKey(n);
      fromIndex = childRes.fromIndex;
    }
    next.push({ ...n, hijos: childRes.nodes });
  });

  return { nodes: next, removed, fromParentKey, fromIndex };
}

function insertAt(nodes, parentKey, index, node) {
  if (parentKey == null) {
    const next = [...nodes];
    const safe = Math.max(0, Math.min(index, next.length));
    next.splice(safe, 0, node);
    return next;
  }
  return nodes.map((n) => {
    if (menuOrdenItemKey(n) === parentKey) {
      const hijos = [...(n.hijos || [])];
      const safe = Math.max(0, Math.min(index, hijos.length));
      hijos.splice(safe, 0, node);
      return { ...n, hijos };
    }
    return { ...n, hijos: insertAt(n.hijos || [], parentKey, index, node) };
  });
}

function findNode(nodes, key) {
  for (const n of nodes || []) {
    if (menuOrdenItemKey(n) === key) return n;
    const found = findNode(n.hijos || [], key);
    if (found) return found;
  }
  return null;
}

function applyParentMeta(node, parent) {
  if (node.tipo === "modulo") {
    return {
      ...node,
      id_menu_padre: null,
      hijos: (node.hijos || []).map((h) => applyParentMeta(h, node)),
    };
  }

  let next;
  if (!parent) {
    next = { ...node, tipo: "menu", id_modulo: null, id_menu_padre: null };
  } else if (parent.tipo === "modulo") {
    next = { ...node, tipo: "menu", id_modulo: parent.id_modulo, id_menu_padre: null };
  } else {
    next = {
      ...node,
      tipo: "menu",
      id_modulo: parent.id_modulo ?? null,
      id_menu_padre: parent.id_menu,
    };
  }

  next.hijos = (node.hijos || []).map((h) => applyParentMeta(h, next));
  return next;
}

function flattenMenus(nodes, acc = []) {
  (nodes || []).forEach((n, i) => {
    if (n.tipo === "menu") {
      acc.push({
        id_menu: n.id_menu,
        id_menu_padre: n.id_menu_padre ?? null,
        id_modulo: n.id_modulo ?? null,
        orden: i,
      });
    }
    flattenMenus(n.hijos || [], acc);
  });
  return acc;
}

function buildRootItems(nodes) {
  return (nodes || []).map((it, i) => ({
    tipo: it.tipo,
    id_menu: it.id_menu ?? undefined,
    id_modulo: it.id_modulo ?? undefined,
    orden: i,
    nombre_sidebar: (it.nombre || "").trim() || undefined,
    icon_sidebar: (it.icon || "").trim() || undefined,
  }));
}

export function buildMenuOrdenPayload(tree) {
  const counted = recountTree(tree);
  return {
    items: buildRootItems(counted),
    menus: flattenMenus(counted),
    tree: counted,
  };
}

function zoneFromEvent(e, canInside) {
  const rect = e.currentTarget.getBoundingClientRect();
  const h = rect.height || 1;
  const ratio = (e.clientY - rect.top) / h;
  if (canInside) {
    if (ratio < 0.28) return "before";
    if (ratio > 0.72) return "after";
    return "inside";
  }
  return ratio < 0.5 ? "before" : "after";
}

function rowSx(isDragOver, isDragging, zone) {
  const inside = isDragOver && zone === "inside";
  const edge = isDragOver && (zone === "before" || zone === "after");
  return {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 1,
    px: 1.25,
    py: 1,
    mb: 0.75,
    borderRadius: 2,
    border: "1px solid",
    borderColor: inside ? "#f97316" : "rgba(255,255,255,0.14)",
    bgcolor: isDragging
      ? "rgba(249,115,22,0.12)"
      : inside
        ? "rgba(249,115,22,0.16)"
        : "rgba(255,255,255,0.06)",
    boxShadow: inside ? "0 0 0 1px rgba(249,115,22,0.45)" : "none",
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
    transition: "box-shadow 0.12s, border-color 0.12s, opacity 0.12s, background-color 0.12s",
    "&:active": { cursor: "grabbing" },
    "&:hover": {
      bgcolor: inside ? "rgba(249,115,22,0.16)" : "rgba(255,255,255,0.09)",
      borderColor: inside ? "#f97316" : "rgba(255,255,255,0.22)",
    },
    "&::before": edge && zone === "before" ? {
      content: '""',
      position: "absolute",
      left: 8,
      right: 8,
      top: -3,
      height: 3,
      borderRadius: 2,
      bgcolor: "#f97316",
      boxShadow: "0 0 8px rgba(249,115,22,0.8)",
      pointerEvents: "none",
    } : undefined,
    "&::after": edge && zone === "after" ? {
      content: '""',
      position: "absolute",
      left: 8,
      right: 8,
      bottom: -3,
      height: 3,
      borderRadius: 2,
      bgcolor: "#f97316",
      boxShadow: "0 0 8px rgba(249,115,22,0.8)",
      pointerEvents: "none",
    } : undefined,
  };
}

function TreeRow({
  item,
  depth,
  parentKey,
  index,
  siblingsCount,
  dragKey,
  dropHint,
  collapsed,
  onToggle,
  onDragStart,
  onDragOverRow,
  onDropRow,
  onDragEnd,
  onEditItem,
  onDeleteItem,
  resolveDisplayItem,
  saving = false,
}) {
  const key = menuOrdenItemKey(item);
  const display = resolveDisplayItem(item);
  const esModulo = display.tipo === "modulo";
  const hijos = item.hijos || [];
  const hasKids = hijos.length > 0;
  const isCollapsed = collapsed.has(key);
  const isDragging = dragKey === key;
  const isDragOver = dropHint?.key === key;
  const zone = isDragOver ? dropHint.zone : null;
  const iconValue = display.icon ?? display.Icon ?? null;
  const titulo = (display.nombre || "").trim()
    || (esModulo ? `Módulo #${display.id_modulo}` : `Menú #${display.id_menu}`);
  const subtitulo = esModulo
    ? (display.hijos_count > 0 ? `${display.hijos_count} submenú(s)` : "Módulo sin submenús")
    : (display.hijos_count > 0 ? `${display.hijos_count} subnivel(es)` : "Enlace en sidebar");

  return (
    <Box sx={{ pl: depth === 0 ? 0 : 1.25 }}>
      <Box
        draggable={!saving}
        onDragStart={(e) => {
          if (saving) {
            e.preventDefault();
            return;
          }
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", key);
          onDragStart(key);
        }}
        onDragOver={(e) => {
          e.dataTransfer.dropEffect = "move";
          onDragOverRow(e, item, parentKey, index, siblingsCount);
        }}
        onDrop={(e) => onDropRow(e, item, parentKey, index, siblingsCount)}
        onDragEnd={onDragEnd}
        sx={{
          ...rowSx(isDragOver, isDragging, zone),
          ml: depth * 1.5,
        }}
      >
        {hasKids ? (
          <IconButton
            size="small"
            draggable={false}
            aria-label={isCollapsed ? "Expandir" : "Contraer"}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggle(key);
            }}
            sx={{ color: "rgba(255,255,255,0.55)", p: 0.25, flexShrink: 0 }}
          >
            {isCollapsed ? <ChevronRightIcon sx={{ fontSize: 18 }} /> : <ExpandMoreIcon sx={{ fontSize: 18 }} />}
          </IconButton>
        ) : (
          <Box sx={{ width: 26, flexShrink: 0 }} />
        )}
        <Tooltip title="Arrastrar al mismo nivel o a otro padre">
          <DragIndicatorIcon sx={{ color: "rgba(255,255,255,0.45)", fontSize: 20, flexShrink: 0 }} />
        </Tooltip>
        <Chip
          size="small"
          label={index + 1}
          sx={{
            height: 22,
            minWidth: 26,
            fontSize: "0.68rem",
            fontWeight: 700,
            bgcolor: "rgba(15,23,42,0.85)",
            color: "#e2e8f0",
            border: "1px solid rgba(255,255,255,0.12)",
            flexShrink: 0,
          }}
        />
        <MenuSidebarIcon icon={iconValue} esModulo={esModulo} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            fontWeight={700}
            sx={{ color: "#f8fafc", lineHeight: 1.35, fontSize: depth ? "0.84rem" : "0.9rem" }}
            noWrap
            title={titulo}
          >
            {titulo}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: "rgba(148,163,184,0.95)", fontSize: "0.66rem", display: "block" }}
            noWrap
          >
            {isDragOver && zone === "inside"
              ? (esModulo ? "Soltar dentro de este módulo" : "Soltar como submenú")
              : subtitulo}
          </Typography>
        </Box>
        {onEditItem && (
          <Tooltip title="Editar nombre">
            <IconButton
              size="small"
              draggable={false}
              aria-label="Editar nombre"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onEditItem(item);
              }}
              sx={{
                color: "rgba(255,255,255,0.45)",
                flexShrink: 0,
                "&:hover": { color: "#f97316", bgcolor: "rgba(249,115,22,0.12)" },
              }}
            >
              <EditOutlinedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}
        {onDeleteItem && (
          <Tooltip title={hasKids ? "Eliminar con todos los submenús" : "Eliminar"}>
            <IconButton
              size="small"
              draggable={false}
              aria-label="Eliminar"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDeleteItem(item);
              }}
              sx={{
                color: "rgba(255,255,255,0.4)",
                flexShrink: 0,
                "&:hover": { color: "#f87171", bgcolor: "rgba(248,113,113,0.12)" },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {hasKids && !isCollapsed && hijos.map((child, childIdx) => (
        <TreeRow
          key={menuOrdenItemKey(child)}
          item={child}
          depth={depth + 1}
          parentKey={key}
          index={childIdx}
          siblingsCount={hijos.length}
          dragKey={dragKey}
          dropHint={dropHint}
          collapsed={collapsed}
          onToggle={onToggle}
          onDragStart={onDragStart}
          onDragOverRow={onDragOverRow}
          onDropRow={onDropRow}
          onDragEnd={onDragEnd}
          onEditItem={onEditItem}
          onDeleteItem={onDeleteItem}
          resolveDisplayItem={resolveDisplayItem}
          saving={saving}
        />
      ))}
    </Box>
  );
}

/**
 * Lienzo drag & drop del sidebar: raíces, submenús recursivos, reparent y rename.
 */
export default function MenuSidebarOrderCanvas({
  items = [],
  loading = false,
  saving = false,
  rolNombre = null,
  autoSave = false,
  onReorder,
  onOrderChange,
  onEditItem,
  onDeleteItem,
  editingPreview = null,
  hintText = null,
  saveButtonLabel = "Guardar cambios",
}) {
  const [localItems, setLocalItems] = useState(items);
  const [isDirty, setIsDirty] = useState(false);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const dragKeyRef = useRef(null);
  const [dragKey, setDragKey] = useState(null);
  const [dropHint, setDropHint] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLocalItems(items);
    setIsDirty(false);
  }, [items]);

  const resolveDisplayItem = (item) => {
    if (!editingPreview?.key) return item;
    if (menuOrdenItemKey(item) !== editingPreview.key) return item;
    return {
      ...item,
      nombre: editingPreview.nombre ?? item.nombre,
      icon: editingPreview.icon ?? item.icon,
    };
  };

  const canDropInside = (dragged, target) => {
    if (!dragged || !target) return false;
    if (dragged.tipo === "modulo") return false;
    if (menuOrdenItemKey(dragged) === menuOrdenItemKey(target)) return false;
    if (collectDescendantKeys(dragged).has(menuOrdenItemKey(target))) return false;
    return target.tipo === "modulo" || target.tipo === "menu";
  };

  const handleDragStart = (key) => {
    dragKeyRef.current = key;
    setDragKey(key);
  };

  const handleDragOverRow = (e, target, parentKey, index, siblingsCount) => {
    e.preventDefault();
    e.stopPropagation();
    const fromKey = dragKeyRef.current;
    if (!fromKey) return;
    const dragged = findNode(localItems, fromKey);
    if (!dragged) return;
    if (dragged.tipo === "modulo" && parentKey != null) {
      setDropHint(null);
      return;
    }
    const insideOk = canDropInside(dragged, target);
    const zone = zoneFromEvent(e, insideOk);
    setDropHint({ key: menuOrdenItemKey(target), zone, parentKey, index, siblingsCount });
  };

  const commitTree = (next) => {
    const counted = recountTree(next);
    setLocalItems(counted);
    const payload = buildMenuOrdenPayload(counted);
    if (autoSave) {
      onReorder?.(payload);
    } else {
      setIsDirty(true);
      onOrderChange?.(counted);
    }
  };

  const handleDropRow = (e, target, parentKey, index, siblingsCount) => {
    e.preventDefault();
    e.stopPropagation();
    const fromKey = dragKeyRef.current;
    const hint = dropHint;
    dragKeyRef.current = null;
    setDragKey(null);
    setDropHint(null);
    if (!fromKey) return;

    const dragged = findNode(localItems, fromKey);
    if (!dragged) return;
    const targetKey = menuOrdenItemKey(target);
    if (fromKey === targetKey && hint?.zone !== "inside") return;

    const zone = hint?.key === targetKey ? hint.zone : zoneFromEvent(e, canDropInside(dragged, target));

    if (dragged.tipo === "modulo" && parentKey != null && zone !== "inside") {
      return;
    }
    if (zone === "inside" && !canDropInside(dragged, target)) return;
    if (collectDescendantKeys(dragged).has(targetKey)) return;

    let destParentKey = parentKey;
    let destIndex = index;
    if (zone === "inside") {
      destParentKey = targetKey;
      destIndex = (target.hijos || []).length;
    } else if (zone === "after") {
      destIndex = index + 1;
    }

    if (dragged.tipo === "modulo" && destParentKey != null) return;

    const removedRes = removeNode(localItems, fromKey);
    if (!removedRes.removed) return;

    if (removedRes.fromParentKey === destParentKey && removedRes.fromIndex < destIndex) {
      destIndex -= 1;
    }

    const destParent = destParentKey == null ? null : findNode(removedRes.nodes, destParentKey);
    if (destParentKey != null && !destParent) return;

    const moved = applyParentMeta(removedRes.removed, destParent);
    const next = insertAt(removedRes.nodes, destParentKey, destIndex, moved);
    commitTree(next);
  };

  const handleSaveOrder = () => {
    if (!isDirty || saving) return;
    onReorder?.(buildMenuOrdenPayload(localItems));
  };

  const handleDragEnd = () => {
    dragKeyRef.current = null;
    setDragKey(null);
    setDropHint(null);
  };

  const handleToggle = (key) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const busy = saving || deleting;

  const handleAskDelete = (item) => {
    if (busy || !onDeleteItem) return;
    setPendingDelete(item);
  };

  const handleCancelDelete = () => {
    if (deleting) return;
    setPendingDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || !onDeleteItem || deleting) return;
    setDeleting(true);
    try {
      await onDeleteItem(pendingDelete);
      const key = menuOrdenItemKey(pendingDelete);
      setLocalItems((prev) => removeMenuOrdenNode(prev, key));
      setPendingDelete(null);
    } catch {
      /* el padre ya notificó el error */
    } finally {
      setDeleting(false);
    }
  };

  const pendingDeleteCount = pendingDelete
    ? countHijos(pendingDelete.hijos || [])
    : 0;
  const pendingDeleteTitle = pendingDelete
    ? ((pendingDelete.nombre || "").trim()
      || (pendingDelete.tipo === "modulo"
        ? `Módulo #${pendingDelete.id_modulo}`
        : `Menú #${pendingDelete.id_menu}`))
    : "";

  const totalNodes = useMemo(() => countHijos(localItems), [localItems]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress size={36} />
      </Box>
    );
  }

  if (!localItems.length) {
    return (
      <Box sx={{ textAlign: "center", py: 6, color: "text.secondary" }}>
        <MenuIcon sx={{ fontSize: 48, opacity: 0.25, mb: 1 }} />
        <Typography>No hay ítems activos para ordenar en el sidebar</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
          {hintText || (
            <>
              Arrastre al mismo nivel para reordenar, o suelte en el centro de otro menú/módulo para mover el subárbol
              {rolNombre ? ` del rol «${rolNombre}»` : ""}.
              {autoSave
                ? " Los cambios se guardan al soltar y el sidebar se actualiza al instante."
                : ` Pulse «${saveButtonLabel}» cuando termine de ordenar.`}
            </>
          )}
        </Typography>
        {autoSave && saving && <Chip size="small" color="primary" label="Guardando…" sx={{ mt: 1 }} />}
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 1.5, sm: 2.5 },
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          maxWidth: 560,
          bgcolor: (t) => alpha(t.palette.grey[900], 0.92),
          backgroundImage: (t) =>
            `linear-gradient(180deg, ${alpha(t.palette.grey[800], 0.4)} 0%, ${alpha(t.palette.grey[900], 0.15)} 100%)`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            mb: 1.5,
            px: 1,
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: "grey.500",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            Vista previa — sidebar · {totalNodes} ítems
            {isDirty && !autoSave ? " · cambios sin guardar" : ""}
          </Typography>
          {!autoSave && (
            <Button
              variant="contained"
              size="small"
              startIcon={saving ? <CircularProgress size={14} color="inherit" /> : <SaveIcon />}
              onClick={handleSaveOrder}
              disabled={!isDirty || saving}
              sx={{
                flexShrink: 0,
                fontWeight: 700,
                bgcolor: isDirty ? "#f97316" : "rgba(255,255,255,0.12)",
                color: "#fff",
                "&:hover": { bgcolor: isDirty ? "#ea580c" : "rgba(255,255,255,0.18)" },
                "&.Mui-disabled": { color: "rgba(255,255,255,0.45)" },
              }}
            >
              {saving ? "Guardando…" : saveButtonLabel}
            </Button>
          )}
        </Box>

        {localItems.map((item, idx) => (
          <TreeRow
            key={menuOrdenItemKey(item)}
            item={item}
            depth={0}
            parentKey={null}
            index={idx}
            siblingsCount={localItems.length}
            dragKey={dragKey}
            dropHint={dropHint}
            collapsed={collapsed}
            onToggle={handleToggle}
            onDragStart={handleDragStart}
            onDragOverRow={handleDragOverRow}
            onDropRow={handleDropRow}
            onDragEnd={handleDragEnd}
            onEditItem={onEditItem}
            onDeleteItem={onDeleteItem ? handleAskDelete : undefined}
            resolveDisplayItem={resolveDisplayItem}
            saving={busy}
          />
        ))}
      </Paper>

      <Dialog open={!!pendingDelete} onClose={handleCancelDelete} maxWidth="xs" fullWidth>
        <DialogTitle>
          {pendingDelete?.tipo === "modulo" ? "Eliminar módulo" : "Eliminar menú"}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            {pendingDeleteCount > 0
              ? `¿Eliminar «${pendingDeleteTitle}» y sus ${pendingDeleteCount} submenú(s) de forma recursiva? Esta acción no se puede deshacer.`
              : `¿Eliminar «${pendingDeleteTitle}»? Esta acción no se puede deshacer.`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} disabled={deleting}>Cancelar</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleConfirmDelete}
            disabled={deleting}
            startIcon={deleting ? <CircularProgress size={14} color="inherit" /> : null}
          >
            {deleting ? "Eliminando…" : "Eliminar"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
