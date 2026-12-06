/**
 * @file Hook para mensajes que se borran solos (el aviso de error).
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`.
 */
import { useEffect, useState } from "react";

/**
 * 🤖 Igual que `useState("")`, pero el texto se vacía solo después de `ms` milisegundos.
 * @param {number} [ms=4000]
 * @returns {[string, (text: string) => void]}
 */
export function useTimedMessage(ms = 4000) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(""), ms);
    return () => clearTimeout(t);
  }, [message, ms]);

  return [message, setMessage];
}
