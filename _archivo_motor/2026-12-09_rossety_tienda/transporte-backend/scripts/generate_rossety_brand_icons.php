<?php
/**
 * Detalles Rossety brand files.
 * Source of icons: public/favicon/ (RealFavicon, do not redraw the SVG/ICO/96/180/192/512).
 * Adds favicon-16x16.png and favicon-32x32.png, Open Graph JPGs, and copies for the site root and the React admin.
 *
 * php scripts/generate_rossety_brand_icons.php
 */

$public = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'public';
$frontendPublic = dirname(dirname(__DIR__)) . DIRECTORY_SEPARATOR . 'rossety-frontend' . DIRECTORY_SEPARATOR . 'public';
$faviconDir = $public . '/favicon';
$source512 = $faviconDir . '/web-app-manifest-512x512.png';
$logo = $public . '/imagenes/logo-principal.png';

if (! is_file($source512)) {
    fwrite(STDERR, "Missing {$source512}\n");
    exit(1);
}
if (! function_exists('imagecreatetruecolor')) {
    fwrite(STDERR, "PHP GD is required.\n");
    exit(1);
}

foreach ([$public . '/wa-og', $public . '/icon', $public . '/imagenes', $frontendPublic . '/icon', $faviconDir] as $dir) {
    if (! is_dir($dir) && ! mkdir($dir, 0775, true) && ! is_dir($dir)) {
        fwrite(STDERR, "Cannot create {$dir}\n");
        exit(1);
    }
}

function rs_flatten_white($src)
{
    $w = imagesx($src);
    $h = imagesy($src);
    $flat = imagecreatetruecolor($w, $h);
    $white = imagecolorallocate($flat, 255, 255, 255);
    imagefilledrectangle($flat, 0, 0, $w, $h, $white);
    imagealphablending($flat, true);
    imagecopy($flat, $src, 0, 0, 0, 0, $w, $h);

    return $flat;
}

function rs_load_flat(string $path)
{
    $raw = imagecreatefrompng($path);
    if ($raw === false) {
        fwrite(STDERR, "Cannot read {$path}\n");
        exit(1);
    }
    imagealphablending($raw, true);
    imagesavealpha($raw, true);
    $flat = rs_flatten_white($raw);
    imagedestroy($raw);

    return $flat;
}

function rs_square_png($flat, int $size, string $out): void
{
    $sw = imagesx($flat);
    $sh = imagesy($flat);
    $canvas = imagecreatetruecolor($size, $size);
    $white = imagecolorallocate($canvas, 255, 255, 255);
    imagefilledrectangle($canvas, 0, 0, $size, $size, $white);
    $pad = (int) round($size * 0.08);
    $max = $size - (2 * $pad);
    $scale = min($max / $sw, $max / $sh);
    $nw = max(1, (int) round($sw * $scale));
    $nh = max(1, (int) round($sh * $scale));
    $dx = (int) (($size - $nw) / 2);
    $dy = (int) (($size - $nh) / 2);
    imagecopyresampled($canvas, $flat, $dx, $dy, 0, 0, $nw, $nh, $sw, $sh);
    imagepng($canvas, $out);
    imagedestroy($canvas);
    echo 'OK ' . str_replace('\\', '/', $out) . ' (' . round(filesize($out) / 1024, 1) . " KB)\n";
}

function rs_fit_jpeg($flat, int $dw, int $dh, float $pad, string $out, int $quality = 90): void
{
    $sw = imagesx($flat);
    $sh = imagesy($flat);
    $canvas = imagecreatetruecolor($dw, $dh);
    $white = imagecolorallocate($canvas, 255, 255, 255);
    imagefilledrectangle($canvas, 0, 0, $dw, $dh, $white);
    $maxW = (int) round($dw * (1 - 2 * $pad));
    $maxH = (int) round($dh * (1 - 2 * $pad));
    $scale = min($maxW / $sw, $maxH / $sh);
    $nw = max(1, (int) round($sw * $scale));
    $nh = max(1, (int) round($sh * $scale));
    $dx = (int) (($dw - $nw) / 2);
    $dy = (int) (($dh - $nh) / 2);
    imagecopyresampled($canvas, $flat, $dx, $dy, 0, 0, $nw, $nh, $sw, $sh);
    imagejpeg($canvas, $out, $quality);
    imagedestroy($canvas);
    echo 'OK ' . str_replace('\\', '/', $out) . ' (' . round(filesize($out) / 1024, 1) . " KB)\n";
}

$icon = rs_load_flat($source512);
rs_square_png($icon, 16, $faviconDir . '/favicon-16x16.png');
rs_square_png($icon, 32, $faviconDir . '/favicon-32x32.png');
copy($faviconDir . '/favicon-32x32.png', $public . '/imagenes/rossety-favicon-32.png');
echo "OK public/imagenes/rossety-favicon-32.png\n";

$ogSource = is_file($logo) ? rs_load_flat($logo) : $icon;
$square = $public . '/wa-og/rossety-rossety-square.jpg';
$wide = $public . '/wa-og/rossety-rossety-wide.jpg';
rs_fit_jpeg($ogSource, 1200, 1200, 0.08, $square, 90);
rs_fit_jpeg($ogSource, 1200, 630, 0.06, $wide, 90);
copy($square, $public . '/og-share.jpg');
echo "OK public/og-share.jpg\n";
if ($ogSource !== $icon) {
    imagedestroy($ogSource);
}
imagedestroy($icon);

$copies = [
    [$faviconDir . '/favicon.ico', $public . '/favicon.ico'],
    [$faviconDir . '/favicon.svg', $public . '/favicon.svg'],
    [$faviconDir . '/apple-touch-icon.png', $public . '/apple-touch-icon.png'],
    [$faviconDir . '/web-app-manifest-512x512.png', $public . '/icon/rossety-icon-512.png'],
    [$faviconDir . '/favicon.ico', $frontendPublic . '/favicon.ico'],
    [$faviconDir . '/favicon.svg', $frontendPublic . '/favicon.svg'],
    [$faviconDir . '/favicon-16x16.png', $frontendPublic . '/icon/favicon-16x16.png'],
    [$faviconDir . '/favicon-32x32.png', $frontendPublic . '/icon/rossety-favicon-32.png'],
    [$faviconDir . '/favicon-96x96.png', $frontendPublic . '/icon/favicon-96x96.png'],
    [$faviconDir . '/apple-touch-icon.png', $frontendPublic . '/icon/apple-touch-icon.png'],
    [$faviconDir . '/web-app-manifest-192x192.png', $frontendPublic . '/icon/web-app-manifest-192x192.png'],
    [$faviconDir . '/web-app-manifest-512x512.png', $frontendPublic . '/icon/web-app-manifest-512x512.png'],
    [$faviconDir . '/web-app-manifest-512x512.png', $frontendPublic . '/icon/rossety-icon-512.png'],
];
if (is_file($logo)) {
    $copies[] = [$logo, $frontendPublic . '/assets/logos/logo-principal.png'];
    $copies[] = [$logo, $frontendPublic . '/icon/logo-principal.png'];
}
foreach ($copies as [$from, $to]) {
    if (! is_file($from)) {
        echo "MISSING {$from}\n";
        continue;
    }
    $dir = dirname($to);
    if (! is_dir($dir)) {
        mkdir($dir, 0775, true);
    }
    if (! copy($from, $to)) {
        fwrite(STDERR, "Cannot copy {$to}\n");
        exit(1);
    }
    echo 'OK copy ' . str_replace('\\', '/', $to) . "\n";
}
