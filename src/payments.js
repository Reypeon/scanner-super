/**
 * @file 🤖 Cliente de pagos: pide al servidor el link de Mobbex y lee el resultado al volver.
 * 🤖 Creado por IA (Claude), 2026-12-06.
 *
 * Flujo: app → `POST /api/payments/checkout` → redirige a Mobbex (crédito en cuotas
 * o débito) → Mobbex vuelve a la app con `?pago=mobbex&status=200&transactionId=…`.
 */
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

/** 🤖 Precio que se cobra por ítem: el de caja si se verificó, si no el de góndola. */
const unitPrice = (item) => item.registerPrice ?? item.price;

/**
 * 🤖 Crea el pago en el servidor y devuelve la URL de Mobbex.
 * @param {{name?: string, price: number, registerPrice?: number|null, qty: number}[]} items
 * @returns {Promise<{url: string, reference: string, total: number, test: boolean}>}
 */
export async function createPayment(items) {
  const body = {
    items: items.map((i) => ({ name: i.name || "", price: unitPrice(i), qty: i.qty })),
    returnUrl: window.location.origin + window.location.pathname,
  };

  let response;
  try {
    response = await fetch(`${API_URL}/api/payments/checkout`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("No hay conexión con el servidor");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.status !== "success" || !data.url) {
    throw new Error(data.message || `No se pudo iniciar el pago (HTTP ${response.status})`);
  }
  return data;
}

/**
 * 🤖 Si la página se abrió al volver de Mobbex, devuelve el resultado; si no, `null`.
 * Mobbex agrega `status` (200 aprobado, 2/3 en espera, 0 cancelado, 400+ rechazado, 401 vencido).
 * @param {string} [search=window.location.search]
 * @returns {{state: "approved"|"pending"|"rejected"|"cancelled"|"expired", code: number, type: string, transactionId: string} | null}
 */
export function readPaymentReturn(search = window.location.search) {
  const q = new URLSearchParams(search);
  if (q.get("pago") !== "mobbex") return null;
  const code = Number(q.get("status"));
  let state = "rejected";
  if (code === 200) state = "approved";
  else if (code === 0) state = "cancelled";
  else if (code === 401) state = "expired";
  else if ([1, 2, 3, 100, 210].includes(code)) state = "pending";
  return { state, code, type: q.get("type") || "", transactionId: q.get("transactionId") || "" };
}
