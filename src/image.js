/**
 * @file Utilidades de imágenes: cargar, achicar a dataURL y convertir fotos (HEIC) a JPEG.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
/**
 * Carga un File/Blob como imagen dibujable.
 * Usa createImageBitmap si existe; si no (iPhones con iOS < 15), un <img>.
 */
export async function loadImage(blob) {
  if (typeof createImageBitmap === "function") {
    try {
      // respeta la rotación de las fotos del iPhone
      return await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch {
      /* seguimos con <img> */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    return img;
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

const sizeOf = (src) => ({
  w: src.naturalWidth || src.videoWidth || src.width,
  h: src.naturalHeight || src.videoHeight || src.height,
});

/**
 * Achica una imagen (File, Blob, canvas o imagen) y la devuelve como dataURL JPEG.
 * Las fotos se guardan en el celu, así que tienen que ser livianas.
 */
export async function toDataUrl(source, maxSide = 360, quality = 0.7) {
  const img = source instanceof Blob ? await loadImage(source) : source;
  const { w, h } = sizeOf(img);
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", quality);
}

/**
 * Convierte una foto del celu a JPEG razonable antes de mandarla al OCR.
 * Las fotos de iPhone pueden venir en HEIC (el servidor no las lee) y pesar 5MB+.
 */
export async function toJpegBlob(file, maxSide = 2000, quality = 0.9) {
  const img = await loadImage(file);
  const { w, h } = sizeOf(img);
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return new Promise((resolve) => c.toBlob((b) => resolve(b || file), "image/jpeg", quality));
}
