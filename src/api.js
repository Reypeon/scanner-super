/**
 * @file Cliente del API gateway: `warmUp()`, `scanPrice(blob)` → lista de candidatos,
 * 🤖 `scanLabel(blob)` (candidatos + producto) y `sendFeedback()` (dataset).
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
// En desarrollo queda vacío y Vite redirige /api al servidor local.
// En producción configurá VITE_API_URL (ver .env.example).
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const warmUp = () => fetch(`${API_URL}/api/warmup`).catch(() => {});

/** 🤖 Igual que `scanLabel` pero devuelve solo la lista de candidatos. */
export async function scanPrice(blob) {
  return (await scanLabel(blob)).candidates;
}

/**
 * 🤖 Escanea una etiqueta. Devuelve `{ candidates, product }`; `product` es el
 * nombre que leyó la IA (o `null` si la IA no está activa en el OCR).
 */
export async function scanLabel(blob) {
  const formData = new FormData();
  formData.append("image", blob, "scan.jpg");

  let response;
  try {
    response = await fetch(`${API_URL}/api/scan`, { method: "POST", body: formData });
  } catch {
    throw new Error("No hay conexión con el servidor");
  }

  let data;
  try {
    data = await response.json();
  } catch {
    // No vino JSON: casi siempre es porque el servidor Express no está
    // corriendo, o porque Vite no tiene el proxy /api (falta reiniciarlo).
    throw new Error(
      `El servidor no respondió bien (HTTP ${response.status}). ` +
        "Revisá que `npm run dev` esté corriendo en la carpeta server y reiniciá Vite."
    );
  }

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "No se detectó ningún precio");
  }

  return { candidates: data.candidates || [], product: data.product || null };
}

/**
 * 🤖 Manda la foto escaneada y el precio que confirmó el usuario para armar
 * el dataset del OCR. Es "dispara y olvidate": si falla, la app sigue igual.
 * @param {Blob} blob Foto recortada que se mandó a escanear.
 * @param {{price: number, candidates: object[], source: string, name?: string}} info
 */
export function sendFeedback(blob, { price, candidates, source, name }) {
  const formData = new FormData();
  formData.append("image", blob, "label.jpg");
  formData.append("price", String(price));
  formData.append("candidates", JSON.stringify(candidates || []));
  formData.append("source", source);
  if (name) formData.append("name", name);
  return fetch(`${API_URL}/api/feedback`, { method: "POST", body: formData }).catch(() => {});
}
