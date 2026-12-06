/**
 * @file 🤖 Hook de pagos: iniciar el pago con Mobbex y mostrar el resultado al volver.
 * 🤖 Creado por IA (Claude), 2026-12-06.
 */
import { useCallback, useEffect, useState } from "react";
import { createPayment, readPaymentReturn } from "../payments.js";

/**
 * 🤖 Devuelve:
 * - `pay(items)`: pide el link y redirige a Mobbex (el carrito queda guardado en localStorage).
 * - `paying`: true mientras se pide el link.
 * - `payError`: texto de error si no se pudo iniciar.
 * - `result` / `clearResult`: resultado al volver de Mobbex (ver `readPaymentReturn`).
 */
export function usePayment() {
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [result, setResult] = useState(null);

  // Al volver de Mobbex: leer el resultado y limpiar la URL (para que no se repita al recargar)
  useEffect(() => {
    const r = readPaymentReturn();
    if (!r) return;
    setResult(r);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // Si el usuario vuelve con "Atrás" desde Mobbex, el navegador puede restaurar la página
  // con el botón trabado en "Abriendo pago…": lo destrabamos.
  useEffect(() => {
    const onShow = (e) => e.persisted && setPaying(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const pay = useCallback(async (items) => {
    setPayError("");
    setPaying(true);
    try {
      const { url } = await createPayment(items);
      window.location.assign(url);
    } catch (e) {
      setPayError(e.message);
      setPaying(false);
    }
  }, []);

  const clearResult = useCallback(() => setResult(null), []);

  return { pay, paying, payError, result, clearResult };
}
