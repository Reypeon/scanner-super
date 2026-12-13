/**
 * @file Barra inferior con el total del carrito (los dígitos ruedan al cambiar).
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`.
 */
import React from "react";
import SlotNumber from "../SlotNumber.jsx";
import styles from "../../app.module.css";

/**
 * @param {object} props
 * @param {number} props.total Total en pesos.
 * @param {number} props.count Cantidad de productos (sumando cantidades).
 * @param {number} props.pulse Cambia de valor para disparar el destello del total.
 */
const TotalBar = ({ total, count, pulse }) => (
  <footer className={styles.totalBar}>
    <div>
      <span className={styles.totalLabel}>
        TOTAL
        <small>
          {count} {count === 1 ? "producto" : "productos"}
        </small>
      </span>
      <span className={styles.totalWrap}>
        {pulse > 0 && <span key={pulse} className={styles.flash} />}
        <SlotNumber value={total} className={styles.totalValue} />
      </span>
    </div>
  </footer>
);

export default TotalBar;
