/**
 * @file Lista del carrito: cantidades, fotos, estado en caja y botones vaciar/caja.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import styles from "./CartList.module.css";
import { formatMoney } from "./format.js";
import { itemStatus } from "./cart.js";
import PhotoButton from "./PhotoButton.jsx";

const STATUS = {
  ok: { icon: "✅", label: "OK en caja" },
  diff: { icon: "⚠️", label: "Precio distinto" },
};

const CartList = ({ items, onQty, onRemove, onOpen, onPhoto, onCheckout, onClear }) => {
  if (items.length === 0) {
    return (
      <section className={styles.empty}>
        <span className={styles.emptyIcon}>🛒</span>
        <p>Tu lista está vacía</p>
        <small>Escaneá la etiqueta de un producto para sumarlo</small>
      </section>
    );
  }

  const diffs = items.filter((i) => itemStatus(i) === "diff").length;

  return (
    <section className={styles.cart}>
      <div className={styles.head}>
        <h2>
          Mi lista <span>{items.length}</span>
        </h2>
        <div className={styles.headBtns}>
          <button type="button" className={styles.checkout} onClick={onCheckout}>
            🧾 Modo caja
            {diffs > 0 && <b>{diffs}</b>}
          </button>
          <button type="button" className={styles.clear} onClick={onClear} aria-label="Vaciar">
            🗑
          </button>
        </div>
      </div>

      <ul className={styles.list}>
        {items.map((item) => {
          const st = STATUS[itemStatus(item)];
          return (
            <li
              key={item.id}
              className={`${styles.item} ${itemStatus(item) === "diff" ? styles.itemDiff : ""}`}
            >
              <PhotoButton
                className={styles.photo}
                onPhoto={(img) => onPhoto(item.id, img)}
                ariaLabel="Foto del producto"
              >
                {item.productPhoto ? (
                  <img src={item.productPhoto} alt="" />
                ) : (
                  <span className={styles.photoEmpty}>
                    📷
                    <small>+XP</small>
                  </span>
                )}
              </PhotoButton>

              <button type="button" className={styles.info} onClick={() => onOpen(item.id)}>
                <span className={styles.name}>
                  {item.name || <em>Agregar nombre…</em>}
                </span>
                <span className={styles.price}>{formatMoney(item.price)}</span>
                <span className={styles.meta}>
                  <span className={item.source === "scan" ? styles.tagScan : styles.tagManual}>
                    {item.source === "scan" ? "🎯 Escaneado" : "✍️ Manual"}
                  </span>
                  {st && (
                    <span className={styles.tagStatus} title={st.label}>
                      {st.icon}
                    </span>
                  )}
                  {item.qty > 1 && (
                    <span className={styles.subtotal}>= {formatMoney(item.price * item.qty)}</span>
                  )}
                </span>
              </button>

              <div className={styles.qty}>
                <button type="button" onClick={() => onQty(item.id, 1)} aria-label="Agregar uno">
                  +
                </button>
                <span>{item.qty}</span>
                <button
                  type="button"
                  onClick={() => (item.qty === 1 ? onRemove(item.id) : onQty(item.id, -1))}
                  aria-label="Quitar uno"
                >
                  {item.qty === 1 ? "✕" : "−"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default CartList;
