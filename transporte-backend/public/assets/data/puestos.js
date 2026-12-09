/* ==========================================================================
   Convocatorias de la Bolsa de trabajo
   --------------------------------------------------------------------------
   Para publicar un puesto, agregue un objeto a la lista. Para retirarlo,
   bórrelo. Si la lista queda vacía, la página muestra un aviso y el
   formulario sigue aceptando postulaciones espontáneas.

   Campos:
     id          identificador único, sin espacios (se envía con el formulario)
     titulo      nombre del puesto
     area        Operaciones · Mantenimiento · HSEC · Administración …
     ciudad      Lima · Arequipa …
     modalidad   Tiempo completo · Por proyecto …
     publicado   fecha AAAA-MM-DD
     cierre      fecha AAAA-MM-DD (opcional; tras esa fecha el puesto se oculta)
     resumen     una o dos frases
     requisitos  lista de requisitos
     ejemplo     true  → se muestra con la etiqueta "Ejemplo".
                 IMPORTANTE: los tres puestos de abajo son EJEMPLOS de formato,
                 no convocatorias reales. Reemplácelos antes de publicar el sitio.
   ========================================================================== */
window.ElioJobs = [
  {
    id: 'conductor-cisterna',
    titulo: 'Conductor de cisterna de combustible',
    area: 'Operaciones',
    ciudad: 'Arequipa',
    modalidad: 'Tiempo completo',
    publicado: '2026-12-01',
    cierre: '',
    resumen: 'Conducción de unidades de transporte de hidrocarburos en rutas de costa y sierra.',
    requisitos: ['Licencia de conducir A-IIIc', 'Capacitación en materiales peligrosos (Hazmat)', 'Disponibilidad para viajar'],
    ejemplo: true
  },
  {
    id: 'mecanico-automotriz',
    titulo: 'Mecánico automotriz de vehículos pesados',
    area: 'Mantenimiento',
    ciudad: 'Arequipa',
    modalidad: 'Tiempo completo',
    publicado: '2026-12-01',
    cierre: '',
    resumen: 'Mantenimiento preventivo y correctivo de tractos y semirremolques en el taller de la planta.',
    requisitos: ['Formación técnica en mecánica automotriz', 'Experiencia en vehículos pesados'],
    ejemplo: true
  },
  {
    id: 'asistente-hsec',
    titulo: 'Asistente HSEC',
    area: 'HSEC',
    ciudad: 'Lima',
    modalidad: 'Tiempo completo',
    publicado: '2026-12-01',
    cierre: '',
    resumen: 'Apoyo en la gestión de seguridad, salud ocupacional, medio ambiente y comunidades.',
    requisitos: ['Formación en seguridad industrial o afines', 'Conocimiento de normas ISO 45001 e ISO 14001'],
    ejemplo: true
  }
];
