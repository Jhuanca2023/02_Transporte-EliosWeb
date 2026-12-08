# Transportes Elio S.A.C. — Rediseño web

Rediseño completo del sitio corporativo de **Transportes Elio S.A.C.** (https://transporteselio.com/) en cuatro páginas independientes, construidas con **HTML5 semántico, CSS moderno y JavaScript sin frameworks**.

| Página | Archivo | Contenido |
| --- | --- | --- |
| Inicio | `index.html` | Hero, presentación, cifras verificadas, servicios en scroll horizontal, seguridad, flota, cobertura con mapa de rutas, certificaciones, clientes y llamada a la acción |
| Nosotros | `nosotros.html` | Quiénes somos, historia, misión y visión, valores, seguridad y capacitación, Sistema de Gestión Integrado, certificaciones y 11 políticas, infraestructura y equipo humano |
| Servicios | `servicios.html` | Combustibles líquidos, carga en general, camioneta de escolta, equipamiento, proceso de trabajo, flota y cobertura |
| Contacto | `contacto.html` | Canales de atención, formulario con validación, sedes y mapa bajo demanda |

---

## 1. Estructura

```
transportes-elio/
├── template/                 ← código fuente (se edita aquí)
│   ├── index.html · nosotros.html · servicios.html · contacto.html
│   └── assets/
│       ├── css/   variables · reset · global · components · animations
│       │          home · nosotros · servicios · contacto
│       ├── js/    main · navigation · scroll · animations · carousel · counters · contact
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

- **Colores corporativos** (tomados del CSS original): azul `#00365f` (base de la escala `--navy-*`), verdes `#338a00 / #459822 / #63b800` (`--green-*`), rojo `#c9292a`, gris `#7e9099`. Ámbar `#f2b705` solo para avisos de «Por confirmar».
- **Tipografía**: el sitio original usaba Agency FB y Calibri (no disponibles para web). Se reemplazaron por **Barlow Condensed** (titulares), **Barlow** (texto) e **IBM Plex Mono** (etiquetas técnicas), incluidas localmente. La escala tipográfica es fluida con `clamp()`.
- **Tokens** en `assets/css/variables.css`: espaciado, radios, sombras, curvas de animación (`--ease-out`, `--ease-in-out`, `--ease-drawer`), duraciones y capas (`z-index`).
- **Mobile-first**, con puntos de quiebre en 640, 760, 900, 1024 y 1280 px.

## 3b. Paleta (v3)

A pedido del cliente se redujo el azul: los fondos oscuros y los titulares pasaron a una base **grafito neutra** (`#0a0c0b` a `#343b36`), con el **verde corporativo** como color de acento y el rojo para avisos. Los tokens `--navy-*` conservan su nombre para no romper estilos, pero ya no son azules; el azul original queda reservado en `--brand-navy`.

## 4. Animación e interacción

| Recurso | Implementación |
| --- | --- |
| Hero cinematográfico | GSAP: líneas del titular con máscara, imagen con zoom de entrada, textos escalonados |
| Revelados al hacer scroll | `ScrollTrigger.batch` sobre `[data-reveal]`, `[data-split]`, `[data-stagger]` |
| Parallax | `[data-parallax="factor"]` con scrub |
| Scroll horizontal fijado | Servicios en la home (≥1024 px); en móvil, carrusel con scroll-snap |
| Rutas y líneas dibujadas | SVG con `stroke-dashoffset` animado (`[data-route]`, `[data-draw-line]`) |
| Contadores | `[data-count]` con IntersectionObserver y easing exponencial |
| Carruseles | Scroll-snap nativo + botones, arrastre con inercia, teclado, progreso y contador |
| Scroll suave | Lenis (solo con puntero fino; en táctil se usa el scroll nativo) |
| Botón «volver arriba» | Botón circular flotante (abajo a la derecha) con anillo SVG `stroke-dasharray`/`stroke-dashoffset` que muestra el porcentaje real de scroll; aparece tras 320 px, vuelve arriba con Lenis (`scroll.js`, `[data-to-top]`). No hay barra superior. |
| Cabecera que se oculta, página activa resaltada | `navigation.js`, `aria-current="page"` |
| Lightbox | Galerías `[data-lightbox]` con `<dialog>` nativo: flechas, teclado, gesto de deslizar, foco devuelto al cerrar (`carousel.js`) |
| Video | Fachada propia con póster local y botón de reproducción; el iframe oficial de `youtube-nocookie.com` se inserta solo al pulsar (`video.js`) |
| Texto por letras, organigrama, escala al hacer scroll | `[data-split-chars]`, `[data-org]` (nodos + línea trazada), `[data-scale-in]` |
| Carrusel en los banners | `hero-slider.js`: las cuatro portadas son carruseles de fotos (como el slider del sitio original), con transiciones 3D alternadas (cubo y cortina en profundidad), zoom lento en la foto activa, inclinación 3D con el ratón, barras de progreso, pausa automática (ratón encima, fuera de pantalla, pestaña oculta), botón de pausa, teclado y gesto de deslizar |
| Tarjetas 3D | `data-stagger="flip"` (las tarjetas entran girando sobre su borde) e inclinación 3D con brillo que sigue al puntero |
| Variantes de revelado | `data-reveal` = up, down, left, right, fade, scale, blur, mask, mask-left, mask-right, mask-top; `data-stagger` = scale, left, right |
| Transiciones entre páginas | View Transitions API (`@view-transition`) con telón animado de respaldo |
| Microinteracciones | Botones con relleno por `clip-path`, `:active` a `scale(0.97)`, hover solo en dispositivos con puntero fino |

Solo se animan `transform`, `opacity` y `clip-path`. Con `prefers-reduced-motion: reduce` el contenido aparece sin movimiento, y si GSAP no carga, el sitio sigue siendo legible: los estados iniciales ocultos dependen de la clase `js-anim`, que se retira en ese caso.

## 5. Accesibilidad

Enlace «Saltar al contenido», jerarquía de encabezados por página, `aria-current` en la navegación, menú móvil con `inert`, foco atrapado y cierre con Escape, foco visible personalizado, textos alternativos en todas las imágenes de contenido, etiquetas `<label>` en cada campo, errores asociados con `aria-describedby` y `aria-invalid`, y un estado `role="status"` para el resultado del envío.

## 6. Formulario de contacto

Campos: Nombres y apellidos\*, Correo\*, Empresa, Teléfono\*, Tipo de servicio\*, Mensaje\* y autorización de uso de datos\*. Incluye validación en el navegador con mensajes por campo, contador de caracteres, campo trampa anti-spam y una pantalla de confirmación.

- `contacto.html?tipo=combustibles|carga|escolta|bolsa|sugerencia` preselecciona el motivo; así enlazan los botones «Cotizar» y los enlaces de Bolsa de trabajo y Buzón de sugerencias del pie de página.
- **Hoy no se envía nada.** Con `data-endpoint=""` el envío se simula y la confirmación lo indica.
- **Para conectar un backend** (Formspree, un PHP propio, una función serverless, etc.), ponga la URL en el formulario:
  ```html
  <form class="contact-form" id="contact-form" novalidate data-endpoint="https://su-servicio/endpoint">
  ```
  `contact.js` enviará un `POST` con `FormData` (campos `nombre`, `correo`, `empresa`, `telefono`, `tipo`, `mensaje`, `acepto`) y mostrará la confirmación ante una respuesta 2xx, o un mensaje de error si falla. La validación del servidor sigue siendo obligatoria.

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
