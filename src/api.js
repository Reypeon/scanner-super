// En desarrollo queda vacío y Vite redirige /api al servidor local.
// En producción configurá VITE_API_URL (ver .env.example).
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export const warmUp = () => fetch(`${API_URL}/api/warmup`).catch(() => {});

export async function scanPrice(blob) {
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
    throw new Error("Respuesta inválida del servidor");
  }

  if (!response.ok || data.status !== "success") {
    throw new Error(data.message || "No se detectó ningún precio");
  }

  return data.candidates || [];
}
