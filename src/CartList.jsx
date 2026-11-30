import React from "react";
import styles from "./CartList.module.css";
import { formatMoney } from "./format.js";

const CartList = ({ items, onQty, onRemove, onClear }) => {
  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <span className={styles.emptyIcon}>🛒</span>
        <p>Tu carrito está vacío</p>
        <small>Escaneá una etiqueta para empezar</small>
      </section>
    );
  }

  return (
    <section className={styles.cart}>
      <div className={styles.head}>
        <h2>Carrito</h2>
        <button type="button" className={styles.clear} onClick={onClear}>
          Vaciar
        </button>
      </div>

      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <div className={styles.thumb}>
              {item.image ? <img src={item.image} alt="" /> : <span>$</span>}
            </div>

            <div className={styles.info}>
              <span className={styles.price}>{formatMoney(item.price)}</span>
              {item.qty > 1 && (
                <span className={styles.subtotal}>
                  Subtotal {formatMoney(item.price * item.qty)}
                </span>
              )}
            </div>

            <div className={styles.qty}>
              <button
                type="button"
                onClick={() => (item.qty === 1 ? onRemove(item.id) : onQty(item.id, -1))}
                aria-label="Quitar uno"
              >
                {item.qty === 1 ? "🗑" : "−"}
              </button>
              <span>{item.qty}</span>
              <button type="button" onClick={() => onQty(item.id, 1)} aria-label="Agregar uno">
                +
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CartList;
