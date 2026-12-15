<?php

namespace App\Support;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMText;
use DOMXPath;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Masterminds\HTML5;

/**
 * CMS tipo canvas de Transportes Elio.
 *
 * La plantilla (resources/elio/*.html) es la fuente del diseño. En cada render:
 *   1. se marca cada sección, texto, título, imagen, enlace, ícono y lista
 *      con claves estables derivadas de la estructura de la plantilla;
 *   2. se aplica el contenido guardado en web_seccion (publicado o borrador);
 *   3. en la web pública se quitan las marcas; en la vista previa del admin se
 *      conservan y se inyecta el editor (public/assets/cms/canvas.js).
 *
 * Documento por página (JSON en web_seccion.contenido / contenido_borrador, una fila por sección):
 *   { visible: bool, orden: int, fields: { clave: valor }, lists: { lista: [ {tpl, visible, fields} ] } }
 *
 * La página "comun" guarda encabezado, menú móvil, pie y WhatsApp: se aplica en las 5 páginas.
 */
class ElioCms
{
    /** slug => archivo de la plantilla */
    public const PAGINAS = [
        'inicio'        => 'index',
        'nosotros'      => 'nosotros',
        'servicios'     => 'servicios',
        'contacto'      => 'contacto',
        'bolsa-trabajo' => 'bolsa-trabajo',
        'servicio-combustibles' => 'servicio-combustibles',
        'servicio-carga'        => 'servicio-carga',
        'servicio-escolta'      => 'servicio-escolta',
        'venta-unidades'        => 'venta-unidades',
    ];

    /** Plantillas que no se editan en el lienzo: su contenido sale de otro módulo del panel. */
    private const INTERNAS = [
        'venta-unidad' => 'venta-unidad', // ficha de una unidad en venta (App\Support\ElioUnidades)
    ];

    /** slug => URL pública (las páginas de cada servicio cuelgan de /servicios) */
    public const RUTAS = [
        'inicio'                => '/',
        'nosotros'              => '/nosotros',
        'servicios'             => '/servicios',
        'servicio-combustibles' => '/servicios/transporte-de-combustibles',
        'servicio-carga'        => '/servicios/carga-general',
        'servicio-escolta'      => '/servicios/camioneta-de-escolta',
        'venta-unidades'        => '/venta-de-unidades',
        'contacto'              => '/contacto',
        'bolsa-trabajo'         => '/bolsa-trabajo',
    ];

    /** Páginas de detalle de servicio: slug => [nombre del servicio, ancla en /servicios] */
    public const SERVICIOS = [
        'servicio-combustibles' => ['Transporte de combustibles líquidos', 'combustibles'],
        'servicio-carga'        => ['Transporte de carga en general', 'carga-general'],
        'servicio-escolta'      => ['Camioneta de escolta', 'escolta'],
    ];

    public const COMUN = 'comun';

    /** Título, descripción e imagen al compartir que trae la plantilla (los usa la web si el panel los deja vacíos). */
    public static function seoPlantilla(string $slug): array
    {
        $archivo = self::PAGINAS[$slug] ?? null;
        $html = $archivo ? (string) @file_get_contents(resource_path("elio/{$archivo}.html")) : '';
        $leer = fn (string $re) => preg_match($re, $html, $m) ? html_entity_decode(trim($m[1]), ENT_QUOTES | ENT_HTML5, 'UTF-8') : '';
        $imagen = $leer('/<meta\s+property="og:image"\s+content="([^"]*)"/i');

        return [
            'titulo'      => $leer('/<title>(.*?)<\/title>/is'),
            'descripcion' => $leer('/<meta\s+name="description"\s+content="([^"]*)"/i'),
            'imagen'      => $imagen !== '' ? self::abs($imagen) : '',
        ];
    }

    /** URL pública (ruta) de una página. */
    public static function ruta(string $slug): string
    {
        return self::RUTAS[$slug] ?? '/' . $slug;
    }

    /** Bloques comunes a todas las páginas: selector XPath => [clave, etiqueta] */
    private const GLOBALES = [
        "//header[contains(concat(' ',normalize-space(@class),' '),' site-header ')]" => ['encabezado', 'Encabezado'],
        "//*[@id='mobile-menu']"                                                     => ['menu-movil', 'Menú móvil'],
        "//footer[contains(concat(' ',normalize-space(@class),' '),' site-footer ')]" => ['pie', 'Pie de página'],
        "//div[@data-wa]"                                                             => ['whatsapp', 'Botón de WhatsApp'],
    ];

    /** Zonas que no se editan desde el lienzo (navegación, formularios, controles). */
    private const SALTAR_CLASES = ['wa__btn', 'footer-credits', 'hero-slider__ui', 'menu-toggle', 'jobs__list', 'jobs-filter'];
    private const SALTAR_TAGS = ['script', 'style', 'svg', 'form', 'button', 'select', 'noscript', 'template', 'iframe'];

    /** Fuerza "movimiento reducido" dentro de las vistas previas del panel. */
    private const SIN_ANIMACION = "window.__ELIO_CMS__=1;(function(){var m=window.matchMedia.bind(window);window.matchMedia=function(q){if(/prefers-reduced-motion/.test(q)){return{matches:true,media:q,onchange:null,addListener:function(){},removeListener:function(){},addEventListener:function(){},removeEventListener:function(){},dispatchEvent:function(){return false}}}return m(q)}})();";

    private const ATTRS = ['data-cms-t', 'data-cms-k', 'data-cms-href', 'data-cms-img', 'data-cms-icon', 'data-cms-cap', 'data-cms-vid',
        'data-cms-label', 'data-cms-list', 'data-cms-tpl', 'data-cms-i', 'data-cms-sec', 'data-cms-scope', 'data-cms-hidden', 'data-cms-item-label', 'data-cms-skip'];

    private HTML5 $html5;

    /** Datos de una página interna: titulo, descripcion, ruta, imagen, noindex, estatica, nombre, padre, schema. */
    private array $interna = [];

    public function __construct()
    {
        $this->html5 = new HTML5(['disable_html_ns' => true]);
    }

    /* ======================================================================
     |  Render
     * ==================================================================== */

    /** HTML público (con caché hasta publicar). */
    public static function publico(string $slug): string
    {
        return Cache::remember(self::claveCache($slug), now()->addDay(), fn () => (new self())->render($slug, false));
    }

    /** Página interna (p. ej. la ficha de una unidad) con su propio título, dirección y datos para buscadores. */
    public static function paginaInterna(string $slug, array $datos): string
    {
        $crear = function () use ($slug, $datos) {
            $cms = new self();
            $cms->interna = $datos;

            return $cms->render($slug, false);
        };

        return ! empty($datos['estatica'])
            ? $crear()
            : Cache::remember(self::claveCache($slug) . '_' . md5(json_encode($datos)), now()->addDay(), $crear);
    }

    private static function claveCache(string $slug): string
    {
        // La clave cambia también al modificar una plantilla (deploy o git pull): nunca se sirve HTML viejo
        // La caché se renueva si cambian las plantillas, este archivo o los datos de la empresa (p. ej. el WhatsApp).
        $plantillas = max(array_map('filemtime', array_merge(glob(resource_path('elio/*.html')) ?: [], [__FILE__])));
        $empresa = self::empresa();
        $plantillas .= '_' . md5((string) ($empresa->updated_at ?? '') . (string) ($empresa->whatsapp ?? ''));

        return 'elio_cms_html_' . $slug . '_' . self::version() . '_' . $plantillas . '_' . date('Ymd') . (config('elio.bolsa_activa') ? '_b' : '')
            . '_' . substr(md5(self::urlSitio()), 0, 8);
    }

    /**
     * Dirección pública del sitio (sin barra final). ELIO_SITE_URL la fija
     * (p. ej. https://www.dominio.pe); si no está, se usa el dominio de la visita.
     * Así el canonical, Open Graph y el sitemap nunca apuntan a otro dominio.
     */
    public static function urlSitio(): string
    {
        $fija = trim((string) config('elio.url_sitio'));
        if ($fija !== '') {
            return rtrim($fija, '/');
        }
        $req = app()->bound('request') ? request() : null;
        if ($req && $req->getHost()) {
            return rtrim($req->getSchemeAndHttpHost(), '/');
        }

        return rtrim((string) config('app.url'), '/');
    }

    /** URL absoluta dentro del sitio público. */
    public static function abs(string $ruta): string
    {
        if (preg_match('#^https?://#i', $ruta)) {
            return $ruta;
        }

        return self::urlSitio() . '/' . ltrim($ruta, '/');
    }

    /** Invalida la caché del sitio público (al publicar o al cambiar convocatorias). */
    public static function limpiarCache(): void
    {
        Cache::forever('elio_cms_version', (string) microtime(true));
    }

    private static function version(): string
    {
        return (string) Cache::get('elio_cms_version', '0');
    }

    public function render(string $slug, bool $preview): string
    {
        $archivo = self::PAGINAS[$slug] ?? ($this->interna ? self::INTERNAS[$slug] ?? null : null);
        abort_unless($archivo, 404);

        $dom = $this->html5->loadHTML(file_get_contents(resource_path("elio/{$archivo}.html")));
        $xp = new DOMXPath($dom);

        $docPagina = $this->documento($slug, $preview);
        $docComun = $this->documento(self::COMUN, $preview);

        // 1. Secciones de la página (hijos directos de <main>)
        $main = $xp->query('//main')->item(0);
        $secciones = [];
        if ($main instanceof DOMElement) {
            $usadas = [];
            $orden = 0;
            foreach (iterator_to_array($main->childNodes) as $n) {
                if (! $n instanceof DOMElement) {
                    continue;
                }
                $clave = $this->claveSeccion($n, $usadas);
                $this->marcarSeccion($n, $clave, $this->etiquetaSeccion($n, $clave), 'pagina');
                $this->anotar($n);
                $secciones[] = ['el' => $n, 'clave' => $clave, 'orden' => $orden++];
            }
        }

        // 2. Bloques comunes
        foreach (self::GLOBALES as $q => [$clave, $etiqueta]) {
            $el = $xp->query($q)->item(0);
            if ($el instanceof DOMElement) {
                $this->marcarSeccion($el, $clave, $etiqueta, 'comun');
                $this->anotar($el);
                $this->aplicarSeccion($el, $docComun[$clave] ?? null, $preview);
            }
        }

        // 3. Contenido, visibilidad y orden de las secciones de la página
        foreach ($secciones as &$s) {
            $c = $docPagina[$s['clave']] ?? null;
            $this->aplicarSeccion($s['el'], $c, $preview);
            if (is_array($c) && isset($c['orden']) && is_numeric($c['orden'])) {
                $s['orden'] = (int) $c['orden'];
            }
        }
        unset($s);
        if ($main instanceof DOMElement && $secciones) {
            $ordenadas = $secciones;
            usort($ordenadas, fn ($a, $b) => $a['orden'] <=> $b['orden']);
            foreach ($ordenadas as $s) {
                if ($s['el']->parentNode) {
                    $main->appendChild($s['el']);
                }
            }
        }

        // Carruseles infinitos: los grupos copia repiten el primero
        foreach ($xp->query("//*[contains(concat(' ',normalize-space(@class),' '),' marquee__track ')]") as $track) {
            $grupos = $this->hijos($track);
            foreach (array_slice($grupos, 1) as $g) {
                while ($g->firstChild) {
                    $g->removeChild($g->firstChild);
                }
                foreach ($this->hijos($grupos[0]) as $h) {
                    if ($h->hasAttribute('data-cms-hidden')) {
                        continue;
                    }
                    $c = $h->cloneNode(true);
                    foreach ((new DOMXPath($dom))->query('descendant-or-self::*', $c) as $e) {
                        foreach (self::ATTRS as $a) {
                            $e->removeAttribute($a);
                        }
                        if (strtolower($e->nodeName) === 'img') {
                            $e->setAttribute('alt', '');
                        }
                    }
                    $g->appendChild($c);
                }
            }
        }

        // Ítems sin contenido propio: índice = posición original
        foreach ($xp->query('//*[@data-cms-tpl and not(@data-cms-i)]') as $o) {
            $o->setAttribute('data-cms-i', $o->getAttribute('data-cms-tpl'));
        }

        $this->whatsapp($xp);
        $this->extras($dom, $xp, $slug, $preview);

        if (! $preview) {
            $this->limpiarMarcas($xp);
        }

        return $this->html5->saveHTML($dom);
    }

    /** Número de WhatsApp en formato internacional (solo dígitos). Un número peruano de 9 dígitos recibe el 51. */
    public static function numeroWhatsapp(?string $valor): string
    {
        $d = preg_replace('/\D+/', '', (string) $valor);
        if (strlen($d) === 9 && str_starts_with($d, '9')) {
            $d = '51' . $d;
        }

        return strlen($d) >= 10 && strlen($d) <= 15 ? $d : '';
    }

    /** Fila de datos de la empresa (o null). */
    private static function empresa(): ?object
    {
        try {
            return Schema::hasTable('web_empresa') ? DB::table('web_empresa')->first() : null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** Enlace directo a WhatsApp con el mensaje inicial, o '' si no hay número válido. */
    public static function enlaceWhatsapp(): string
    {
        $e = self::empresa();
        $numero = self::numeroWhatsapp($e->whatsapp ?? '');
        if ($numero === '') {
            return '';
        }
        $mensaje = trim((string) ($e->whatsapp_mensaje ?? ''));

        return 'https://wa.me/' . $numero . ($mensaje !== '' ? '?text=' . rawurlencode($mensaje) : '');
    }

    /** Botón flotante: abre WhatsApp con el número de la empresa; sin número sigue llevando al formulario. */
    private function whatsapp(DOMXPath $xp): void
    {
        $caja = $xp->query('//div[@data-wa]')->item(0);
        if (! $caja instanceof DOMElement) {
            return;
        }
        $e = self::empresa();
        if ($e && ($e->whatsapp_visible ?? 'S') === 'N') {
            $caja->parentNode?->removeChild($caja);

            return;
        }
        $url = self::enlaceWhatsapp();
        $btn = $xp->query(".//a[contains(concat(' ',normalize-space(@class),' '),' wa__btn ')]", $caja)->item(0);
        if ($url !== '' && $btn instanceof DOMElement) {
            $btn->setAttribute('href', $url);
            $btn->setAttribute('target', '_blank');
            $btn->setAttribute('rel', 'noopener');
        }
    }

    /** Contenido por sección: borrador (preview) o publicado. */
    public function documento(string $slug, bool $borrador): array
    {
        $idPagina = DB::table('web_pagina')->where('slug', $slug)->value('id_pagina');
        if (! $idPagina) {
            return [];
        }
        $out = [];
        $filas = DB::table('web_seccion')->where('id_pagina', $idPagina)->where('Activo', 'S')->get();
        foreach ($filas as $f) {
            $raw = $borrador ? ($f->contenido_borrador ?? $f->contenido) : $f->contenido;
            $json = $raw ? json_decode($raw, true) : null;
            if (is_array($json)) {
                $out[$f->tipo] = $json;
            }
        }

        return $out;
    }

    /* ======================================================================
     |  Anotación (claves estables a partir de la plantilla)
     * ==================================================================== */

    private function marcarSeccion(DOMElement $el, string $clave, string $etiqueta, string $scope): void
    {
        $el->setAttribute('data-cms-sec', $clave);
        $el->setAttribute('data-cms-scope', $scope);
        $el->setAttribute('data-cms-label', $etiqueta);
    }

    private function claveSeccion(DOMElement $el, array &$usadas): string
    {
        $base = '';
        if ($el->hasAttribute('aria-labelledby')) {
            $base = preg_replace('/-(title|titulo)$/', '', $el->getAttribute('aria-labelledby'));
        } elseif ($el->hasAttribute('id')) {
            $base = $el->getAttribute('id');
        } else {
            $clases = array_values(array_filter(preg_split('/\s+/', $el->getAttribute('class')), fn ($c) => $c && ! in_array($c, ['section', 'section--soft', 'section--tight', 'on-blue'], true)));
            $base = $clases[0] ?? $el->nodeName;
        }
        $base = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($base)), '-') ?: 'seccion';
        $clave = $base;
        $i = 2;
        while (isset($usadas[$clave])) {
            $clave = $base . '-' . $i++;
        }
        $usadas[$clave] = true;

        return $clave;
    }

    /** Usa el comentario HTML que precede a la sección (p. ej. "BANNER GRANDE"). */
    private function etiquetaSeccion(DOMElement $el, string $clave): string
    {
        $n = $el->previousSibling;
        while ($n && $n instanceof DOMText && trim($n->textContent) === '') {
            $n = $n->previousSibling;
        }
        if ($n && $n->nodeType === XML_COMMENT_NODE) {
            $t = trim(preg_replace('/[=\-]{2,}/', ' ', $n->textContent));
            $t = trim(preg_replace('/\(.*?\)/', '', $t));
            $t = trim(preg_replace('/^\d+[\s.:·\-]*/u', '', $t)); // "01 COMBUSTIBLES" → "COMBUSTIBLES"
            if ($t !== '') {
                $t = mb_strtolower($t);

                return mb_strtoupper(mb_substr($t, 0, 1)) . mb_substr($t, 1);
            }
        }

        return ucfirst(str_replace('-', ' ', $clave));
    }

    private function anotar(DOMElement $raiz): void
    {
        $cont = [];
        $this->recorrer($raiz, $cont, false, true);
    }

    private function saltar(DOMElement $el): bool
    {
        if (in_array(strtolower($el->nodeName), self::SALTAR_TAGS, true)) {
            return true;
        }
        $clases = preg_split('/\s+/', $el->getAttribute('class'));
        foreach (self::SALTAR_CLASES as $c) {
            if (in_array($c, $clases, true)) {
                return true;
            }
        }
        if ($el->getAttribute('aria-hidden') === 'true' && ! $el->hasAttribute('data-wordmark') && $el->getElementsByTagName('img')->length === 0) {
            return true;
        }

        return $el->hasAttribute('data-cms-skip');
    }

    private function clave(array &$cont, string $p): string
    {
        $cont[$p] = ($cont[$p] ?? 0) + 1;

        return $p . $cont[$p];
    }

    /**
     * @param bool $enItem  dentro de un ítem de lista: no se detectan listas anidadas
     * @param bool $raiz    el propio elemento raíz de la sección
     */
    private function recorrer(DOMElement $el, array &$cont, bool $enItem, bool $raiz = false): void
    {
        if (! $raiz && $this->saltar($el)) {
            return;
        }
        $tag = strtolower($el->nodeName);

        if ($tag === 'img') {
            $el->setAttribute('data-cms-img', $this->clave($cont, 'img'));

            return;
        }
        if ($tag === 'i' && $el->hasAttribute('data-lucide')) {
            $p = $el->parentNode instanceof DOMElement ? $el->parentNode->getAttribute('class') : '';
            $padre = $el->parentNode;
            $soloIcono = $padre instanceof DOMElement && strtolower($padre->nodeName) === 'a' && trim($padre->textContent) === '';
            if (str_contains($p, 'icon') || $soloIcono) {
                $el->setAttribute('data-cms-icon', $this->clave($cont, 'ico'));
            }

            return;
        }
        if ($el->hasAttribute('data-caption')) {
            $el->setAttribute('data-cms-cap', $this->clave($cont, 'cap'));
        }
        if ($el->hasAttribute('data-video-id')) {
            $el->setAttribute('data-cms-vid', $this->clave($cont, 'vid'));
        }
        if ($tag === 'a' && ! $raiz) {
            $href = $el->getAttribute('href');
            if ($href !== '' && ! str_starts_with($href, '#')) {
                $el->setAttribute('data-cms-href', $this->clave($cont, 'url'));
            }
        }

        // Títulos con líneas (data-split) o palabra resaltada
        if (! $raiz && $this->esTitulo($el)) {
            $el->setAttribute('data-cms-t', $this->clave($cont, 'tit'));
            $el->setAttribute('data-cms-k', 'title');
            $el->setAttribute('data-cms-label', 'Título');

            return;
        }

        if (! $raiz && $this->tieneTextoDirecto($el)) {
            $el->setAttribute('data-cms-t', $this->clave($cont, 'txt'));
            $el->setAttribute('data-cms-k', 'text');
            $el->setAttribute('data-cms-label', $this->etiquetaCampo($el));
        }

        // Carrusel infinito: solo se edita el primer grupo; los demás lo copian
        if (str_contains(' ' . $el->getAttribute('class') . ' ', ' marquee__track ')) {
            $grupos = $this->hijos($el);
            foreach (array_slice($grupos, 1) as $g) {
                $g->setAttribute('data-cms-skip', '1');
            }
            if ($grupos) {
                $this->recorrer($grupos[0], $cont, $enItem);
            }

            return;
        }

        // ¿Lista de ítems repetidos?
        if (! $enItem && $this->esLista($el)) {
            $el->setAttribute('data-cms-list', $this->clave($cont, 'lista'));
            $i = 0;
            foreach ($this->hijos($el) as $h) {
                $h->setAttribute('data-cms-tpl', (string) $i++);
                $sub = [];
                $this->recorrer($h, $sub, true);
            }

            return;
        }

        foreach ($this->hijos($el) as $h) {
            $this->recorrer($h, $cont, $enItem);
        }
    }

    /** @return DOMElement[] */
    private function hijos(DOMElement $el): array
    {
        $out = [];
        foreach ($el->childNodes as $n) {
            if ($n instanceof DOMElement) {
                $out[] = $n;
            }
        }

        return $out;
    }

    private function esTitulo(DOMElement $el): bool
    {
        $xp = new DOMXPath($el->ownerDocument);
        if ($xp->query("./span[contains(concat(' ',normalize-space(@class),' '),' line ')]", $el)->length) {
            return true;
        }
        if (preg_match('/^h[1-6]$/', strtolower($el->nodeName))
            && $xp->query(".//*[contains(concat(' ',normalize-space(@class),' '),' text-accent ')]", $el)->length) {
            return true;
        }

        return false;
    }

    private function tieneTextoDirecto(DOMElement $el): bool
    {
        foreach ($el->childNodes as $n) {
            if ($n instanceof DOMText && trim($n->textContent) !== '') {
                return true;
            }
        }

        return false;
    }

    private function esLista(DOMElement $el): bool
    {
        $h = $this->hijos($el);
        if (count($h) < 2) {
            return false;
        }
        $firma = fn (DOMElement $e) => strtolower($e->nodeName) . '|' . (preg_split('/\s+/', trim($e->getAttribute('class')))[0] ?? '');
        $f0 = $firma($h[0]);
        foreach ($h as $e) {
            if ($firma($e) !== $f0) {
                return false;
            }
        }
        // Las líneas de un título no son una lista
        if (str_ends_with($f0, '|line')) {
            return false;
        }
        // Debe haber algo editable dentro
        foreach ($h as $e) {
            if (trim($e->textContent) !== '' || $e->getElementsByTagName('img')->length || $e->getElementsByTagName('a')->length) {
                return true;
            }
        }

        return false;
    }

    private function etiquetaCampo(DOMElement $el): string
    {
        $tag = strtolower($el->nodeName);
        $c = ' ' . $el->getAttribute('class') . ' ';
        return match (true) {
            str_contains($c, 'eyebrow'), str_contains($c, 'kicker') => 'Etiqueta superior',
            $el->hasAttribute('data-count') => 'Cifra',
            $tag === 'sup' => 'Unidad',
            str_contains($c, 'btn') => 'Texto del botón',
            $tag === 'a' => 'Texto del enlace',
            (bool) preg_match('/^h[1-6]$/', $tag) => 'Título',
            str_contains($c, 'lead') => 'Texto principal',
            str_contains($c, 'label') => 'Descripción',
            $tag === 'strong', $tag === 'b' => 'Texto destacado',
            $tag === 'small' => 'Texto pequeño',
            $tag === 'li' => 'Elemento',
            $tag === 'p' => 'Párrafo',
            default => 'Texto',
        };
    }

    /* ======================================================================
     |  Aplicar contenido
     * ==================================================================== */

    private function aplicarSeccion(DOMElement $sec, ?array $c, bool $preview): void
    {
        if (! is_array($c)) {
            return;
        }
        if (array_key_exists('visible', $c) && ! $c['visible']) {
            if ($preview) {
                $sec->setAttribute('data-cms-hidden', '1');
            } else {
                $sec->parentNode?->removeChild($sec);

                return;
            }
        }
        $xp = new DOMXPath($sec->ownerDocument);

        // Listas primero (reconstruyen ítems a partir de sus plantillas)
        foreach (($c['lists'] ?? []) as $clave => $items) {
            if (! is_array($items)) {
                continue;
            }
            $cont = $xp->query(".//*[@data-cms-list='{$this->xq($clave)}']", $sec)->item(0)
                ?? ($sec->getAttribute('data-cms-list') === $clave ? $sec : null);
            if ($cont instanceof DOMElement) {
                $this->aplicarLista($cont, $items, $preview);
            }
        }

        $this->aplicarCampos($sec, (array) ($c['fields'] ?? []), true);
    }

    private function aplicarLista(DOMElement $cont, array $items, bool $preview): void
    {
        $originales = [];
        foreach ($this->hijos($cont) as $h) {
            if ($h->hasAttribute('data-cms-tpl')) {
                $originales[(int) $h->getAttribute('data-cms-tpl')] = $h;
            }
        }
        if (! $originales) {
            return;
        }
        foreach ($originales as $o) {
            $cont->removeChild($o);
        }
        $i = 0;
        foreach ($items as $it) {
            if (! is_array($it)) {
                continue;
            }
            $tpl = $originales[(int) ($it['tpl'] ?? 0)] ?? reset($originales);
            /** @var DOMElement $nuevo */
            $nuevo = $tpl->cloneNode(true);
            $nuevo->setAttribute('data-cms-i', (string) $i);
            $visible = ! array_key_exists('visible', $it) || $it['visible'];
            if (! $visible && ! $preview) {
                $i++;
                continue;
            }
            if (! $visible) {
                $nuevo->setAttribute('data-cms-hidden', '1');
            }
            $this->aplicarCampos($nuevo, (array) ($it['fields'] ?? []), false);
            $cont->appendChild($nuevo);
            $i++;
        }
    }

    /**
     * Aplica valores a los elementos marcados dentro de $raiz, sin entrar en
     * ítems de listas (cada ítem tiene su propio ámbito de claves).
     */
    private function aplicarCampos(DOMElement $raiz, array $f, bool $esSeccion): void
    {
        if (! $f) {
            return;
        }
        foreach ($this->elementosDelAmbito($raiz) as $el) {
            if (($k = $el->getAttribute('data-cms-t')) !== '' && array_key_exists($k, $f) && is_string($f[$k])) {
                $el->getAttribute('data-cms-k') === 'title' ? $this->ponerTitulo($el, $f[$k]) : $this->ponerTexto($el, $f[$k]);
                // Campo vaciado en el panel: el elemento no ocupa espacio (ni puntos ni franjas)
                if (trim($el->textContent) === '' && ! $el->getElementsByTagName('img')->length && ! $el->getElementsByTagName('svg')->length) {
                    $el->setAttribute('data-cms-vacio', '');
                } else {
                    $el->removeAttribute('data-cms-vacio');
                }
            }
            if (($k = $el->getAttribute('data-cms-href')) !== '' && isset($f[$k]) && is_string($f[$k])) {
                $el->setAttribute('href', $f[$k]);
            }
            if (($k = $el->getAttribute('data-cms-img')) !== '' && isset($f[$k]) && is_array($f[$k])) {
                $this->ponerImagen($el, $f[$k]);
            }
            if (($k = $el->getAttribute('data-cms-icon')) !== '' && isset($f[$k]) && is_string($f[$k]) && preg_match('/^[a-z0-9-]+$/', $f[$k])) {
                $el->setAttribute('data-lucide', $f[$k]);
            }
            if (($k = $el->getAttribute('data-cms-cap')) !== '' && isset($f[$k]) && is_string($f[$k])) {
                $el->setAttribute('data-caption', $f[$k]);
            }
            if (($k = $el->getAttribute('data-cms-vid')) !== '' && isset($f[$k]) && is_string($f[$k])) {
                $id = self::youtubeId($f[$k]);
                if ($id) {
                    $el->setAttribute('data-video-id', $id);
                }
            }
        }
    }

    /** Elementos del ámbito: la raíz y sus descendientes, sin cruzar a ítems de lista. */
    private function elementosDelAmbito(DOMElement $raiz): array
    {
        $out = [$raiz];
        $pila = $this->hijos($raiz);
        while ($pila) {
            $e = array_shift($pila);
            if ($e->hasAttribute('data-cms-tpl') || $e->hasAttribute('data-cms-i')) {
                continue;
            }
            $out[] = $e;
            array_push($pila, ...$this->hijos($e));
        }

        return $out;
    }

    private function ponerTexto(DOMElement $el, string $valor): void
    {
        $valor = trim(str_replace("\r", '', $valor));
        // Enlaces y botones van en una sola línea: un salto de línea los rompe (menú, "Cotizar"…)
        for ($p = $el; $p instanceof DOMElement; $p = $p->parentNode) {
            if (in_array(strtolower($p->nodeName), ['a', 'button'], true)) {
                $valor = trim(preg_replace('/\s*\n+\s*/u', ' ', $valor));
                break;
            }
        }
        // Texto rodante del menú (span[data-text]): el duplicado debe decir lo mismo
        if ($el->hasAttribute('data-text')) {
            $el->setAttribute('data-text', $valor);
        }
        $textos = [];
        foreach (iterator_to_array($el->childNodes) as $n) {
            if (($n instanceof DOMText && trim($n->textContent) !== '') || ($n instanceof DOMElement && strtolower($n->nodeName) === 'br')) {
                $textos[] = $n;
            }
        }
        $primero = null;
        foreach ($textos as $n) {
            if ($n instanceof DOMText) {
                $primero = $n;
                break;
            }
        }
        if (! $primero) {
            return;
        }
        preg_match('/^\s*/u', $primero->textContent, $ini);
        $ultimoTxt = null;
        foreach ($textos as $n) {
            if ($n instanceof DOMText) {
                $ultimoTxt = $n;
            }
        }
        preg_match('/\s*$/u', $ultimoTxt->textContent, $fin);

        $doc = $el->ownerDocument;
        $frag = $doc->createDocumentFragment();
        $lineas = explode("\n", $valor);
        foreach ($lineas as $i => $l) {
            if ($i > 0) {
                $frag->appendChild($doc->createElement('br'));
            }
            $txt = ($i === 0 ? ($ini[0] ?? '') : '') . $l . ($i === count($lineas) - 1 ? ($fin[0] ?? '') : '');
            $frag->appendChild($doc->createTextNode($txt));
        }
        $el->insertBefore($frag, $primero);
        foreach ($textos as $n) {
            $el->removeChild($n);
        }

        if ($el->hasAttribute('data-count')) {
            $num = preg_replace('/[^0-9.]/', '', str_replace(',', '', $valor));
            if ($num !== '') {
                $el->setAttribute('data-count', $num);
            }
        }
    }

    private function ponerTitulo(DOMElement $el, string $valor): void
    {
        $doc = $el->ownerDocument;
        $xp = new DOMXPath($doc);
        $conLineas = $xp->query("./span[contains(concat(' ',normalize-space(@class),' '),' line ')]", $el)->length > 0;
        while ($el->firstChild) {
            $el->removeChild($el->firstChild);
        }
        $lineas = array_values(array_filter(array_map('trim', explode("\n", str_replace("\r", '', $valor))), fn ($l) => $l !== ''));
        foreach ($lineas as $i => $l) {
            if ($conLineas) {
                $line = $doc->createElement('span');
                $line->setAttribute('class', 'line');
                $inner = $doc->createElement('span');
                $this->conResaltado($inner, $l);
                $line->appendChild($inner);
                $el->appendChild($line);
            } else {
                if ($i > 0) {
                    $el->appendChild($doc->createElement('br'));
                }
                $this->conResaltado($el, $l);
            }
        }
    }

    /** "que llegan *seguros*" → texto + <span class="text-accent">seguros</span> */
    private function conResaltado(DOMElement $destino, string $linea): void
    {
        $doc = $destino->ownerDocument;
        $partes = preg_split('/(\*[^*]+\*)/u', $linea, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY);
        foreach ($partes as $p) {
            if (preg_match('/^\*([^*]+)\*$/u', $p, $m)) {
                $s = $doc->createElement('span');
                $s->setAttribute('class', 'text-accent');
                $s->appendChild($doc->createTextNode($m[1]));
                $destino->appendChild($s);
            } else {
                $destino->appendChild($doc->createTextNode($p));
            }
        }
    }

    private function ponerImagen(DOMElement $img, array $v): void
    {
        if (! empty($v['src']) && is_string($v['src']) && $v['src'] !== $img->getAttribute('src')) {
            $img->setAttribute('src', $v['src']);
            $img->removeAttribute('srcset');
            $img->removeAttribute('sizes');
            $img->removeAttribute('width');
            $img->removeAttribute('height');
        }
        if (isset($v['alt']) && is_string($v['alt'])) {
            $img->setAttribute('alt', $v['alt']);
        }
    }

    public static function youtubeId(string $v): ?string
    {
        $v = trim($v);
        if (preg_match('/^[A-Za-z0-9_-]{11}$/', $v)) {
            return $v;
        }
        if (preg_match('~(?:youtu\.be/|v=|embed/|shorts/)([A-Za-z0-9_-]{11})~', $v, $m)) {
            return $m[1];
        }

        return null;
    }

    private function xq(string $s): string
    {
        return str_replace("'", '', $s);
    }

    /* ======================================================================
     |  SEO, formularios, convocatorias y editor
     * ==================================================================== */

    private function extras(DOMDocument $dom, DOMXPath $xp, string $slug, bool $preview): void
    {
        $head = $xp->query('//head')->item(0);
        $pagina = DB::table('web_pagina')->where('slug', $slug)->first();

        if ($pagina) {
            if ($pagina->titulo_seo) {
                $t = $xp->query('//head/title')->item(0);
                if ($t) {
                    $t->textContent = $pagina->titulo_seo;
                }
                $this->meta($xp, "//meta[@property='og:title']", $pagina->titulo_seo);
            }
            if ($pagina->descripcion_seo) {
                $this->meta($xp, "//meta[@name='description']", $pagina->descripcion_seo);
                $this->meta($xp, "//meta[@property='og:description']", $pagina->descripcion_seo);
            }
            if ($pagina->og_imagen) {
                $this->meta($xp, "//meta[@property='og:image']", $pagina->og_imagen);
            }
        }

        if ($this->interna) {
            $t = $xp->query('//head/title')->item(0);
            if ($t) {
                $t->textContent = $this->interna['titulo'];
            }
            $this->meta($xp, "//meta[@property='og:title']", $this->interna['titulo']);
            $this->meta($xp, "//meta[@name='description']", $this->interna['descripcion']);
            $this->meta($xp, "//meta[@property='og:description']", $this->interna['descripcion']);
            $this->meta($xp, "//meta[@property='og:image']", $this->interna['imagen']);
        }

        if ($head instanceof DOMElement) {
            $putMeta = function (string $attribute, string $key, string $value) use ($dom, $xp, $head): void {
                if ($value === '') return;
                $node = $xp->query("//meta[@{$attribute}='{$key}']")->item(0);
                if (! $node instanceof DOMElement) {
                    $node = $dom->createElement('meta');
                    $node->setAttribute($attribute, $key);
                    $head->appendChild($node);
                }
                $node->setAttribute('content', $value);
            };
            $title = trim((string) ($xp->query('//head/title')->item(0)?->textContent ?? ''));
            $description = (string) ($xp->query("//meta[@name='description']")->item(0)?->getAttribute('content') ?? '');
            $image = (string) ($xp->query("//meta[@property='og:image']")->item(0)?->getAttribute('content') ?? '');
            if ($image !== '' && ! preg_match('#^https?://#i', $image)) {
                $image = self::abs($image);
                $this->meta($xp, "//meta[@property='og:image']", $image);
            }
            $putMeta('name', 'twitter:card', 'summary_large_image');
            $putMeta('name', 'twitter:title', $title);
            $putMeta('name', 'twitter:description', $description);
            $putMeta('name', 'twitter:image', $image);

            $canonical = self::abs($this->interna['ruta'] ?? self::ruta($slug));
            $link = $xp->query("//link[@rel='canonical']")->item(0);
            if (! $link instanceof DOMElement) {
                $link = $dom->createElement('link');
                $link->setAttribute('rel', 'canonical');
                $head->appendChild($link);
            }
            $link->setAttribute('href', $canonical);

            if (! $preview) {
                $this->seoCompleto($dom, $xp, $head, $putMeta, $slug, $pagina, $canonical, $title, $description, $image);
            }

            // Datos estructurados solo cuando el cliente ya reemplazó los datos demo.
            if (! $preview && Schema::hasTable('web_empresa')) {
                $empresa = DB::table('web_empresa')->first();
                if ($empresa && ($empresa->es_demo ?? 'S') !== 'S' && trim((string) ($empresa->nombre_comercial ?? $empresa->razon_social ?? '')) !== '') {
                    $nombre = trim((string) ($empresa->nombre_comercial ?: $empresa->razon_social));
                    $sedes = Schema::hasTable('web_empresa_sede')
                        ? DB::table('web_empresa_sede')->where('Activo', 'S')->where('visible', 'S')->orderBy('orden')->get()
                        : collect();
                    $sameAs = Schema::hasTable('web_empresa_red')
                        ? DB::table('web_empresa_red')->where('Activo', 'S')->where('visible', 'S')->whereNotNull('url')->pluck('url')->filter()->values()->all()
                        : [];
                    $graph = [[
                        '@type' => 'Organization', '@id' => self::abs('/#organization'), 'name' => $nombre,
                        'legalName' => $empresa->razon_social ?: $nombre, 'url' => self::abs('/'),
                        'taxID' => $empresa->ruc ?: null, 'logo' => $empresa->logo
                            ? (preg_match('#^https?://#i', $empresa->logo) ? $empresa->logo : self::abs($empresa->logo))
                            : null,
                        'sameAs' => $sameAs ?: null,
                    ]];
                    foreach ($sedes as $sede) {
                        $graph[] = [
                            '@type' => 'LocalBusiness', 'name' => $nombre, 'parentOrganization' => ['@id' => self::abs('/#organization')],
                            'telephone' => $sede->telefono ?: ($empresa->telefono_principal ?: null),
                            'email' => $sede->correo ?: null, 'url' => self::abs('/contacto'),
                            'address' => ['@type' => 'PostalAddress', 'streetAddress' => $sede->direccion ?: null,
                                'addressLocality' => $sede->ciudad ?: null, 'addressCountry' => 'PE'],
                        ];
                    }
                    $json = json_encode(['@context' => 'https://schema.org', '@graph' => $graph], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
                    if ($json) {
                        $script = $dom->createElement('script');
                        $script->setAttribute('type', 'application/ld+json');
                        $script->appendChild($dom->createTextNode($json));
                        $head->appendChild($script);
                    }
                }
            }
        }

        // Formularios reales
        $f = $xp->query("//form[@id='form-contacto']")->item(0);
        if ($f instanceof DOMElement) {
            $f->setAttribute('data-endpoint', $preview ? '' : '/api/web/cotizacion');
        }
        $f = $xp->query("//form[@id='form-postulacion']")->item(0);
        if ($f instanceof DOMElement) {
            $f->setAttribute('data-endpoint', $preview ? '' : '/api/web/postulacion');
        }

        // Convocatorias desde la BD (reemplaza assets/data/puestos.js)
        $s = $xp->query("//script[contains(@src,'assets/data/puestos.js')]")->item(0);
        if ($s instanceof DOMElement) {
            $nuevo = $dom->createElement('script');
            $json = json_encode(self::convocatoriasPublicas(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
            $nuevo->appendChild($dom->createTextNode("window.ElioJobs = {$json};"));
            $s->parentNode->replaceChild($nuevo, $s);
        }

        // Bolsa de trabajo desactivada: se quitan sus enlaces (pie, botón "Trabaje con nosotros",
        // bloque de Contacto). Si el enlace es lo único de un <li>, se quita el <li> completo.
        if (! config('elio.bolsa_activa')) {
            $quitar = [];
            foreach ($xp->query('//a[@href]') as $a) {
                if (preg_match('#^/?bolsa-trabajo(\.html)?([?\#].*)?$#', $a->getAttribute('href'))) {
                    $p = $a->parentNode;
                    $soloEnLi = $p instanceof DOMElement && $p->nodeName === 'li'
                        && trim(str_replace($a->textContent, '', $p->textContent)) === '';
                    $quitar[] = $soloEnLi ? $p : $a;
                }
            }
            foreach ($quitar as $n) {
                $n->parentNode?->removeChild($n);
            }
        }

        // Rutas limpias en lugar de *.html (servicio-carga.html → /servicios/carga-general)
        $porArchivo = [];
        foreach (self::PAGINAS as $s => $archivo) {
            $porArchivo[$archivo] = self::ruta($s);
        }
        foreach ($xp->query('//a[@href]') as $a) {
            $h = $a->getAttribute('href');
            if (preg_match('/^([a-z-]+)\.html([?#].*)?$/', $h, $m) && isset($porArchivo[$m[1]])) {
                $a->setAttribute('href', $porArchivo[$m[1]] . ($m[2] ?? ''));
            }
        }

        // Páginas en subcarpeta (/servicios/...): los recursos relativos pasan a la raíz del sitio
        if ($this->interna || substr_count(self::ruta($slug), '/') > 1) {
            foreach ($xp->query('//*[@src or @href or @srcset or @imagesrcset or @content]') as $n) {
                foreach (['src', 'href', 'srcset', 'imagesrcset', 'content'] as $at) {
                    if ($n->hasAttribute($at)) {
                        $v = $n->getAttribute($at);
                        $nv = preg_replace('#(^|,\s*)assets/#', '$1/assets/', $v);
                        if ($nv !== $v) {
                            $n->setAttribute($at, $nv);
                        }
                    }
                }
            }
        }

        // Vista previa del editor de unidades: sin animaciones, para que no parpadee al escribir
        if (! empty($this->interna['estatica']) && $head instanceof DOMElement) {
            $sin = $dom->createElement('script');
            $sin->appendChild($dom->createTextNode(self::SIN_ANIMACION));
            $head->insertBefore($sin, $head->firstChild);
        }

        if ($preview && $head instanceof DOMElement) {
            $base = $dom->createElement('base');
            $base->setAttribute('href', rtrim(url('/'), '/') . '/');
            $head->insertBefore($base, $head->firstChild);

            // Sin animaciones en el lienzo: el contenido queda estable al editar
            $sin = $dom->createElement('script');
            $sin->appendChild($dom->createTextNode(self::SIN_ANIMACION));
            $head->insertBefore($sin, $base->nextSibling);

            $v = @filemtime(public_path('assets/cms/canvas.js')) ?: 1;
            $css = $dom->createElement('link');
            $css->setAttribute('rel', 'stylesheet');
            $css->setAttribute('href', 'assets/cms/canvas.css?v=' . $v);
            $head->appendChild($css);
            $js = $dom->createElement('script');
            $js->setAttribute('src', 'assets/cms/canvas.js?v=' . $v);
            $js->setAttribute('defer', '');
            $xp->query('//body')->item(0)?->appendChild($js);

            $robots = $dom->createElement('meta');
            $robots->setAttribute('name', 'robots');
            $robots->setAttribute('content', 'noindex,nofollow');
            $head->appendChild($robots);
        }
    }

    private function meta(DOMXPath $xp, string $q, string $valor): void
    {
        $m = $xp->query($q)->item(0);
        if ($m instanceof DOMElement) {
            $m->setAttribute('content', $valor);
        }
    }

    private function limpiarMarcas(DOMXPath $xp): void
    {
        foreach ($xp->query('//*[@*[starts-with(name(), "data-cms")]]') as $el) {
            foreach (self::ATTRS as $a) {
                $el->removeAttribute($a);
            }
        }
    }

    /** Convocatorias vigentes en el formato de assets/data/puestos.js */
    public static function convocatoriasPublicas(): array
    {
        $hoy = Carbon::today()->toDateString();

        return DB::table('web_convocatoria')
            ->where('Activo', 'S')->where('visible', 'S')
            ->where(fn ($q) => $q->whereNull('cierre')->orWhere('cierre', '>=', $hoy))
            ->orderBy('orden')->orderByDesc('publicado')
            ->get()
            ->map(fn ($c) => [
                'id'         => $c->slug,
                'titulo'     => $c->titulo,
                'area'       => (string) $c->area,
                'ciudad'     => (string) $c->ciudad,
                'modalidad'  => (string) $c->modalidad,
                'publicado'  => $c->publicado ? substr((string) $c->publicado, 0, 10) : '',
                'cierre'     => $c->cierre ? substr((string) $c->cierre, 0, 10) : '',
                'resumen'    => (string) $c->resumen,
                'requisitos' => array_values(array_filter((array) json_decode($c->requisitos ?: '[]', true), 'is_string')),
                'ejemplo'    => $c->es_ejemplo === 'S',
            ])->all();
    }

    /**
     * Metadatos para buscadores y redes (solo web pública): Open Graph completo,
     * robots, verificación de Search Console/Bing y datos estructurados
     * (WebSite, Organization, WebPage, BreadcrumbList, Service, JobPosting).
     * Solo usa datos que ya están visibles en el sitio; nada inventado.
     */
    private function seoCompleto(DOMDocument $dom, DOMXPath $xp, DOMElement $head, callable $putMeta, string $slug, ?object $pagina,
        string $canonical, string $title, string $description, string $image): void
    {
        $sitio = 'Transportes Elio S.A.C.';
        $base = self::urlSitio();

        $putMeta('name', 'robots', ! empty($this->interna['noindex']) ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
        $putMeta('property', 'og:url', $canonical);
        $putMeta('property', 'og:type', 'website');
        $putMeta('property', 'og:locale', 'es_PE');
        $putMeta('property', 'og:site_name', $sitio);
        if ($image !== '') {
            $putMeta('property', 'og:image:alt', $title);
            $putMeta('name', 'twitter:image:alt', $title);
            $ruta = public_path(ltrim((string) parse_url($image, PHP_URL_PATH), '/'));
            if (is_file($ruta) && ($dim = @getimagesize($ruta))) {
                $putMeta('property', 'og:image:width', (string) $dim[0]);
                $putMeta('property', 'og:image:height', (string) $dim[1]);
                $putMeta('property', 'og:image:type', (string) $dim['mime']);
            }
        }
        $putMeta('name', 'google-site-verification', trim((string) config('elio.verificacion_google')));
        $putMeta('name', 'msvalidate.01', trim((string) config('elio.verificacion_bing')));

        // ¿Ya hay datos reales de la empresa? Entonces la Organization completa la emite el bloque de web_empresa.
        $empresaReal = false;
        if (Schema::hasTable('web_empresa')) {
            $e = DB::table('web_empresa')->first();
            $empresaReal = $e && ($e->es_demo ?? 'S') !== 'S' && trim((string) ($e->nombre_comercial ?? $e->razon_social ?? '')) !== '';
        }

        $org = ['@id' => $base . '/#organization'];
        $graph = [[
            '@type' => 'WebSite', '@id' => $base . '/#website', 'url' => $base . '/', 'name' => $sitio,
            'inLanguage' => 'es-PE', 'publisher' => $org,
        ]];
        if (! $empresaReal) {
            $logo = 'assets/images/brand/elio-logo-oficial-color.png';
            $dimLogo = @getimagesize(public_path($logo)) ?: [null, null];
            $graph[] = [
                '@type' => 'Organization', '@id' => $base . '/#organization', 'name' => $sitio, 'url' => $base . '/',
                'logo' => ['@type' => 'ImageObject', 'url' => self::abs($logo), 'width' => $dimLogo[0], 'height' => $dimLogo[1]],
            ];
        }

        $nombrePagina = $this->interna['nombre'] ?? $pagina->nombre ?? ucfirst(str_replace('-', ' ', $slug));
        $migas = [['@type' => 'ListItem', 'position' => 1, 'name' => 'Inicio', 'item' => $base . '/']];
        if (isset(self::SERVICIOS[$slug])) {
            $migas[] = ['@type' => 'ListItem', 'position' => 2, 'name' => 'Servicios', 'item' => self::abs(self::ruta('servicios'))];
        }
        if (! empty($this->interna['padre'])) {
            $migas[] = ['@type' => 'ListItem', 'position' => 2, 'name' => $this->interna['padre'][0], 'item' => self::abs($this->interna['padre'][1])];
        }
        if ($slug !== 'inicio') {
            $migas[] = ['@type' => 'ListItem', 'position' => count($migas) + 1, 'name' => self::SERVICIOS[$slug][0] ?? $nombrePagina, 'item' => $canonical];
        }
        $webPage = [
            '@type' => $slug === 'contacto' ? 'ContactPage' : ($slug === 'nosotros' ? 'AboutPage' : 'WebPage'),
            '@id' => $canonical . '#webpage', 'url' => $canonical, 'name' => $title, 'description' => $description ?: null,
            'inLanguage' => 'es-PE', 'isPartOf' => ['@id' => $base . '/#website'], 'about' => $org,
            'breadcrumb' => ['@id' => $canonical . '#breadcrumb'],
        ];
        if ($image !== '') {
            $webPage['primaryImageOfPage'] = ['@type' => 'ImageObject', 'url' => $image];
        }
        $graph[] = $webPage;
        $graph[] = ['@type' => 'BreadcrumbList', '@id' => $canonical . '#breadcrumb', 'itemListElement' => $migas];

        if (! empty($this->interna['schema'])) {
            $graph[] = $this->interna['schema'];
        }

        // Servicios: cada uno con su propia página
        $servicio = function (string $s, bool $completo) use ($org, $image, $description) {
            [$nombre] = self::SERVICIOS[$s];
            $url = self::abs(self::ruta($s));
            $item = [
                '@type' => 'Service', '@id' => $url . '#service', 'name' => $nombre, 'serviceType' => $nombre,
                'url' => $url, 'provider' => $org,
                'areaServed' => ['@type' => 'Country', 'name' => 'Perú'],
            ];
            if ($completo) {
                $item['description'] = $description ?: null;
                $item['image'] = $image ?: null;
                $item['mainEntityOfPage'] = ['@id' => $url . '#webpage'];
            }

            return array_filter($item, fn ($v) => $v !== null);
        };
        if (isset(self::SERVICIOS[$slug])) {
            $graph[] = $servicio($slug, true);
        } elseif ($slug === 'servicios' || $slug === 'inicio') {
            $lista = [];
            foreach (array_keys(self::SERVICIOS) as $i => $s) {
                $graph[] = $servicio($s, false);
                $lista[] = ['@type' => 'ListItem', 'position' => $i + 1, 'url' => self::abs(self::ruta($s)), 'name' => self::SERVICIOS[$s][0]];
            }
            if ($slug === 'servicios') {
                $graph[] = ['@type' => 'ItemList', '@id' => $canonical . '#servicios', 'name' => 'Servicios de ' . $sitio, 'itemListElement' => $lista];
            }
        }

        // Ofertas de empleo reales (las de ejemplo no se marcan): aparecen en Google Empleos
        if ($slug === 'bolsa-trabajo' && config('elio.bolsa_activa')) {
            $tipos = ['tiempo completo' => 'FULL_TIME', 'medio tiempo' => 'PART_TIME', 'por proyecto' => 'CONTRACTOR', 'prácticas' => 'INTERN', 'practicas' => 'INTERN'];
            foreach (self::convocatoriasPublicas() as $c) {
                if ($c['ejemplo'] || $c['publicado'] === '') {
                    continue;
                }
                $desc = '<p>' . e($c['resumen']) . '</p>';
                if ($c['requisitos']) {
                    $desc .= '<p>Requisitos:</p><ul>' . implode('', array_map(fn ($r) => '<li>' . e($r) . '</li>', $c['requisitos'])) . '</ul>';
                }
                $job = [
                    '@type' => 'JobPosting', 'title' => $c['titulo'], 'description' => $desc,
                    'datePosted' => $c['publicado'], 'directApply' => true,
                    'url' => $canonical . '#convocatorias',
                    'identifier' => ['@type' => 'PropertyValue', 'name' => $sitio, 'value' => $c['id']],
                    'hiringOrganization' => ['@type' => 'Organization', 'name' => $sitio, 'sameAs' => $base . '/',
                        'logo' => self::abs('assets/images/brand/elio-logo-oficial-color.png')],
                    'jobLocation' => ['@type' => 'Place', 'address' => ['@type' => 'PostalAddress',
                        'addressLocality' => $c['ciudad'] ?: null, 'addressRegion' => $c['ciudad'] ?: null, 'addressCountry' => 'PE']],
                ];
                if ($c['cierre'] !== '') {
                    $job['validThrough'] = $c['cierre'] . 'T23:59:59-05:00';
                }
                $tipo = $tipos[mb_strtolower(trim($c['modalidad']))] ?? null;
                if ($tipo) {
                    $job['employmentType'] = $tipo;
                }
                if ($c['area']) {
                    $job['occupationalCategory'] = $c['area'];
                }
                $graph[] = $job;
            }
        }

        $limpio = function ($v) use (&$limpio) {
            if (! is_array($v)) {
                return $v;
            }
            $v = array_map($limpio, $v);

            return array_filter($v, fn ($x) => $x !== null && $x !== [] && $x !== '');
        };
        $json = json_encode(['@context' => 'https://schema.org', '@graph' => $limpio($graph)],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
        if ($json) {
            $script = $dom->createElement('script');
            $script->setAttribute('type', 'application/ld+json');
            $script->appendChild($dom->createTextNode($json));
            $head->appendChild($script);
        }
    }
}
