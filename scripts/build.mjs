// Genera dist/ a partir de template/ sin dependencias externas.
//   node scripts/build.mjs           → copia + verificación de enlaces
//   node scripts/build.mjs --check   → solo verifica template/
//
// Qué hace:
//  1. Vacía dist/ y copia template/ conservando la estructura y las rutas relativas.
//  2. Omite archivos de sistema (.DS_Store, Thumbs.db) y fuentes de trabajo.
//  3. Elimina comentarios HTML de desarrollo y espacios sobrantes en los .html
//     (no toca <script>, <pre> ni <textarea>).
//  4. Verifica que cada src/href/srcset/url() local apunte a un archivo existente.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'template');
const OUT = path.join(root, 'dist');
const IGNORE = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);
const checkOnly = process.argv.includes('--check');

async function walk(dir) {
  const out = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

function tidyHtml(html) {
  const keep = [];
  // Protege bloques cuyo contenido no debe alterarse
  html = html.replace(/<(script|pre|textarea)\b[\s\S]*?<\/\1>/gi, (m) => {
    keep.push(m);
    return `\u0000${keep.length - 1}\u0000`;
  });
  html = html
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n');
  return html.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[Number(i)]);
}

function localRefs(file, text) {
  const refs = [];
  const add = (v) => {
    if (!v) return;
    v = v.trim();
    if (!v || /^(https?:|mailto:|tel:|data:|#|javascript:|\/\/)/i.test(v)) return;
    v = v.split('#')[0].split('?')[0];
    if (v) refs.push(v);
  };
  if (file.endsWith('.html')) {
    for (const m of text.matchAll(/\s(?:src|href|poster|data-preview)="([^"]*)"/g)) add(m[1]);
    for (const m of text.matchAll(/\ssrcset="([^"]*)"/g)) m[1].split(',').forEach((s) => add(s.trim().split(/\s+/)[0]));
  }
  if (file.endsWith('.css') || file.endsWith('.html')) {
    for (const m of text.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) add(m[1]);
  }
  return refs;
}

async function verify(base) {
  const files = await walk(base);
  const missing = [];
  for (const file of files) {
    if (!/\.(html|css)$/.test(file)) continue;
    const text = await fs.readFile(file, 'utf8');
    for (const ref of localRefs(file, text)) {
      const target = path.resolve(path.dirname(file), decodeURI(ref));
      try { await fs.access(target); } catch { missing.push(`${path.relative(base, file)} → ${ref}`); }
    }
  }
  return { files: files.length, missing };
}

async function build() {
  await fs.rm(OUT, { recursive: true, force: true });
  const files = await walk(SRC);
  let bytes = 0;
  for (const file of files) {
    const rel = path.relative(SRC, file);
    const dest = path.join(OUT, rel);
    await fs.mkdir(path.dirname(dest), { recursive: true });
    if (file.endsWith('.html')) {
      const html = tidyHtml(await fs.readFile(file, 'utf8'));
      await fs.writeFile(dest, html);
      bytes += Buffer.byteLength(html);
    } else {
      await fs.copyFile(file, dest);
      bytes += (await fs.stat(file)).size;
    }
  }
  console.log(`✔ dist/ generado: ${files.length} archivos, ${(bytes / 1048576).toFixed(2)} MB`);
}

const target = checkOnly ? SRC : OUT;
if (!checkOnly) await build();
const { files, missing } = await verify(target);
if (missing.length) {
  console.error(`✖ ${missing.length} referencia(s) rota(s) en ${path.basename(target)}/:`);
  missing.forEach((m) => console.error('   ' + m));
  process.exit(1);
}
console.log(`✔ Verificación: ${files} archivos, todas las referencias locales existen.`);
