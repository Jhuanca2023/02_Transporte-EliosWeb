import React, { useEffect, useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import CmsPanelRoot from 'app/components/cms/CmsPanelRoot';
import useCmsPanelLayout from 'app/hooks/useCmsPanelLayout';
import { listar, crear, actualizar, eliminar } from 'app/api/web_paso_pedido.api';
import { toastSuccess, handleErrorMessages } from 'app/components/notify-messages';

const empty = { id: null, orden: 1, titulo: '', texto: '', Activo: 'S' };

export default function PasosPedidoIndexPage() {
  const { panelLeft } = useCmsPanelLayout();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);

  const load = async () => {
    try { setRows(await listar()); } catch (e) { handleErrorMessages('Error', e); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (form.id) await actualizar(form); else await crear(form);
      toastSuccess('Guardado');
      setOpen(false);
      load();
    } catch (e) { handleErrorMessages('Error', e); }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Cómo hacer tu pedido</Typography>
      <Button variant="contained" onClick={() => { setForm(empty); setOpen(true); }}>Nuevo paso</Button>
      <Box sx={{ mt: 2 }}>
        {rows.map((r) => (
          <Box key={r.id} sx={{ display: 'flex', gap: 2, alignItems: 'center', py: 1, borderBottom: '1px solid #e2e8f0' }}>
            <Box sx={{ flex: 1 }}>
              <strong>{r.orden}. {r.titulo}</strong>
              <div>{r.texto}</div>
            </Box>
            <Button onClick={() => { setForm(r); setOpen(true); }}>Editar</Button>
            <Button color="error" onClick={async () => { await eliminar({ id: r.id }); load(); }}>Quitar</Button>
          </Box>
        ))}
      </Box>
      <CmsPanelRoot open={open} panelLeft={panelLeft}>
        <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6">{form.id ? 'Editar paso' : 'Nuevo paso'}</Typography>
          <TextField label="Orden" type="number" value={form.orden} onChange={(e) => setForm({ ...form, orden: e.target.value })} />
          <TextField label="Título" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
          <TextField label="Texto" multiline minRows={3} value={form.texto} onChange={(e) => setForm({ ...form, texto: e.target.value })} />
          <Button variant="contained" onClick={save}>Guardar</Button>
          <Button onClick={() => setOpen(false)}>Cerrar</Button>
        </Box>
      </CmsPanelRoot>
    </Box>
  );
}
