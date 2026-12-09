PROMPT MAESTRO v1.0 — SITIO WEB TRANSPORTES ELIO
================================================================================
PLANTILLA HTML → LARAVEL BLADE + ADMIN REACT (CANVAS CMS)
Stack: Laravel 10 (PHP 8.2) + React 18 / Vite 5 / MUI 6 (pnpm) + MySQL
Sitio institucional. NO es tienda: sin carrito, pagos, stock ni pedidos.
Si este prompt y el código discrepan, gana el código y lo documentas.
No edites migraciones ya creadas. Las históricas quedan intactas.
================================================================================

################################################################################
# CONTEXTO
################################################################################
Transportes Elio S.A.C. es una empresa peruana de transporte terrestre:
hidrocarburos (combustibles líquidos), carga en general y camioneta de escolta.
Opera desde Lima y una planta propia en Arequipa. Tiene Sistema de Gestión
Integrado (calidad, ambiente, seguridad y salud en el trabajo).

No se construye desde cero. Se reutiliza el motor ya clonado (motor "Rossety",
antes "Liam Vercceli"), quitándole todo lo que sea de comercio:
  Raíz:      D:\JOSE\PROYECTOS\02_Transporte-EliosWeb\transportes-elio
  Backend:   transporte-backend      (Laravel 10)
  Admin:     transporte-frontend     (React + Vite + MUI, pnpm)
  BD:        BD\  (respaldo 09-bd_rossety-15-10-2026.zip, solo referencia)
  Plantilla: template\               (5 HTML, la fuente de verdad visual)
  Layouts:   resources/views/web/base.blade.php · base_landing · base_shop
  Agregadores existentes: App\Support\Rossety* y App\Support\LiamPageData
  Controlador web actual: App\Http\Controllers\Web\RossetyController
  CMS admin: src/app/components/cms/CmsPanelRoot.jsx,
             hooks/useCmsPanelLayout.js, contexts/CmsContentPushContext.jsx
  Menú admin padre propuesto: Sitio Web — Transportes Elio

SEGURIDAD: transporte-backend/.env y .env_produccion tienen secretos.
No los leas en voz alta, no los copies a docs, no los subas a ningún sitio.

La plantilla manda en lo visual, en la estructura y en los textos.
El motor manda en autenticación, roles, menú del sistema, subida de archivos
y correo.

Quiero:
1. Web pública idéntica a template\, con datos desde BD, nada hardcodeado.
2. TODO administrable, página por página, tipo canvas: editar textos e
   imágenes sobre la misma vista de la web, agregar / editar / eliminar
   ítems, mostrar u ocultar secciones y reordenarlas.
3. Un módulo de Información corporativa único (logo, razón social, RUC,
   teléfonos, WhatsApp, correos, direcciones, horarios, redes, mapa) que
   alimente header, footer, botón WhatsApp, Contacto, Bolsa, SEO y correos
   de TODAS las páginas. Se edita en un solo lugar.
4. Formularios reales: cotización (Contacto) y postulación con CV (Bolsa de
   trabajo), guardados en BD y visibles en el admin.
5. Cero texto visible del cliente anterior (Rossety, Liam, Valento, tienda).
6. Reutilizar módulos. No duplicar tablas.

################################################################################
# REGLA DE ORO — NO INVENTAR FUNCIONES NI DATOS
################################################################################
Solo se construye lo que existe en template\. Nada más.
NO hay: tienda, catálogo, carrito, checkout, pasarelas, cupones, stock,
pedidos, wishlist, ratings, login de clientes, mi cuenta, newsletter, popup
promocional, blog, testimonios, FAQ, chat, buscador público, multi-idioma.
Si una función del motor no aparece en la plantilla, se DESACTIVA (no se borra).

NO inventes en textos públicos ni en semillas: años de experiencia, cantidad
de vehículos, clientes, certificaciones vigentes, sedes, teléfonos,
direcciones, estadísticas ni reconocimientos. Los números y textos que ya
están en la plantilla se copian tal cual; nada más.
Certificación ISO: la vigencia terminó el 16/02/2026. No se muestra como
vigente; el admin tiene campo "vigente hasta" y la web oculta el sello
vencido o lo muestra como "en renovación" según elija el cliente.
Imágenes: solo las de template\assets\images (propias o con licencia libre
ya registrada en image-credits.json). Ninguna generada por IA.
Logo: se sube tal cual; sin filtros, recortes ni recoloreo por CSS.

################################################################################
# DATOS DE EMPRESA — DEMO (para sembrar; el cliente los reemplaza en el admin)
################################################################################
Todos estos valores son DEMO. Se siembran con la marca es_demo = 'S' y el
admin muestra una alerta "Datos de demostración, reemplácelos" mientras
alguno siga siendo demo. No se usan en ningún archivo fuera de la semilla.
  Razón social:     Transportes Elio S.A.C.
  Nombre comercial: Transportes Elio
  RUC:              20600000000 (DEMO)
  Lema:             Combustible y carga que llegan seguros   (texto del hero)
  Oficina Lima:     Av. Demo 123, Lima, Perú (DEMO)
  Planta Arequipa:  Sachaca, Arequipa, Perú (dirección exacta DEMO: Calle Demo 456)
  Horario:          Lun – Vie: 8:00 – 18:00 · Sáb: 8:00 – 13:00 (DEMO)
  Teléfono Lima:    +51 01 000 0000 (DEMO)
  Teléfono Arequipa:+51 054 000 000 (DEMO)
  WhatsApp:         51900000000 (DEMO) → https://wa.me/51900000000
  Mensaje WhatsApp: "Hola, quisiera información sobre sus servicios de transporte."
  Correo comercial: comercial.demo@transporteselio.com (DEMO)
  Correo RR. HH.:   rrhh.demo@transporteselio.com (DEMO)  ← destino de postulaciones
  Correo SGI:       sgi.demo@transporteselio.com (DEMO)
  Facebook:         https://www.facebook.com/TransportesElioSac  (está en la plantilla)
  YouTube (video):  https://www.youtube.com/watch?v=7KI2UTv_Dk4   (está en la plantilla)
  LinkedIn / Instagram / TikTok: vacíos (no se muestran si están vacíos)
  Mapa:             coordenadas DEMO de Lima y Arequipa (embed opcional)
  Logo:             el de template\assets\images (sin alterar)
Regla: si un campo está vacío, el elemento que lo usa no se pinta
(nunca un enlace roto, un "tel:" vacío ni un ícono huérfano).

################################################################################
# PÁGINAS, MENÚ Y SECCIONES (el HTML gana; verifica selectores)
################################################################################
Menú público (4 páginas): Inicio → /   Nosotros → /nosotros
                          Servicios → /servicios   Contacto → /contacto
Botón header: "Cotizar" → /contacto#cotizar
Bolsa de trabajo → /bolsa-trabajo. NO va en el menú principal: se llega solo
desde Contacto y desde el enlace del footer ("Trabaje con nosotros").
Comunes a todas las páginas (layout): header fijo siempre visible, menú móvil,
footer (franja con camión, bloque "Llevamos su carga con seguridad.",
columnas, contacto, wordmark, créditos fotográficos), botón WhatsApp flotante
con burbuja, botón "volver arriba" con progreso.

HTML → ruta:
  index.html          → /
  nosotros.html       → /nosotros
  servicios.html      → /servicios
  contacto.html       → /contacto
  bolsa-trabajo.html  → /bolsa-trabajo
  Legales mínimos solo si el cliente los pide (privacidad para los
  formularios: el checkbox "acepto" ya existe y enlaza a la política).

Secciones por página (orden del HTML; cada una = un bloque CMS):
INICIO (index.html)
  1 hero-full--quick   slider de fotos + kicker + título con corchete + lead
                       + botón + píldora de cotización + barra rápida (3 accesos)
  2 stats              cifras (solo las de la plantilla)
  3 services           tarjetas de servicios (svc-tiles)
  4 ops                "Cada kilómetro, bajo control." 4 tarjetas con foto
  5 mosaic             mosaico editorial + tarjeta acento + 3 columnas
  6 plant              planta propia + puntos
  7 band               "Políticas que se cumplen en ruta."
  8 coverage           mapa de cobertura
  9 clients            logos de clientes (solo los de la plantilla)
  10 cta               CTA con foto + ruta Lima–Arequipa animada
NOSOTROS (nosotros.html)
  1 hero-full--page  2 mv (misión/visión)  3 about-video  4 history #historia
  5 values  6 sgi #sgi (+ políticas #politicas)  7 about-certs  8 cta
SERVICIOS (servicios.html)
  1 hero-full--page (+ lista de 3 servicios)  2 svc-fuel #combustibles
  3 svc-cargo #carga-general  4 svc-escort #escolta  5 facilities #instalaciones
  6 units #unidades  7 people #personal  8 driver #capacitacion  9 process  10 cta
CONTACTO (contacto.html)
  1 hero-full--page  2 channels-section (canales)  3 contact-form-section #cotizar
  (form#form-contacto: nombre, empresa, correo, telefono, tipo, mensaje, acepto)
  4 sites #sedes (sedes; salen de Información corporativa)
BOLSA DE TRABAJO (bolsa-trabajo.html)
  1 hero-full--page  2 perks  3 jobs #convocatorias (hoy assets/data/puestos.js)
  4 hiring (proceso)  5 apply #postular
  (form#form-postulacion: puesto, nombre, dni, correo, telefono, ciudad,
   licencia, experiencia, cv, mensaje, acepto)

Se conservan: clases CSS, ids de anclas, data-* que usa el JS (data-split,
data-hero-fade, data-zoom, data-3d, data-stagger, data-wordmark, data-to-top,
data-wa…), y los 12 módulos JS de template\assets\js. GSAP y Lucide se cargan
una sola vez. prefers-reduced-motion se respeta.

################################################################################
# MODELO CMS (canvas) — UNA SOLA ESTRUCTURA, NO TABLA POR SECCIÓN NUEVA
################################################################################
Fase 0 decide si se reutilizan tablas web_* existentes del motor o se crean
estas tres (recomendación por defecto si las web_* no encajan):
  web_pagina        id, slug (inicio|nosotros|servicios|contacto|bolsa-trabajo),
                    titulo_seo, descripcion_seo, og_imagen, Activo S/N, timestamps
  web_seccion       id, id_pagina FK, tipo (hero|stats|services|ops|mosaic|…),
                    ancla, orden, visible S/N, contenido JSON (textos, imágenes,
                    botones), Activo S/N, timestamps
  web_seccion_item  id, id_seccion FK, orden, visible S/N, contenido JSON,
                    Activo S/N, timestamps   (tarjetas, cifras, fotos, pasos,
                    valores, clientes, slides del hero…)
Información corporativa (una fila, más hijos):
  web_empresa       razón social, nombre comercial, RUC, lema, logo, logo_footer,
                    favicon, correos (comercial, rrhh, sgi), whatsapp, mensaje_wa,
                    texto burbuja WA, horario, es_demo S/N, timestamps
  web_empresa_sede  nombre, tipo (oficina|planta), dirección, ciudad, teléfono,
                    correo, horario, lat, lng, orden, visible S/N
  web_empresa_red   red (facebook|youtube|linkedin|instagram|tiktok), url, orden, visible S/N
  web_certificacion nombre, norma, imagen, vigente_hasta, estado, orden, visible
Formularios:
  web_cotizacion    campos de form-contacto + ip + user_agent + estado
                    (nuevo|atendido|descartado) + created_at
  web_convocatoria  id_slug, titulo, area, ciudad, modalidad, publicado, cierre,
                    resumen, requisitos JSON, es_ejemplo S/N, orden, visible
                    (reemplaza puestos.js; mismas reglas de fecha de cierre)
  web_postulacion   campos de form-postulacion + ruta_cv + id_convocatoria NULL
                    (postulación espontánea) + estado + created_at
Si una tabla web_* del motor ya cubre algo (p. ej. web_contacto_mensaje,
web_header, web_footer, metadatos_paginas, sistema_menu), se REUTILIZA y se
documenta. No se crean tablas paralelas a una existente.

Reglas CMS:
- El cliente no escribe HTML libre. Texto enriquecido solo TinyMCE intro
  (undo | bold | italic | link | removeformat); el resto, campos separados.
- El "acento" del título (palabra subrayada, text-accent) es un campo aparte.
- Mostrar / ocultar sección y ítem: interruptor visible S/N.
- Reordenar: arrastrar en el panel; guarda orden.
- Eliminar: borrado lógico (Activo='N'), con confirmación. Se puede restaurar.
- Duplicar ítem: sí (tarjetas, cifras, fotos).
- Agregar sección: solo de los tipos que existen en la plantilla, y solo en
  la página a la que pertenece ese tipo (no constructor libre).
- Validación: textos con longitud máxima según el diseño (títulos ~60,
  lead ~180), imágenes con tamaño mínimo y alt obligatorio.
- Imágenes: disco public_imagenes vía FileController; se generan .webp y
  -sm.webp como en la plantilla. Créditos: cada imagen tiene autor, fuente y
  licencia opcionales; el footer lista solo las de la página.
- Borrador / Publicar: los cambios se guardan como borrador y se publican
  con un botón (o publicación directa si el motor no lo soporta; Fase 0 dice).
- Caché: al publicar, view:clear / cache de la página afectada.

################################################################################
# REGLAS DE NEGOCIO Y TÉCNICAS
################################################################################
CAPA 1 se usa, no se rediseña: JWT, roles, sistema_menu, FileController,
MetadatosPaginaController, EmailTemplate, AppFaviconController, CmsPanelRoot.
- API { success, message, result }. Activo = S / N.
- PHP 8.2. Sin stored procedures. Sin paquetes que exijan PHP 8.3+.
- Eloquent o Query Builder. Migraciones nuevas idempotentes
  (Schema::hasTable / hasColumn). Sin DELETE masivo: Activo='N'.
- Formularios:
  · Validación en servidor (FormRequest) igual a la del JS de la plantilla.
  · Honeypot + throttle por IP (p. ej. 5/min). Sin CAPTCHA de terceros salvo OK.
  · CV: PDF/DOC/DOCX, máx. 5 MB, guardado fuera de public (disco privado),
    descarga solo desde el admin autenticado.
  · Correo de aviso a comercial (cotización) y rrhh (postulación), leídos de
    web_empresa. Respuesta automática opcional al remitente.
  · En local / pruebas se usa MAIL_MAILER=log. No se envían correos reales
    sin mi OK.
- SEO: title y description por página desde web_pagina; JSON-LD
  Organization + LocalBusiness con datos de web_empresa (sin datos demo en
  producción: si es_demo='S', no se emite JSON-LD de contacto); OG; sitemap.xml
  con las 5 rutas; robots.txt.
- Accesibilidad y rendimiento iguales a la plantilla (skip-link, foco,
  aria, lazy-loading, imágenes con width/height).

Desactivar (sistema_menu Activo='N' y rutas web comentadas o redirigidas a /;
no borrar tablas ni vistas):
  tienda, categorías, productos, ofertas, promociones, cupones, carrito,
  checkout, pasarelas (Culqi, Izipay, PayPal, Stripe), pedidos, balance,
  clientes web, wishlist, ratings, libro de reclamaciones de pedidos, envíos,
  ubigeo de envío, popup promo, newsletter, lookbook, hot wheels, cajas,
  planes, maquinarias, galería, videos, publicaciones, FAQ Rossety,
  testimonios, login/registro de clientes, Google OAuth de clientes.
  (Libro de reclamaciones: Fase 0 pregunta si el cliente lo quiere; por
  defecto queda desactivado porque no está en la plantilla.)

NO renombres clases, controladores ni namespaces internos del motor
(Rossety*, LiamPageData, LiamVercceliController…): rompería rutas. Se dejan de
usar o se envuelven en un agregador nuevo App\Support\ElioPageData.
NO hagas replace masivo de "rossety|liam|valento" sobre el repo.
Sí limpias todo texto VISIBLE: BD, fallbacks Blade, correos, OG, JSON-LD,
placeholders del admin, título y favicon del admin.

################################################################################
# FASE 0 — SOLO ANÁLISIS. CERO EDICIONES. LUEGO PARA.
################################################################################
Lee los 5 HTML de template\, assets\js (main, forms, careers, contact,
hero-slider, animations), assets\data\puestos.js, image-credits.json,
routes/web.php, routes/api.php, RossetyController, App\Support\Rossety*,
LiamPageData, las migraciones web_* y transporte-frontend/src/app/routes.jsx
más las pantallas de header, footer, slider, nosotros, contacto, whatsapp,
metadatos, favicon, email templates y el CMS (CmsPanelRoot).

Entrega en el chat:
1. Matriz: Página | Sección | Selector real | ¿Existe en motor? | Tabla |
   Acción (Reutilizar | Extender | Crear | Desactivar) | Pantalla admin | ¿Migración?
2. Propuesta de modelo CMS: qué tablas web_* se reutilizan y cuáles se crean
   (las de este prompt u otras), con columnas. Una sola recomendación.
3. Inventario de lo que se desactiva (menú admin, rutas web, rutas api).
4. Inventario de marca anterior VISIBLE (BD, Blade, correos, admin):
   archivo / tabla y texto. Separado de CÓDIGO INTERNO que no se toca.
5. Plan de semillas seed_elio_{modulo}: tabla, textos exactos del HTML,
   imágenes, datos demo, qué filas viejas pasan a Activo='N'. Sin PHP aún.
6. Riesgos (formularios, subida de CV, correos, SEO, rutas que se apagan).
7. No escribas docs/FASE0_ELIO.md hasta que yo diga "guarda la Fase 0".

################################################################################
# FASE R — LIMPIEZA. SOLO TRAS "OK Fase R"
################################################################################
R.1 Migración nueva *_elio_disable_shop_modules.php: Activo='N' en
    sistema_menu de todo lo listado en "Desactivar".
R.2 Rutas web de comercio fuera (redirección 301 a / o 404 limpio).
R.3 Quitar fallbacks Blade y placeholders del admin con marca anterior.
R.4 Título, favicon y logo del admin: Transportes Elio.
R.5 Verificar en la web renderizada (no grep ciego): 0 veces Rossety, Liam,
    Vercceli, Valento, "tienda", "carrito" en las 5 páginas.

################################################################################
# FASE A — WEB PÚBLICA. SOLO TRAS "OK Fase A". PÁGINA POR PÁGINA.
################################################################################
A.1 Copiar template\assets a public\temp_elio\ (o la ruta que defina Fase 0).
    Layout nuevo resources/views/web/base_elio.blade.php con header, footer,
    WhatsApp flotante, volver arriba y scripts de la plantilla, sin duplicar
    librerías.
A.2 Controlador nuevo Web\ElioController + App\Support\ElioPageData::{pagina}()
    que entrega secciones visibles ordenadas + empresa + sedes + redes.
A.3 Un partial Blade por tipo de sección: views/web/elio/sections/{tipo}.blade.php.
    Cero copy fijo en Blade: si falta el dato, no se pinta ese elemento.
A.4 Orden de trabajo: layout → Inicio → Nosotros → Servicios → Contacto →
    Bolsa de trabajo. Al cerrar cada página: archivos tocados, tablas,
    captura 1440 px y 375 px, consola sin errores.
A.5 Formularios: endpoints POST /api/web/cotizacion y /api/web/postulacion
    (o los que ya tenga el motor). forms.js deja de simular y llama al
    endpoint conservando mensajes, estados y accesibilidad de la plantilla.
A.6 Convocatorias desde BD (reemplaza puestos.js) con el mismo render de
    careers.js; si no hay puestos, aviso + postulación espontánea.
A.7 Semillas 2026_MM_DD_seed_elio_{modulo}.php: texto exacto de la plantilla,
    datos demo de empresa marcados es_demo='S', convocatorias de ejemplo
    marcadas es_ejemplo='S'.
A.8 SEO, sitemap.xml, robots.txt, JSON-LD (regla demo arriba).
php artisan view:clear. Verificar las 5 páginas contra la plantilla.

################################################################################
# FASE B — ADMIN CANVAS. MÓDULO POR MÓDULO. SOLO TRAS "OK Fase B".
################################################################################
Preview con las clases y el CSS de la plantilla (misma vista que la web).
Panel lateral CmsPanelRoot 330 px (useCmsPanelLayout + useCmsPanelPush).
Zona editable: borde naranja y lápiz al pasar; clic abre el campo en el panel,
sin modales. Clic en imagen: subir / reemplazar / recortar proporción fija /
alt / crédito (CmsStorageImage, cmsPublicImageUrlCandidates).
Barra por sección: ojo (mostrar/ocultar), flechas o arrastre (orden),
duplicar, eliminar. Barra por página: Vista escritorio / móvil, Publicar.
Guardar por el endpoint existente o el nuevo (JSON / FormData).
pnpm run build:production al cerrar cada módulo. Si el build falla, no está hecho.

Menú admin (migración nueva *_elio_cms_menu.php; Activo='N' en lo viejo):
  Sitio Web — Transportes Elio
    EMPRESA:    Información corporativa (datos, logo, favicon), Sedes,
                Redes sociales, Certificaciones, WhatsApp flotante
    PÁGINAS:    Inicio, Nosotros, Servicios, Contacto, Bolsa de trabajo
                (cada una abre su canvas)
    COMUNES:    Header y menú, Footer, Créditos fotográficos
    MENSAJES:   Cotizaciones (lista, detalle, estado, exportar CSV)
    BOLSA:      Convocatorias (CRUD, fechas, ejemplo S/N), Postulaciones
                (lista, filtro por puesto, descargar CV, estado)
    CONFIG:     SEO por página, Plantillas de correo, Usuarios y roles

################################################################################
# FASE C — VERIFICACIÓN
################################################################################
Cada ítem: OK, FALLA o BLOQUEADO, con URL y qué se vio.
[ ] Menú: Inicio, Nosotros, Servicios, Contacto + Cotizar; Bolsa solo desde
    Contacto y footer
[ ] Las 5 páginas en el orden y con el diseño de la plantilla (1440 y 375 px)
[ ] Animaciones de la plantilla vivas; reduced-motion las apaga
[ ] 0 textos Rossety / Liam / Valento / tienda en la web y en correos
[ ] Cambiar logo, teléfono, WhatsApp y redes en Información corporativa →
    se ven en header, footer, Contacto, Bolsa, burbuja WA y JSON-LD
[ ] Ocultar una sección, reordenar, duplicar un ítem, eliminar y restaurar →
    refrescar la web y ver el cambio
[ ] Editar texto e imagen desde el canvas → publicar → se ve igual en la web
[ ] Cotización: validación, guardado, aparece en admin, correo en log
[ ] Postulación con CV: validación de tipo/tamaño, CV privado, descarga desde admin
[ ] Convocatoria con fecha de cierre pasada no se muestra
[ ] Campo vacío (p. ej. LinkedIn) no pinta ícono ni enlace roto
[ ] Alerta de datos demo visible en el admin mientras es_demo='S'
[ ] Rutas de comercio apagadas (301 / 404)
[ ] sitemap.xml y robots.txt correctos
[ ] pnpm run build:production en verde

################################################################################
# CÓMO EJECUTAR
################################################################################
1. Ahora solo Fase 0. Cero archivos.
2. Espera: "guarda la Fase 0" | "OK Fase R" | "OK Fase A" | "OK Fase B".
3. Fase A por página. Fase B por módulo. En cada cierre: archivos, tablas,
   verificación con capturas.
4. Si algo no está en la plantilla, no lo construyas: pregúntame.
5. No inventes datos de empresa: usa los DEMO y márcalos.
6. No leas ni copies .env / .env_produccion.
7. No envíes correos reales ni publiques nada sin mi OK.
8. No renombres clases internas del motor ni edites migraciones existentes.
