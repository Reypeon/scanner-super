/**
 * @file Formato de dinero en pesos argentinos y lectura de precios escritos por el usuario.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
const make = (digits) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const whole = make(0);
const cents = make(2);

/** 2499 -> "$ 2.499" ; 1234.5 -> "$ 1.234,50" */
export const formatMoney = (value) => {
  const n = Number(value) || 0;
  return (Number.isInteger(Math.round(n * 100) / 100) ? whole : cents).format(n);
};

/**
 * Convierte lo que escribe el usuario en número.
 * Acepta "1.234,50", "1234,5", "1234.50", "$ 2.499".
 */
export const parseUserPrice = (text) => {
  let t = String(text).replace(/[^\d.,]/g, "");
  if (!t) return NaN;
  const lastSep = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
  if (lastSep >= 0 && t.length - lastSep - 1 <= 2) {
    const int = t.slice(0, lastSep).replace(/[.,]/g, "");
    const dec = t.slice(lastSep + 1);
    t = `${int}.${dec}`;
  } else {
    t = t.replace(/[.,]/g, "");
  }
  return parseFloat(t);
};
