/**
 * Copia dist/ → public/admin del backend Laravel (SOLO despliegue / producción).
 * No se ejecuta con `pnpm run build`. Requiere DEPLOY_LARAVEL_ADMIN=1.
 *
 * Destino por defecto: ../../transporte-backend/public/admin
 * Override: LARAVEL_ADMIN_TARGET=C:/ruta/al/backend/public/admin
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../dist");
const defaultTarget = path.resolve(__dirname, "../../transporte-backend/public/admin");
const targetDir = process.env.LARAVEL_ADMIN_TARGET
  ? path.resolve(process.env.LARAVEL_ADMIN_TARGET)
  : defaultTarget;

if (process.env.DEPLOY_LARAVEL_ADMIN !== "1") {
  console.error(
    "Despliegue cancelado: este script no debe correr en desarrollo local.\n" +
      "  • Desarrollo:  pnpm run dev   (Vite en :5173)\n" +
      "  • Build local: pnpm run build (solo genera dist/)\n" +
      "  • Producción:  pnpm run build:production"
  );
  process.exit(1);
}

function copyRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyRecursive(from, to);
    } else {
      fs.copyFileSync(from, to);
    }
  }
}

if (!fs.existsSync(distDir)) {
  console.error("No existe dist/. Ejecuta primero: pnpm run build");
  process.exit(1);
}

copyRecursive(distDir, targetDir);
console.log(`Admin desplegado en: ${targetDir}`);
