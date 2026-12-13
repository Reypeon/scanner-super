/**
 * @file Monto con dígitos que ruedan (tipo cuentakilómetros) cuando cambia el valor.
 * 🤖 2026-12-13: animación más corta y sin rebote, para dejar el estilo casino.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import styles from "./ui.module.css";
import { formatMoney } from "./format.js";

/**
 * Muestra un monto con dígitos que ruedan suavemente cada vez que cambia el valor.
 */
const DIGITS = "0123456789";

const SlotNumber = ({ value, className = "" }) => {
  const text = formatMoney(value);
  return (
    <span className={`${styles.slot} ${className}`} aria-label={text}>
      {text.split("").map((ch, i) => {
        const d = DIGITS.indexOf(ch);
        if (d === -1) {
          return (
            <span key={`s${i}`} className={styles.slotSep}>
              {ch === " " ? " " : ch}
            </span>
          );
        }
        return (
          <span key={`d${text.length - i}`} className={styles.reel}>
            <span
              className={styles.reelStrip}
              style={{ transform: `translateY(-${d * 10}%)` }}
            >
              {DIGITS.split("").map((n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
};

export default SlotNumber;
