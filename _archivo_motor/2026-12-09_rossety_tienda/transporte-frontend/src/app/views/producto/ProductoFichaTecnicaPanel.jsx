import { useEffect, useState, forwardRef, useImperativeHandle, useRef } from "react";
import { Box, Typography, Button, CircularProgress, Tabs, Tab, Paper, Chip, Switch, FormControlLabel } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CmsTinyMceField from "../../components/cms/CmsTinyMceField";
import { obtener_ficha_tecnica } from "../../api/producto.api";
import { handleErrorMessages } from "../../components/notify-messages";

export const FICHA_TITLES = ["Descripción", "Entrega", "Pagos"];
export function asEditorHtml(value = "") {
  const text = String(value);
  if (!text || /<[a-z][\s\S]*>/i.test(text)) return text;
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return "<p>" + escaped.replace(/\r?\n/g, "<br>") + "</p>";
}
export function buildRossetyFicha(data = {}, descripcion = "") {
  return FICHA_TITLES.map((titulo, index) => {
    const saved = (data.fichas || []).find(f => f.titulo === titulo);
    return { titulo, descripcion: index === 0 ? asEditorHtml(data.descripcion_producto ?? descripcion) : (saved?.descripcion || ""), Activo: index === 0 ? "S" : (saved?.Activo || "S") };
  });
}
const ProductoFichaTecnicaPanel = forwardRef(function ProductoFichaTecnicaPanel({ idProducto, productoNombre, productoDescripcion, descripcionCompartida, onDescripcionChange, onBack }, ref) {
  const [tab, setTab] = useState(0);
  const sharedRef = useRef(descripcionCompartida);
  sharedRef.current = descripcionCompartida;
  const [loading, setLoading] = useState(true);
  const [modules, setModules] = useState(() => buildRossetyFicha({}, productoDescripcion));
  const [error, setError] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(false); setTab(0);
    obtener_ficha_tecnica({ id_producto: idProducto, rossety_ficha: true }).then(data => {
      if (!cancelled) setModules(buildRossetyFicha(sharedRef.current === undefined ? data : { ...data, descripcion_producto: sharedRef.current }, productoDescripcion));
    }).catch(e => { if (!cancelled) { setError(true); handleErrorMessages("Error al cargar ficha técnica", e); } }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [idProducto]);
  useEffect(() => {
    if (descripcionCompartida === undefined) return;
    const html = asEditorHtml(descripcionCompartida);
    setModules(prev => prev[0].descripcion === html ? prev : prev.map((m, index) => index === 0 ? { ...m, descripcion: html } : m));
  }, [descripcionCompartida]);
  useImperativeHandle(ref, () => ({
    getPayload: () => loading || error ? null : { descripcion_producto: modules[0].descripcion, fichas: modules.slice(1).map(m => ({ ...m, tipo: "html" })) },
  }), [modules, loading, error]);
  const update = patch => {
    setModules(prev => prev.map((m, i) => i === tab ? { ...m, ...patch } : m));
    if (tab === 0 && patch.descripcion !== undefined) onDescripcionChange?.(patch.descripcion);
  };
  return <Paper elevation={0} sx={{ border: "1px solid #e2e8f0", borderRadius: 2, overflow: "hidden" }}>
    <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack}>Volver</Button>
      <Box><Typography sx={{ fontWeight: 700 }}>{productoNombre} — Ficha técnica</Typography>
      <Typography sx={{ fontSize: 13, color: "#64748b" }}>Descripción edita el mismo campo del producto. Guarda los cambios desde el panel lateral.</Typography></Box>
    </Box>
    <Tabs value={tab} onChange={(_, value) => setTab(value)} centered variant="fullWidth" sx={{ borderBottom: "1px solid #e2e8f0" }}>
      {FICHA_TITLES.map(titulo => <Tab key={titulo} label={titulo} />)}
    </Tabs>
    <Box sx={{ p: { xs: 1.5, md: 3 } }}>
      {loading ? <Box sx={{ py: 8, textAlign: "center" }}><CircularProgress /></Box> : error ? <Typography>No se pudo cargar la ficha. Vuelve a abrirla para intentar nuevamente.</Typography> : <>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
          <Chip label="TinyMCE" size="small" />
          {tab > 0 && <FormControlLabel control={<Switch checked={modules[tab].Activo === "S"} onChange={e => update({ Activo: e.target.checked ? "S" : "N" })} />} label="Visible en la web" />}
        </Box>
        <CmsTinyMceField key={tab} mode="ficha" height={380} label={FICHA_TITLES[tab]} value={modules[tab].descripcion} onChange={descripcion => update({ descripcion })}
          helperText={tab === 0 ? "Esta descripción se guarda en los datos del producto y se muestra en la web." : "Configura el contenido de esta pestaña. Si está vacía, no aparece en la web."} />
      </>}
    </Box>
  </Paper>;
});
export default ProductoFichaTecnicaPanel;

// Código anterior de módulos dinámicos y tablas, desactivado por solicitud del usuario.
// import React, { useEffect, useState, forwardRef, useImperativeHandle, useRef } from "react";
// import {
//   Box, Typography, Button, IconButton, TextField, CircularProgress, Tabs, Tab, Stack, Paper,
//   Tooltip, InputBase, Switch, FormControlLabel, Menu, MenuItem, Chip, Divider,
// } from "@mui/material";
// import ArrowBackIcon from "@mui/icons-material/ArrowBack";
// import AddIcon from "@mui/icons-material/Add";
// import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
// import ArticleIcon from "@mui/icons-material/Article";
// import EditIcon from "@mui/icons-material/Edit";
// import CheckIcon from "@mui/icons-material/Check";
// import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
// import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
// import TableRowsIcon from "@mui/icons-material/TableRows";
// import NotesIcon from "@mui/icons-material/Notes";
// import { obtener_ficha_tecnica } from "../../api/producto.api";
// import { handleErrorMessages } from "../../components/notify-messages";
// import CmsTinyMceField from "../../components/cms/CmsTinyMceField";
//
// const ACCENT = "#8C6B2E";
//
// // La descripción principal se edita en los datos del producto.
// export const DEFAULT_FICHA_1 = [];
// export const DEFAULT_FICHA_2 = [];
// export const DEFAULT_FICHA_3 = "";
// export const DEFAULT_TAB_TITLES = ["Descripción", "Entrega", "Pagos"];
//
// let _keySeq = 0;
// function nextKey() {
//   _keySeq += 1;
//   return `mod-${Date.now()}-${_keySeq}`;
// }
//
// function parseCaracteristicas(row) {
//   if (!row) return null;
//   const raw = row.nuevo_caracteristicas;
//   if (!raw) return null;
//   try {
//     const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
//     return Array.isArray(arr) && arr.length > 0 ? arr : null;
//   } catch {
//     return null;
//   }
// }
//
// function inferTipo(row) {
//   const t = String(row?.tipo || "").toLowerCase();
//   if (t === "html" || t === "tabla") return t;
//   if (Number(row?.orden) === 3) return "html";
//   const hasTabla = !!parseCaracteristicas(row);
//   if (hasTabla) return "tabla";
//   if (row?.descripcion) return "html";
//   return "tabla";
// }
//
// function createDefaultModules() {
//   return ["Entrega", "Pagos"].map(titulo => ({
//     key: nextKey(), id_ficha_tecnica: null, tipo: "html", titulo, Activo: "S",
//     caracteristicas: [{ nombre: "", descripcion: "" }], descripcion: "", enlace_ver_mas: "",
//   }));
// }
//
// export function buildFichaStateFromApi(rows) {
//   const list = Array.isArray(rows) ? [...rows] : [];
//   list.sort((a, b) => (Number(a.orden) || 0) - (Number(b.orden) || 0));
//
//   if (list.length === 0) {
//     return { modules: createDefaultModules() };
//   }
//
//   const modules = list.map((row) => {
//     const tipo = inferTipo(row);
//     return {
//       key: nextKey(),
//       id_ficha_tecnica: row.id_ficha_tecnica || null,
//       tipo,
//       titulo: row.titulo || (tipo === "html" ? "Información" : "Descripción"),
//       Activo: row.Activo === "N" ? "N" : "S",
//       caracteristicas: tipo === "tabla"
//         ? (parseCaracteristicas(row) || [{ nombre: "", descripcion: "" }])
//         : [{ nombre: "", descripcion: "" }],
//       descripcion: tipo === "html" ? (row.descripcion || "") : "",
//       enlace_ver_mas: row.nuevo_titulo || "",
//     };
//   });
//
//   const titles = new Set(modules.map(m => m.titulo.trim().toLocaleLowerCase("es")));
//   return { modules: [...modules, ...createDefaultModules().filter(m => !titles.has(m.titulo.toLocaleLowerCase("es")))] };
// }
//
// /** @deprecated Conservado por compatibilidad; preferir buildFichaPayloadFromModules */
// export function buildFichaPayload({ tab1, tab2, tab3Text, tab3Link, tabTitles }) {
//   const titles = tabTitles || DEFAULT_TAB_TITLES;
//   return [
//     { orden: 1, tipo: "tabla", titulo: titles[0], Activo: "S", caracteristicas: tab1 },
//     { orden: 2, tipo: "tabla", titulo: titles[1], Activo: "S", caracteristicas: tab2 },
//     { orden: 3, tipo: "html", titulo: titles[2], Activo: "S", descripcion: tab3Text, enlace_ver_mas: tab3Link || null },
//   ];
// }
//
// export function buildFichaPayloadFromModules(modules) {
//   return (modules || []).map((m, idx) => {
//     const base = {
//       id_ficha_tecnica: m.id_ficha_tecnica || undefined,
//       orden: idx + 1,
//       tipo: m.tipo === "html" ? "html" : "tabla",
//       titulo: (m.titulo || "").trim() || (m.tipo === "html" ? "Información" : "Descripción"),
//       Activo: m.Activo === "N" ? "N" : "S",
//     };
//     if (base.tipo === "tabla") {
//       return { ...base, caracteristicas: m.caracteristicas || [] };
//     }
//     return {
//       ...base,
//       descripcion: m.descripcion || "",
//       enlace_ver_mas: m.enlace_ver_mas || null,
//     };
//   });
// }
//
// function CaracteristicasEditor({ rows, onChange, label }) {
//   const setRow = (idx, field, val) => {
//     const next = rows.map((r, i) => (i === idx ? { ...r, [field]: val } : r));
//     onChange(next);
//   };
//
//   return (
//     <Box>
//       <Typography sx={{ fontSize: "0.78rem", color: "#64748b", mb: 1.5, lineHeight: 1.45 }}>
//         {label}
//       </Typography>
//       <Stack spacing={1.25}>
//         {(rows || []).map((row, idx) => (
//           <Box key={idx} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
//             <TextField
//               size="small"
//               label="Campo"
//               value={row.nombre}
//               onChange={(e) => setRow(idx, "nombre", e.target.value)}
//               sx={{ flex: 1 }}
//             />
//             <TextField
//               size="small"
//               label="Valor"
//               value={row.descripcion}
//               onChange={(e) => setRow(idx, "descripcion", e.target.value)}
//               sx={{ flex: 1.4 }}
//             />
//             <IconButton
//               size="small"
//               onClick={() => onChange(rows.filter((_, i) => i !== idx))}
//               disabled={rows.length <= 1}
//               sx={{ color: "#ef4444", mt: 0.5 }}
//             >
//               <DeleteOutlineIcon fontSize="small" />
//             </IconButton>
//           </Box>
//         ))}
//       </Stack>
//       <Button
//         size="small"
//         startIcon={<AddIcon />}
//         onClick={() => onChange([...(rows || []), { nombre: "", descripcion: "" }])}
//         sx={{ mt: 1.5, textTransform: "none", color: ACCENT }}
//       >
//         Agregar fila
//       </Button>
//     </Box>
//   );
// }
//
// /** Editor de módulos de ficha técnica (tabla / TinyMCE), con activar/desactivar y reordenar. */
// const ProductoFichaTecnicaPanel = forwardRef(function ProductoFichaTecnicaPanel(
//   { idProducto, productoNombre, productoDescripcion, onBack },
//   ref,
// ) {
//   const [tab, setTab] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const [modules, setModules] = useState(() => createDefaultModules());
//   const [editingTab, setEditingTab] = useState(null);
//   const [editingVal, setEditingVal] = useState("");
//   const [addAnchor, setAddAnchor] = useState(null);
//   const editInputRef = useRef(null);
//
//   useImperativeHandle(ref, () => ({
//     getPayload: () => buildFichaPayloadFromModules(modules),
//   }), [modules]);
//
//   const updateModule = (idx, patch) => {
//     setModules((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
//   };
//
//   const startEditTab = (idx, e) => {
//     e.stopPropagation();
//     setEditingTab(idx);
//     setEditingVal(modules[idx]?.titulo || "");
//     setTimeout(() => editInputRef.current?.select(), 50);
//   };
//
//   const confirmEditTab = () => {
//     if (editingTab === null) return;
//     if (editingVal.trim()) {
//       updateModule(editingTab, { titulo: editingVal.trim() });
//     }
//     setEditingTab(null);
//   };
//
//   const moveModule = (from, to) => {
//     if (to < 0 || to >= modules.length) return;
//     setModules((prev) => {
//       const next = [...prev];
//       const [item] = next.splice(from, 1);
//       next.splice(to, 0, item);
//       return next;
//     });
//     setTab(to);
//   };
//
//   const removeModule = (idx) => {
//     if (modules.length <= 1) return;
//     setModules((prev) => prev.filter((_, i) => i !== idx));
//     setTab((t) => {
//       if (idx < t) return t - 1;
//       if (idx === t) return Math.max(0, t - 1);
//       return t;
//     });
//   };
//
//   const addModule = (tipo) => {
//     setAddAnchor(null);
//     const isHtml = tipo === "html";
//     const nuevo = {
//       key: nextKey(),
//       id_ficha_tecnica: null,
//       tipo: isHtml ? "html" : "tabla",
//       titulo: isHtml ? "Nueva ficha (texto)" : "Nueva ficha (tabla)",
//       Activo: "S",
//       caracteristicas: isHtml ? [{ nombre: "", descripcion: "" }] : [{ nombre: "", descripcion: "" }],
//       descripcion: isHtml ? "<p></p>" : "",
//       enlace_ver_mas: "",
//     };
//     setModules((prev) => [...prev, nuevo]);
//     setTab(modules.length);
//   };
//
//   useEffect(() => {
//     if (!idProducto) return;
//     setLoading(true);
//     setTab(0);
//     obtener_ficha_tecnica({ id_producto: idProducto })
//       .then((rows) => {
//         const st = buildFichaStateFromApi(rows);
//         setModules(st.modules);
//       })
//       .catch((err) => handleErrorMessages("Error al cargar ficha técnica", err))
//       .finally(() => setLoading(false));
//   }, [idProducto]);
//
//   const current = modules[tab] || null;
//   const activosCount = modules.filter((m) => m.Activo !== "N").length;
//
//   return (
//     <Paper elevation={0} sx={{
//       borderRadius: "12px", overflow: "hidden",
//       border: "1px solid #e0e0e0", boxShadow: "0 4px 24px rgba(0,0,0,0.08)", bgcolor: "#fff",
//     }}>
//       <Box sx={{
//         px: 2.5, py: 2, borderBottom: "1px solid #e2e8f0",
//         display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap",
//         background: "linear-gradient(180deg, #fff 0%, #f8fafc 100%)",
//       }}>
//         <Button
//           size="small"
//           startIcon={<ArrowBackIcon />}
//           onClick={onBack}
//           sx={{ textTransform: "none", color: "#64748b", mr: 0.5 }}
//         >
//           Volver al catálogo
//         </Button>
//         <ArticleIcon sx={{ color: ACCENT, fontSize: 26 }} />
//         <Box sx={{ flex: 1, minWidth: 200 }}>
//           <Typography sx={{ fontWeight: 700, fontSize: "1.05rem", color: "#1e293b" }}>
//             Ficha técnica del producto
//           </Typography>
//           <Typography sx={{ fontSize: "0.78rem", color: "#64748b" }}>
//             {productoNombre || `Producto #${idProducto}`} — módulos del detalle web
//           </Typography>
//           <Typography sx={{ fontSize: "0.72rem", color: "#94a3b8", mt: 0.35 }}>
//             La descripción principal viene de los datos del producto. Configura aquí Entrega, Pagos y las demás fichas; las pestañas vacías no se muestran.
//           </Typography>
//         </Box>
//         <Chip
//           size="small"
//           label={`${activosCount}/${modules.length} activas`}
//           sx={{ fontWeight: 700, bgcolor: "#fef2f2", color: ACCENT }}
//         />
//       </Box>
//
//       {productoDescripcion && <Box sx={{ p: 2, bgcolor: "#fff8f5", borderBottom: "1px solid #f0dcdf" }}>
//         <Typography sx={{ fontWeight: 700, fontSize: 13 }}>Descripción del producto</Typography>
//         <Typography sx={{ whiteSpace: "pre-line", fontSize: 13, color: "#7b6a6d", mt: 0.5 }}>{productoDescripcion}</Typography>
//       </Box>}
//       <Box sx={{
//         px: 2, py: 1, bgcolor: "#f8fafc", borderBottom: "1px solid #e2e8f0",
//         display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap",
//       }}>
//         <Button
//           size="small"
//           startIcon={<AddIcon />}
//           onClick={(e) => setAddAnchor(e.currentTarget)}
//           sx={{ textTransform: "none", fontWeight: 700, color: ACCENT }}
//         >
//           Agregar módulo
//         </Button>
//         <Menu
//           anchorEl={addAnchor}
//           open={Boolean(addAnchor)}
//           onClose={() => setAddAnchor(null)}
//         >
//           <MenuItem onClick={() => addModule("tabla")}>
//             <TableRowsIcon sx={{ mr: 1, fontSize: 18, color: "#64748b" }} />
//             Tabla de especificaciones
//           </MenuItem>
//           <MenuItem onClick={() => addModule("html")}>
//             <NotesIcon sx={{ mr: 1, fontSize: 18, color: "#64748b" }} />
//             Texto enriquecido (TinyMCE)
//           </MenuItem>
//         </Menu>
//         <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
//         <Tooltip title="Mover a la izquierda">
//           <span>
//             <IconButton size="small" disabled={tab <= 0} onClick={() => moveModule(tab, tab - 1)}>
//               <KeyboardArrowLeftIcon fontSize="small" />
//             </IconButton>
//           </span>
//         </Tooltip>
//         <Tooltip title="Mover a la derecha">
//           <span>
//             <IconButton
//               size="small"
//               disabled={tab >= modules.length - 1}
//               onClick={() => moveModule(tab, tab + 1)}
//             >
//               <KeyboardArrowRightIcon fontSize="small" />
//             </IconButton>
//           </span>
//         </Tooltip>
//         <Typography sx={{ fontSize: "0.7rem", color: "#94a3b8" }}>
//           Reordenar pestaña actual
//         </Typography>
//       </Box>
//
//       <Tabs
//         value={Math.min(tab, Math.max(0, modules.length - 1))}
//         onChange={(_, v) => { if (editingTab === null) setTab(v); }}
//         variant="scrollable"
//         scrollButtons="auto"
//         sx={{
//           borderBottom: "1px solid #e2e8f0",
//           bgcolor: "#f1f5f9",
//           "& .MuiTab-root": {
//             fontWeight: 700, fontSize: "0.72rem", letterSpacing: "0.06em",
//             color: "#64748b", py: 1.5, px: 1.25, minHeight: 52, opacity: 1,
//           },
//           "& .Mui-selected": { color: "#1e293b", bgcolor: "#fff" },
//           "& .MuiTabs-indicator": { bgcolor: ACCENT, height: 3 },
//         }}
//       >
//         {modules.map((mod, idx) => (
//           <Tab
//             key={mod.key}
//             label={
//               <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, maxWidth: "100%", opacity: mod.Activo === "N" ? 0.45 : 1 }}
//                 onClick={(e) => { if (tab === idx) e.stopPropagation(); }}>
//                 {editingTab === idx ? (
//                   <>
//                     <InputBase
//                       inputRef={editInputRef}
//                       value={editingVal}
//                       onChange={(e) => setEditingVal(e.target.value)}
//                       onKeyDown={(e) => {
//                         if (e.key === "Enter") confirmEditTab();
//                         if (e.key === "Escape") setEditingTab(null);
//                       }}
//                       onBlur={confirmEditTab}
//                       onClick={(e) => e.stopPropagation()}
//                       sx={{
//                         fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.06em",
//                         color: "#1e293b", minWidth: 60, maxWidth: 140,
//                         "& input": { p: 0, textTransform: "uppercase", textAlign: "center" },
//                         borderBottom: `2px solid ${ACCENT}`,
//                       }}
//                     />
//                     <IconButton size="small" onMouseDown={(e) => { e.preventDefault(); confirmEditTab(); }}
//                       sx={{ p: 0.2, color: ACCENT }}>
//                       <CheckIcon sx={{ fontSize: 14 }} />
//                     </IconButton>
//                   </>
//                 ) : (
//                   <>
//                     <span style={{ textTransform: "uppercase" }}>{mod.titulo}</span>
//                     {mod.Activo === "N" && (
//                       <Chip label="OFF" size="small" sx={{ height: 16, fontSize: "0.55rem", ml: 0.3 }} />
//                     )}
//                     <Tooltip title="Editar nombre de pestaña" placement="top">
//                       <Box component="span"
//                         onClick={(e) => startEditTab(idx, e)}
//                         sx={{
//                           display: "inline-flex", alignItems: "center",
//                           ml: 0.3, opacity: tab === idx ? 0.6 : 0,
//                           transition: "opacity 0.15s",
//                           ".MuiTab-root:hover &": { opacity: 0.5 },
//                           ".Mui-selected &": { opacity: 0.5 },
//                           "&:hover": { opacity: "1 !important" },
//                           cursor: "pointer",
//                         }}>
//                         <EditIcon sx={{ fontSize: 11, color: tab === idx ? ACCENT : "#94a3b8" }} />
//                       </Box>
//                     </Tooltip>
//                   </>
//                 )}
//               </Box>
//             }
//           />
//         ))}
//       </Tabs>
//
//       <Box sx={{ p: 3, minHeight: 420 }}>
//         {loading ? (
//           <Box sx={{ display: "flex", justifyContent: "center", py: 10 }}>
//             <CircularProgress sx={{ color: ACCENT }} />
//           </Box>
//         ) : current ? (
//           <Box>
//             <Box sx={{
//               display: "flex", alignItems: "center", gap: 1.5, mb: 2.5, flexWrap: "wrap",
//               p: 1.5, borderRadius: "10px", bgcolor: "#f8fafc", border: "1px solid #e2e8f0",
//             }}>
//               <Chip
//                 size="small"
//                 icon={current.tipo === "html" ? <NotesIcon /> : <TableRowsIcon />}
//                 label={current.tipo === "html" ? "TinyMCE" : "Tabla"}
//                 sx={{ fontWeight: 700 }}
//               />
//               <FormControlLabel
//                 control={
//                   <Switch
//                     checked={current.Activo !== "N"}
//                     onChange={(e) => updateModule(tab, { Activo: e.target.checked ? "S" : "N" })}
//                     color="success"
//                   />
//                 }
//                 label={
//                   <Typography sx={{ fontSize: "0.82rem", fontWeight: 600, color: "#334155" }}>
//                     {current.Activo !== "N" ? "Visible en la web" : "Oculta en la web"}
//                   </Typography>
//                 }
//               />
//               <Box sx={{ flex: 1 }} />
//               <Button
//                 size="small"
//                 color="error"
//                 startIcon={<DeleteOutlineIcon />}
//                 disabled={modules.length <= 1}
//                 onClick={() => removeModule(tab)}
//                 sx={{ textTransform: "none" }}
//               >
//                 Eliminar módulo
//               </Button>
//             </Box>
//
//             {current.tipo === "tabla" ? (
//               <CaracteristicasEditor
//                 rows={current.caracteristicas}
//                 onChange={(rows) => updateModule(tab, { caracteristicas: rows })}
//                 label="Tabla de especificaciones (clave / valor). Ej: Marca, Modelo, Composición…"
//               />
//             ) : (
//               <Box>
//                 <CmsTinyMceField
//                   mode="ficha"
//                   height={380}
//                   label="Contenido enriquecido de esta pestaña (texto, imágenes, enlaces, video)."
//                   helperText="Puedes insertar imágenes, enlaces y videos de YouTube con los botones del editor."
//                   value={current.descripcion}
//                   onChange={(html) => updateModule(tab, { descripcion: html })}
//                   sx={{ mb: 2 }}
//                 />
//                 <TextField
//                   fullWidth
//                   size="small"
//                   label="Enlace «Ver más» (opcional)"
//                   placeholder="https://..."
//                   value={current.enlace_ver_mas || ""}
//                   onChange={(e) => updateModule(tab, { enlace_ver_mas: e.target.value })}
//                 />
//               </Box>
//             )}
//           </Box>
//         ) : null}
//       </Box>
//     </Paper>
//   );
// });
//
// export default ProductoFichaTecnicaPanel;
//