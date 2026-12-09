# Transportes Elio S.A.C. — Rediseño web

Rediseño completo del sitio corporativo de **Transportes Elio S.A.C.** (https://transporteselio.com/) en cinco páginas independientes, construidas con **HTML5 semántico, CSS moderno y JavaScript sin frameworks**.

| Página | Archivo | Contenido |
| --- | --- | --- |
| Inicio | `index.html` | Banner a pantalla completa con accesos rápidos, cifras en tarjetas con foto, servicios, «Cada kilómetro, bajo control» (mosaico de 4 fotos grandes numeradas), «Entendemos la ruta» (mosaico editorial con tarjeta de acento y 3 columnas), nuestra planta, banda de políticas a ancho completo, cobertura, clientes y llamada a la acción con la ruta Lima → Arequipa |
| Nosotros | `nosotros.html` | Misión y visión, video, historia, valores, Sistema de Gestión Integrado, certificaciones y políticas |
| Servicios | `servicios.html` | Combustibles líquidos, carga en general, camioneta de escolta, instalaciones, unidades, personal, capacitación de conductores y proceso de trabajo |
| Contacto | `contacto.html` | Canales de atención, acceso a la Bolsa de trabajo, formulario con validación, sedes y mapa bajo demanda |
| Bolsa de trabajo | `bolsa-trabajo.html` | Beneficios, convocatorias con filtro por área, proceso de selección y formulario de postulación con CV adjunto. **No está en el menú principal:** se llega desde Contacto y desde el pie de página |

---

## 1. Estructura

```
transportes-elio/
├── template/                 ← código fuente (se edita aquí)
│   ├── index.html · nosotros.html · servicios.html · contacto.html · bolsa-trabajo.html
│   └── assets/
│       ├── css/   variables · reset · global · components · animations
│       │          home · nosotros · servicios · contacto · bolsa
│       ├── js/    main · navigation · scroll · animations · hero-slider · carousel · counters · video
│       │          forms (validación común) · contact · careers (bolsa de trabajo)
│       ├── data/  puestos.js  ← convocatorias de la Bolsa de trabajo (se edita a mano)
│       │   └── vendor/  gsap 3.13 · ScrollTrigger · lenis 1.3 · lucide 0.469 (copias locales)
│       ├── images/ hero · services · fleet · about · certifications · clients · brand
│       └── fonts/  Barlow, Barlow Condensed, IBM Plex Mono (woff2, licencia OFL)
├── dist/                     ← versión lista para publicar (generada)
├── scripts/
│   ├── build.mjs             ← copia template → dist y verifica enlaces
│   └── serve.mjs             ← servidor estático local sin dependencias
├── image-credits.json        ← créditos y licencias de cada fotografía
├── package.json
└── README.md
```

Todas las rutas son **relativas**, y los scripts son clásicos con `defer` (no módulos ES): `dist/index.html` funciona tanto desde un servidor como **abierto directamente desde la carpeta** (`file://`). No hay dependencias de CDN.

## 2. Uso

Requisito: Node.js 18 o superior (solo para el build y el servidor local; el sitio no necesita Node).

```bash
npm run dev       # sirve template/ en http://localhost:4173
npm run build     # genera dist/ y verifica que todas las referencias locales existan
npm run preview   # sirve dist/ en http://localhost:4174
npm run check     # verifica enlaces de template/ sin generar dist
```

Sin npm: `node scripts/build.mjs` y `node scripts/serve.mjs dist 4174`.

`build.mjs` vacía `dist/`, copia `template/` conservando la estructura, quita los comentarios de desarrollo y los espacios sobrantes del HTML y comprueba cada `src`, `href`, `srcset` y `url()` locales. Si encuentra una referencia rota, termina con error.

## 3. Sistema de diseño

- **Colores (v4)**: azul corporativo `#0062a0` (`--blue-500`, escala `--blue-*`) sobre fondos claros (blanco y `--surface-soft`). No hay secciones oscuras: los bloques de color usan el azul con la clase `.on-blue`, que pasa los tokens de texto a blanco. El **verde** se usa en dosis pequeñas como acento (`--green-400 #7ccf3a` sobre azul, `--green-500 #4fae1f` sobre blanco): puntos de las etiquetas, chevrons, subrayado del titular y barra superior de las tarjetas de cifras. Ámbar `#f2b705` solo para avisos de «Por confirmar».
- **Tipografía**: el sitio original usaba Agency FB y Calibri (no disponibles para web). Se reemplazaron por **Barlow Condensed** (titulares), **Barlow** (texto) e **IBM Plex Mono** (etiquetas técnicas), incluidas localmente. La escala tipográfica es fluida con `clamp()`.
- **Tokens** en `assets/css/variables.css`: espaciado, radios, sombras, curvas de animación (`--ease-out`, `--ease-in-out`, `--ease-drawer`), duraciones y capas (`z-index`).
- **Mobile-first**, con puntos de quiebre en 640, 760, 900, 1024 y 1280 px.

## 3b. Banners

Las cinco páginas abren con un banner a ancho completo (`.hero-full`): carrusel de fotos claras de fondo, velo azul degradado de izquierda a derecha (sin desenfoque), titular con subrayado verde y tarjetas blancas flotantes con datos verificados. En Inicio ocupa toda la pantalla y lleva debajo una barra blanca de accesos rápidos (`.hero-quick`); en las páginas interiores mide el 88 % de la altura (`.hero-full--page`). Las fotos de cada banner se definen en el generador de páginas (lista `SLIDERS`).

Las dos fotos de stock que no son de la empresa (descarga de combustible y terminal de almacenamiento) llevan la etiqueta «Imagen referencial». Los fondos suaves son grises neutros (`--blue-50`, `--blue-100`), sin tinte celeste. En móvil el banner muestra menos elementos (sin etiqueta superior, texto de 3 líneas y sin controles del carrusel, que se cambian deslizando).

No se usan efectos borrosos (`backdrop-filter`, revelados con `blur`) ni secciones formadas solo por números: las cifras se presentan en tarjetas con fotografía, ícono y texto.

## 4. Animación e interacción

| Recurso | Implementación |
| --- | --- |
| Banner de entrada | GSAP: el velo aparece, la foto pasa de escala 1.1 a 1, las líneas del titular caen girando en 3D, las tarjetas flotantes entran girando sobre su eje vertical (`[data-pop]`), los accesos rápidos entran escalonados y la foto y el texto tienen parallax al hacer scroll |
| Revelados al hacer scroll | `ScrollTrigger.batch` sobre `[data-reveal]`, `[data-split]`, `[data-stagger]` |
| Parallax | `[data-parallax="factor"]` con scrub |
| Profundidad 3D con scroll | `[data-3d]` (o `data-3d="strong"`): el bloque entra inclinado desde abajo y sale inclinándose hacia atrás, sincronizado con el scroll y reversible (≥900 px). Se usa en tarjetas de cifras y servicios, collages, galería, mapa, diagrama SGI y llamadas a la acción |
| Salida del banner | Al bajar, el banner se repliega como una tarjeta (escala 0.92 e inclinación 3D) mientras la foto y el texto se separan en parallax |
| Servicios en Inicio | Tres tarjetas con fotografía protagonista, ícono que gira en 3D al pasar el ratón y entrada en cascada girando sobre su borde |
| Rutas y líneas dibujadas | SVG con `stroke-dashoffset` animado (`[data-route]`, `[data-draw-line]`) |
| Contadores | `[data-count]` con IntersectionObserver y easing exponencial |
| Carruseles | Scroll-snap nativo + botones, arrastre con inercia, teclado, progreso y contador |
| Scroll suave | Lenis (solo con puntero fino; en táctil se usa el scroll nativo) |
| Botón «volver arriba» | Botón circular flotante (abajo a la derecha) con anillo SVG `stroke-dasharray`/`stroke-dashoffset` que muestra el porcentaje real de scroll; aparece tras 320 px, vuelve arriba con Lenis (`scroll.js`, `[data-to-top]`). No hay barra superior. |
| Cabecera siempre visible, página activa resaltada | `navigation.js`: al bajar se compacta y toma sombra, pero nunca se oculta; `aria-current="page"` |
| Zoom de imágenes | `img[data-zoom]`: la foto entra ampliada y llega a su tamaño al centro de la pantalla (scrub); `.zoom-hover`: acercamiento suave al pasar el puntero |
| Ruta en la llamada a la acción | `[data-cta-route]`: un camión recorre el trazado Lima → Arequipa siguiendo el scroll |
| Pie de página | Carretera con camión en movimiento continuo (CSS, se detiene con reduced-motion) y la marca «Transportes Elio» gigante que se desliza con el scroll |
| Lightbox | Galerías `[data-lightbox]` con `<dialog>` nativo: flechas, teclado, gesto de deslizar, foco devuelto al cerrar (`carousel.js`) |
| Video | Fachada propia con póster local y botón de reproducción; el iframe oficial de `youtube-nocookie.com` se inserta solo al pulsar (`video.js`) |
| Texto por letras, organigrama, escala al hacer scroll | `[data-split-chars]`, `[data-org]` (nodos + línea trazada), `[data-scale-in]` |
| Carrusel en los banners | `hero-slider.js`: las cinco portadas son carruseles de fotos (como el slider del sitio original), con transiciones 3D alternadas (cubo y cortina en profundidad), zoom lento en la foto activa, inclinación 3D con el ratón, barras de progreso, pausa automática (ratón encima, fuera de pantalla, pestaña oculta), botón de pausa, teclado y gesto de deslizar |
| Tarjetas 3D | `data-stagger="flip"` (las tarjetas entran girando sobre su borde) e inclinación 3D con brillo que sigue al puntero |
| Variantes de revelado | `data-reveal` = up, left, right, fade, scale, mask, mask-left, mask-right, mask-top; `data-stagger` = scale, left, right |
| Transiciones entre páginas | View Transitions API (`@view-transition`) con telón animado de respaldo |
| Microinteracciones | Botones con relleno por `clip-path`, `:active` a `scale(0.97)`, hover solo en dispositivos con puntero fino |

Solo se animan `transform`, `opacity` y `clip-path`. Con `prefers-reduced-motion: reduce` el contenido aparece sin movimiento, y si GSAP no carga, el sitio sigue siendo legible: los estados iniciales ocultos dependen de la clase `js-anim`, que se retira en ese caso.

## 5. Accesibilidad

Enlace «Saltar al contenido», jerarquía de encabezados por página, `aria-current` en la navegación, menú móvil con `inert`, foco atrapado y cierre con Escape, foco visible personalizado, textos alternativos en todas las imágenes de contenido, etiquetas `<label>` en cada campo, errores asociados con `aria-describedby` y `aria-invalid`, y un estado `role="status"` para el resultado del envío.

## 6. Formularios

Los dos formularios usan el mismo módulo `forms.js` (atributo `data-form`): validación en el navegador con mensajes por campo, contador de caracteres, campo trampa anti-spam, aviso de Ley 29733 y pantalla de confirmación con el nombre y el motivo elegidos.

**Hoy no se envía nada.** Con `data-endpoint=""` el envío se simula y la confirmación dice que es una vista previa.

### Contacto (`contacto.html`, `#form-contacto`)

Campos: Nombres y apellidos\*, Correo\*, Empresa, Teléfono\*, Motivo\* (combustibles, carga, escolta, sugerencia, otro), Mensaje\* y autorización\*. `contacto.html?tipo=combustibles|carga|escolta|sugerencia` preselecciona el motivo.

### Postulación (`bolsa-trabajo.html`, `#form-postulacion`)

Campos: Nombres y apellidos\*, DNI o CE\*, Correo\*, Teléfono\*, Puesto\* (las convocatorias vigentes más «Postulación espontánea»), Ciudad\*, Licencia de conducir, Experiencia\*, **CV\*** (PDF, DOC o DOCX de hasta 5 MB, con zona para arrastrar y soltar), Mensaje y autorización\*. El botón «Postular» de cada convocatoria preselecciona el puesto. Se envía como `multipart/form-data`.

### Conectar un backend

Ponga la URL en el atributo del formulario:

```html
<form id="form-contacto" data-form data-endpoint="https://su-servicio/contacto" …>
<form id="form-postulacion" data-form data-endpoint="https://su-servicio/postulaciones" enctype="multipart/form-data" …>
```

`forms.js` enviará un `POST` con `FormData` (incluido el archivo `cv`) y mostrará la confirmación ante una respuesta 2xx, o un mensaje de error si falla. **La validación del servidor sigue siendo obligatoria**, en especial el tipo y el tamaño del CV.

### Convocatorias (`assets/data/puestos.js`)

Las convocatorias se editan en `window.ElioJobs`; el archivo explica cada campo (`id`, `titulo`, `area`, `ciudad`, `modalidad`, `publicado`, `cierre`, `resumen`, `requisitos`, `ejemplo`). Los filtros por área se generan solos y una convocatoria con fecha de `cierre` pasada deja de mostrarse. Si la lista queda vacía aparece un aviso que invita a la postulación espontánea.

**Las tres convocatorias actuales son de ejemplo** (`ejemplo: true`, se muestran con la etiqueta «Ejemplo» y un aviso). Reemplácelas por convocatorias reales o bórrelas antes de publicar.

El mapa de la planta de Arequipa (Google Maps) **solo se carga cuando el usuario pulsa el botón**, para no enviar datos a terceros sin su acción.

## 7. Datos: qué está verificado y qué falta

Todo el contenido proviene del sitio original. No se inventaron cifras, años, clientes, sedes ni teléfonos.

**Verificado en transporteselio.com:** misión, visión 2031, 8 valores, servicios (combustibles líquidos, carga en general, camioneta de escolta), más de 70 unidades nuevas con antigüedad de hasta 6 años, planta de 7,800 m² en Variante de Uchumayo km 3.5 (Sachaca, Arequipa) y sus áreas, sede principal en Lima, certificaciones OSINERGMIN, DREM y MTC, GPS, mantenimiento en talleres Volvo y Freightliner, pólizas (RC por USD 1'000,000.00 y accidentes del medio de transporte por USD 60,000.00), áreas de personal, plan de capacitación, 11 políticas 2026 (PDF enlazados al sitio original), clientes (Primax, Repsol, Petroperú), Facebook.

**Marcados en el sitio como «Por confirmar» (en ámbar):**

| Dato | Dónde aparece | Qué hacer |
| --- | --- | --- |
| **Certificación ISO 9001 / 14001 / 45001 (SGS)** | Inicio, Nosotros | Validez publicada: 16/05/2023 a 16/02/2026, **ya vencida**. Se muestra como «Vigencia en verificación». Al confirmar la renovación, cambie `data-status="verificar"` por `data-status="vigente"` en cada `.cert`, actualice fechas y aviso, y reemplace las imágenes de `images/certifications/` si cambian. |
| Teléfono, correo y horario de atención | Contacto | No publicados en el sitio original. Completar en `contacto.html` (sección «Canales») y en el pie de página. |
| Dirección exacta de la sede de Lima | Contacto | No publicada. |
| Año de fundación | Nosotros (historia) | No publicado; la línea de tiempo dice «Año por confirmar». |
| Proceso de selección y tiempos de respuesta | Bolsa de trabajo | Los pasos son orientativos; confirmar con RR. HH. |
| Rutas internacionales (Brasil, Bolivia, Chile) | Inicio, Servicios | Solo aparecen en el título del sitio original; confirmar si están activas. |
| Vigencia de pólizas y permisos | Servicios | Confirmar fechas vigentes. |
| Logos de clientes | Inicio | Usados como referencia de clientes publicados en el sitio original; confirmar autorización de uso de marca. |

## 8. Fotografías

No se usaron imágenes generadas con IA. Hay dos orígenes:

1. **Fotografías institucionales** de Transportes Elio S.A.C., tomadas de su sitio actual (flota, planta, capacitación, equipo, certificados).
2. **Fotografías de stock con licencia libre**, verificadas una por una en **Wikimedia Commons**: fotos de Unsplash publicadas allí con licencia **CC0** y fotos de autores de Commons con **CC BY-SA 3.0 / 4.0**. Unsplash, Pexels y Pixabay bloquearon las descargas automáticas desde el entorno de trabajo, así que se usó la API de Commons, que expone la licencia de cada archivo.

Todas las imágenes están convertidas a **WebP**, con variantes `-sm` (900 px) para móvil, `width`/`height` declarados y `loading="lazy"` fuera del primer pantallazo. Los créditos están en el pie de cada página («Créditos fotográficos») y completos en `image-credits.json`. Las fotos CC BY-SA exigen mantener la atribución.

| Archivo | Autor | Licencia |
| --- | --- | --- |
| hero/carretera-nocturna-luces | Jonathan Denney (Unsplash) | CC0 |
| hero/camion-ruta-montana-noche | Seb Creativo (Unsplash) | CC0 |
| hero/valle-carretera-atardecer | Blair Fraser (Unsplash) | CC0 |
| hero/carretera-desierto-aerea | Matt Howard (Unsplash) | CC0 |
| services/camion-carga-panamericana-peru | Markus Leupold-Löwenthal | CC BY-SA 3.0 |
| services/conductor-vista-carretera | Patrick Tomasso (Unsplash) | CC0 |
| services/camion-montanas-tormenta | Robson Hatsukami Morgan (Unsplash) | CC0 |
| services/panamericana-sur-peru | PsamatheM | CC BY-SA 4.0 |
| services/serpentinas-montana | Cagatay Orhan (Unsplash) | CC0 |
| fleet/carretera-curva-atardecer | Joshua Sortino (Unsplash) | CC0 |
| about/volcan-misti-arequipa | Diego Delso | CC BY-SA 4.0 |
| about/casco-seguridad | רנדום | CC BY-SA 3.0 |
| about/carretera-andina-nevado | Jean-Pierre Brungs (Unsplash) | CC0 |
| services/descarga-combustible-cisterna | Santeri Viinamäki | CC BY-SA 4.0 |
| services/terminal-almacenamiento-combustible | Dennis G. Jarvis | CC BY-SA 2.0 |
| Resto de imágenes | Transportes Elio S.A.C. | Material institucional |

Las fotografías del personal (`about/personal-01…04`) proceden del sitio actual de la empresa y se muestran solo en la sección «Nuestro personal» de Servicios. No se añadieron fotos de personas que no sean de la empresa.

**Logotipo oficial:** se usa `brand/elio-logo-oficial-blanco.png` (versión blanca con transparencia, 499 × 219) en cabecera, menú móvil, pie y telón de transición, con `object-fit: contain`, sin filtros ni cambios de color o proporción. **Atención:** el logotipo incluye los sellos SGS ISO 9001/14001/45001, cuya vigencia publicada terminó el 16/02/2026. Conviene confirmar la renovación o usar una versión del logotipo sin sellos.

**Recomendación:** sustituir progresivamente las fotos de stock por una sesión fotográfica propia de la flota y la planta.

## 9. Librerías

| Librería | Versión | Uso | Licencia |
| --- | --- | --- | --- |
| GSAP + ScrollTrigger | 3.13.0 | Animaciones y scroll | Licencia estándar de GSAP (uso gratuito) |
| Lenis | 1.3.4 | Scroll suave | MIT |
| Lucide | 0.469.0 | Iconos (`<i data-lucide="…">`) | ISC |

Todas están en `assets/js/vendor/`; no hay llamadas a CDN.

## 10. Compatibilidad

Navegadores modernos (Chrome, Edge, Firefox, Safari de las dos últimas versiones). Las View Transitions y `:has()` se usan como mejora progresiva: donde no hay soporte, el sitio usa el telón de respaldo o un estilo equivalente.

## 11. Video institucional

En Nosotros («En video») se integra el video que el sitio actual tiene embebido: «Testimonial: Transporte Elio - Nuevo Actros», publicado por **Divemotor Camiones** en YouTube (`CjY18vDqytw`). Se usa el reproductor oficial de YouTube (dominio `youtube-nocookie.com`), sin descargar ni alojar el video. Hasta que la persona pulsa «Reproducir» no se hace ninguna petición a YouTube; el póster es una foto institucional local. El crédito y el enlace al video original están junto al reproductor.

El ícono de YouTube del pie enlaza al mismo video al que enlaza el «Síguenos» del sitio actual (`7KI2UTv_Dk4`), porque la empresa no publica un canal propio.
