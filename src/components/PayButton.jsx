/**
 * @file 🤖 Botón "Pagar con tarjeta" (crédito en cuotas o débito, vía Mobbex).
 * 🤖 Creado por IA (Claude), 2026-12-06. Se muestra dentro del modo caja.
 */
import { formatMoney } from "../format.js";
import styles from "./PayButton.module.css";

/** 🤖 Cartel "MODO PRUEBA": se oculta con VITE_PAYMENTS_TEST=false cuando cobres de verdad. */
const TEST_MODE = import.meta.env.VITE_PAYMENTS_TEST !== "false";

/**
 * 🤖 @param {{ total: number, paying: boolean, error: string, onPay: () => void }} props
 */
const PayButton = ({ total, paying, error, onPay }) => (
  <div className={styles.pay}>
    <button type="button" className={styles.btn} onClick={onPay} disabled={paying || total <= 0}>
      {paying ? "Abriendo pago…" : `💳 Pagar ${formatMoney(total)}`}
    </button>
    <p className={styles.hint}>
      Crédito en cuotas o débito, con Mobbex
      {TEST_MODE && <span className={styles.test}>MODO PRUEBA</span>}
    </p>
    {error && <p className={styles.error}>{error}</p>}
  </div>
);

export default PayButton;
