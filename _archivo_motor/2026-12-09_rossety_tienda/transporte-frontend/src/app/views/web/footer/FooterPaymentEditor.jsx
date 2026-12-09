import { useRef, useState } from 'react';
import { Box, Button, IconButton, Stack, TextField, Typography, Alert } from '@mui/material';
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { normalizePaymentLogos } from './footerPaymentLogos';

export default function FooterPaymentEditor({ value, onChange, imageUrl, disabled }) {
 const input = useRef(null);
 const [error, setError] = useState('');
 const logos = normalizePaymentLogos(value);
 const select = event => {
  const files = Array.from(event.target.files || []); event.target.value = '';
  const invalid = files.find(f => !/\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(f.name) || f.size > 5 * 1024 * 1024);
  if (invalid) { setError('Usa imágenes PNG, JPG, WebP, GIF, SVG, BMP o AVIF de hasta 5 MB cada una.'); return; }
  setError(''); const uploads = {};
  const added = files.map(file => { const id = crypto.randomUUID(); uploads[id] = file; return { id, nombre: file.name.replace(/\.[^.]+$/, ''), imagen: URL.createObjectURL(file) }; });
  onChange([...logos, ...added], uploads);
 };
 const move = (index, offset) => { const next = [...logos]; [next[index], next[index+offset]] = [next[index+offset],next[index]]; onChange(next); };
 return <Stack spacing={1.5}>
 <Typography sx={{fontSize:14,color:'#cbd5e1'}}>Sube los logos que quieras mostrar. Puedes seleccionar varias imágenes, cambiar su orden y eliminarlas.</Typography>
 {error && <Alert severity="error">{error}</Alert>}
 {!logos.length && <Typography sx={{fontSize:14,color:'#cbd5e1'}}>Todavía no hay logos. Agrega imágenes para que aparezcan en la web.</Typography>}
 {logos.map((logo,index) => <Box key={logo.id} sx={{display:'flex',alignItems:'center',gap:1,flexWrap:'wrap'}}>
 <Box component="img" src={imageUrl(logo.imagen)} alt={logo.nombre} sx={{width:90,height:48,objectFit:'contain',bgcolor:'#fff',borderRadius:1,p:0.5}}/>
 <TextField size="small" label="Nombre del medio de pago" value={logo.nombre} disabled={disabled} onChange={e => onChange(logos.map((p,i)=>i===index?{...p,nombre:e.target.value}:p))} sx={{flex:1,minWidth:160,'& .MuiInputBase-root':{color:'#f1f5f9'},'& .MuiInputLabel-root':{color:'#cbd5e1'},'& .MuiOutlinedInput-notchedOutline':{borderColor:'#64748b'}}}/>
 <Stack direction="row">
 <IconButton size="small" aria-label={'Subir '+logo.nombre} disabled={disabled || index===0} onClick={()=>move(index,-1)} sx={{color:'#f2c140'}}><ArrowUpwardIcon fontSize="small"/></IconButton>
 <IconButton size="small" aria-label={'Bajar '+logo.nombre} disabled={disabled || index===logos.length-1} onClick={()=>move(index,1)} sx={{color:'#f2c140'}}><ArrowDownwardIcon fontSize="small"/></IconButton>
 <IconButton size="small" aria-label={'Eliminar '+logo.nombre} disabled={disabled} onClick={()=>onChange(logos.filter((_,i)=>i!==index))} sx={{color:'#fda4af'}}><DeleteOutlineIcon fontSize="small"/></IconButton>
 </Stack></Box>)}
 <input ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/bmp,image/avif" hidden onChange={select}/>
 <Button variant="outlined" startIcon={<AddPhotoAlternateIcon/>} disabled={disabled} onClick={()=>input.current?.click()} sx={{color:'#f2c140',borderColor:'#f2c140'}}>Agregar logos</Button>
 <Typography sx={{fontSize:13,color:'#cbd5e1'}}>El nombre sirve como descripción accesible de la imagen. Pulsa Guardar cambios para publicarlos.</Typography>
 </Stack>;
}
