import React, { useEffect, useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';
import CmsPanelRoot from 'app/components/cms/CmsPanelRoot';
import useCmsPanelLayout from 'app/hooks/useCmsPanelLayout';
import { listarSlides, guardarSlide, eliminarSlide, listarCards, guardarCard, eliminarCard } from 'app/api/web_hero_rossety.api';
import { toastSuccess, handleErrorMessages } from 'app/components/notify-messages';

function Editor({ title, fields, form, setForm, onSave, onClose }) {
  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6">{title}</Typography>
      {fields.map((f) => (
        <TextField key={f.key} label={f.label} multiline={!!f.multi} minRows={f.multi ? 2 : 1} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} />
      ))}
      <Button variant="contained" onClick={onSave}>Guardar</Button>
      <Button onClick={onClose}>Cerrar</Button>
    </Box>
  );
}

export default function HeroRossetyIndexPage() {
  const { panelLeft } = useCmsPanelLayout();
  const [slides, setSlides] = useState([]);
  const [cards, setCards] = useState([]);
  const [form, setForm] = useState(null);
  const [kind, setKind] = useState('slide');

  const load = async () => {
    try {
      setSlides(await listarSlides());
      setCards(await listarCards());
    } catch (e) { handleErrorMessages('Error', e); }
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (kind === 'slide') await guardarSlide(form); else await guardarCard(form);
      toastSuccess('Guardado');
      setForm(null);
      load();
    } catch (e) { handleErrorMessages('Error', e); }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5">Hero de la home</Typography>
      <Button sx={{ mt: 2 }} variant="contained" onClick={() => { setKind('slide'); setForm({ orden: slides.length + 1, titulo: '', Activo: 'S' }); }}>Nuevo slide</Button>
      {slides.map((s) => (
        <Box key={s.id} sx={{ display: 'flex', gap: 2, py: 1, borderBottom: '1px solid #e2e8f0' }}>
          <Box sx={{ flex: 1 }}>{s.orden}. {s.titulo}</Box>
          <Button onClick={() => { setKind('slide'); setForm(s); }}>Editar</Button>
          <Button color="error" onClick={async () => { await eliminarSlide({ id: s.id }); load(); }}>Quitar</Button>
        </Box>
      ))}
      <Typography variant="h6" sx={{ mt: 3 }}>Tarjetas laterales</Typography>
      <Button sx={{ my: 1 }} variant="outlined" onClick={() => { setKind('card'); setForm({ orden: cards.length + 1, titulo: '', Activo: 'S' }); }}>Nueva tarjeta</Button>
      {cards.map((s) => (
        <Box key={s.id} sx={{ display: 'flex', gap: 2, py: 1, borderBottom: '1px solid #e2e8f0' }}>
          <Box sx={{ flex: 1 }}>{s.badge} · {s.titulo}</Box>
          <Button onClick={() => { setKind('card'); setForm(s); }}>Editar</Button>
          <Button color="error" onClick={async () => { await eliminarCard({ id: s.id }); load(); }}>Quitar</Button>
        </Box>
      ))}
      <CmsPanelRoot open={!!form} panelLeft={panelLeft}>
        {form && (
          <Editor
            title={kind === 'slide' ? 'Slide' : 'Tarjeta'}
            form={form}
            setForm={setForm}
            onSave={save}
            onClose={() => setForm(null)}
            fields={kind === 'slide'
              ? [{ key: 'orden', label: 'Orden' }, { key: 'eyebrow', label: 'Etiqueta' }, { key: 'titulo', label: 'Título', multi: true }, { key: 'descripcion', label: 'Texto', multi: true }, { key: 'cta_texto', label: 'Botón' }, { key: 'cta_url', label: 'Enlace' }, { key: 'url_imagen', label: 'Imagen' }]
              : [{ key: 'orden', label: 'Orden' }, { key: 'badge', label: 'Badge' }, { key: 'titulo', label: 'Título', multi: true }, { key: 'precio_texto', label: 'Precio' }, { key: 'url', label: 'Enlace' }, { key: 'url_imagen', label: 'Imagen' }]}
          />
        )}
      </CmsPanelRoot>
    </Box>
  );
}
