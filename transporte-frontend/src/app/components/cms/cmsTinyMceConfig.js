import { crear_imagen_HtmlEditor } from "../../api/producto.api";
import { authJWTConfig } from "../../authJWTConfig";

export const TINYMCE_API_KEY = import.meta.env.VITE_TINYMCE_API_KEY || "";

const CONTENT_STYLE =
  "body { font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.6; color: #333; margin: 8px; }";

const NOTE_BODY_STYLE =
  "body { font-family: Arial, Helvetica, sans-serif; font-size: 16px; line-height: 1.45; color: #333; margin: 8px; }";

/** Párrafos compactos dentro del iframe de TinyMCE (evita saltos de línea exagerados). */
export const TINYMCE_NOTE_PARAGRAPH_STYLE =
  "p { margin: 0 0 0.35em 0; padding: 0; } p:last-child { margin-bottom: 0; }";

const BASE = {
  branding: false,
  promotion: false,
  resize: true,
  automatic_uploads: false,
  entity_encoding: "raw",
  extended_valid_elements: "span[class|style],br",
  valid_elements: "*[*]",
};

/** Editor compacto para títulos / frases con HTML simple */
export function getTinyMceInitCompact(height = 100) {
  return {
    ...BASE,
    height,
    min_height: height,
    menubar: false,
    statusbar: false,
    plugins: ["lists", "link", "autolink", "code", "wordcount"],
    toolbar:
      "undo redo | bold italic underline | forecolor backcolor | alignleft aligncenter alignright | removeformat code",
    content_style: CONTENT_STYLE,
    forced_root_block: false,
    force_br_newlines: true,
    force_p_newlines: false,
  };
}

/** Editor para párrafos / descripciones */
export function getTinyMceInitStandard(height = 220) {
  return {
    ...BASE,
    height,
    min_height: height,
    menubar: "edit format",
    plugins: ["lists", "link", "autolink", "code", "wordcount", "table"],
    toolbar:
      "undo redo | blocks | bold italic underline | forecolor backcolor | " +
      "alignleft aligncenter alignright | bullist numlist | link | removeformat code",
    content_style: CONTENT_STYLE,
  };
}

const NOTE_IMAGE_MAX_BYTES = 2 * 1024 * 1024;

/** Convierte blob/archivo a data URL para incrustar en el HTML de la nota. */
function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    if (blob.size > NOTE_IMAGE_MAX_BYTES) {
      reject(new Error("La imagen supera 2 MB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.readAsDataURL(blob);
  });
}

/** Editor de notas sticky: pegar, arrastrar e insertar imágenes en el lienzo. */
export function getTinyMceInitNotes(height = 280) {
  const imgStyle =
    "img { max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 6px; }";

  return {
    ...BASE,
    height,
    min_height: height,
    menubar: "edit format",
    plugins: ["lists", "link", "autolink", "code", "wordcount", "table", "image"],
    toolbar:
      "undo redo | blocks | bold italic underline | forecolor backcolor | " +
      "alignleft aligncenter alignright | bullist numlist | link image | removeformat code",
    paste_data_images: true,
    paste_block_drop: false,
    paste_as_text: false,
    automatic_uploads: true,
    images_file_types: "jpeg,jpg,png,gif,webp",
    images_upload_handler: (blobInfo) => blobToDataUrl(blobInfo.blob()),
    file_picker_types: "image",
    file_picker_callback: (callback) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/jpeg,image/png,image/gif,image/webp";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        blobToDataUrl(file)
          .then((url) => callback(url, { alt: file.name }))
          .catch((err) => {
            if (typeof window !== "undefined") window.alert(err.message || "Imagen no válida");
          });
      };
      input.click();
    },
    extended_valid_elements: "img[src|alt|width|height|style|class]",
    valid_elements: "*[*]",
    newline_behavior: "linebreak",
    content_style: `${NOTE_BODY_STYLE} ${TINYMCE_NOTE_PARAGRAPH_STYLE} ${imgStyle}`,
  };
}

/** Editor amplio (artículos) */
export function getTinyMceInitArticle(height = 480) {
  return {
    ...BASE,
    height: "100%",
    min_height: height,
    menubar: "edit format tools",
    plugins: [
      "advlist", "autolink", "lists", "link", "charmap", "code", "wordcount", "table",
    ],
    toolbar:
      "undo redo | blocks | bold italic underline strikethrough | forecolor backcolor | " +
      "alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | " +
      "link table | removeformat code fullscreen",
    content_style: CONTENT_STYLE,
  };
}

const FICHA_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

function buildPublicImageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("data:")) return path;
  const domain = (authJWTConfig.domain || "").replace(/\/$/, "");
  const clean = String(path).replace(/^\/+/, "");
  return `${domain}/${clean}`;
}

async function uploadFichaEditorImage(blobInfo) {
  if (blobInfo.blob().size > FICHA_IMAGE_MAX_BYTES) {
    throw new Error("La imagen supera 5 MB.");
  }
  const fd = new FormData();
  fd.append("image", blobInfo.blob(), blobInfo.filename());
  const res = await crear_imagen_HtmlEditor(fd);
  const path = res?.url;
  if (!path) {
    throw new Error("No se recibió URL de la imagen.");
  }
  return buildPublicImageUrl(path);
}

/** Ficha técnica tab 3: HTML con imágenes, enlaces y videos (YouTube). */
export function getTinyMceInitFichaRich(height = 360) {
  const richStyle =
    "img { max-width: 100%; height: auto; display: block; margin: 8px 0; border-radius: 4px; } " +
    "iframe { max-width: 100%; display: block; margin: 12px 0; }";

  return {
    ...BASE,
    height,
    min_height: height,
    menubar: "edit insert format",
    plugins: [
      "lists", "link", "autolink", "code", "wordcount", "table",
      "image", "media",
    ],
    toolbar:
      "undo redo | blocks | bold italic underline | forecolor backcolor | " +
      "alignleft aligncenter alignright | bullist numlist | link image media | removeformat code",
    paste_data_images: true,
    paste_block_drop: false,
    automatic_uploads: true,
    media_live_embeds: true,
    images_file_types: "jpeg,jpg,png,gif,webp",
    images_upload_handler: (blobInfo) => uploadFichaEditorImage(blobInfo),
    file_picker_types: "image",
    file_picker_callback: (callback) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/jpeg,image/png,image/gif,image/webp";
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        if (file.size > FICHA_IMAGE_MAX_BYTES) {
          window.alert("La imagen supera 5 MB.");
          return;
        }
        const fd = new FormData();
        fd.append("image", file);
        crear_imagen_HtmlEditor(fd)
          .then((res) => {
            const url = buildPublicImageUrl(res?.url);
            if (!url) throw new Error("URL inválida");
            callback(url, { alt: file.name });
          })
          .catch((err) => {
            window.alert(err.message || "No se pudo subir la imagen.");
          });
      };
      input.click();
    },
    extended_valid_elements:
      "img[src|alt|width|height|style|class],iframe[src|width|height|frameborder|allow|allowfullscreen|style|class]",
    valid_elements: "*[*]",
    content_style: `${CONTENT_STYLE} ${richStyle}`,
  };
}
