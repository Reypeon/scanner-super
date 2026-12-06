/**
 * @file 🤖 Aviso con el resultado del pago al volver de Mobbex.
 * 🤖 Creado por IA (Claude), 2026-12-06.
 */
import styles from "./PaymentResult.module.css";

const TEXTS = {
  approved: { icon: "✅", title: "¡Pago aprobado!", sub: "Ya podés vaciar el carrito." },
  pending: { icon: "⏳", title: "Pago en espera", sub: "Mobbex lo está revisando." },
  rejected: { icon: "❌", title: "Pago rechazado", sub: "Probá con otra tarjeta." },
  cancelled: { icon: "↩️", title: "Pago cancelado", sub: "No se cobró nada." },
  expired: { icon: "⌛", title: "El link de pago venció", sub: "Iniciá el pago de nuevo." },
};

/**
 * 🤖 @param {{ result: {state: string, transactionId: string}, onClose: () => void, onClearCart: () => void }} props
 */
const PaymentResult = ({ result, onClose, onClearCart }) => {
  const t = TEXTS[result.state] || TEXTS.rejected;
  return (
    <div className={`${styles.box} ${styles[result.state] || ""}`} role="status">
      <span className={styles.icon}>{t.icon}</span>
      <div className={styles.text}>
        <strong>{t.title}</strong>
        <span>{t.sub}</span>
        {result.transactionId && result.transactionId !== "-1" && (
          <small>Operación {result.transactionId}</small>
        )}
      </div>
      {result.state === "approved" && (
        <button type="button" className={styles.action} onClick={onClearCart}>
          Vaciar
        </button>
      )}
      <button type="button" className={styles.close} onClick={onClose} aria-label="Cerrar">
        ✕
      </button>
    </div>
  );
};

export default PaymentResult;
