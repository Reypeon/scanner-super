/**
 * @file Modo caja: verificar lo que cobran contra el precio de góndola.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 * 🤖 2026-12-06: botón "Pagar con tarjeta" (Mobbex) agregado por IA (Claude).
 * 🤖 2026-12-13: App.jsx ya no pasa `onPay`, así que el botón no se muestra (pagos pausados hasta un plan Premium).
 */
import React, { useState } from "react";
import styles from "./ui.module.css";
import { formatMoney, parseUserPrice } from "./format.js";
import { itemStatus } from "./cart.js";
import PayButton from "./components/PayButton.jsx"; // 🤖 pagos

/**
 * Modo caja: el usuario marca cada producto a medida que lo cobran.
 * - Tocar ✓ = cobraron lo mismo.
 * - Escribir otro precio = hay diferencia. Si el precio fue escaneado,
 *   se muestra la foto de la etiqueta para enseñarla al cajero.
 * 🤖 - `onPay`, `paying`, `payError`: pagar el total cobrado con tarjeta (ver `hooks/usePayment.js`).
 */
const CheckoutSheet = ({ items, onVerify, onViewImage, onClose, onPay, paying, payError }) => {
  const [editing, setEditing] = useState(null);
  const [value, setValue] = useState("");

  const expected = items.reduce((a, i) => a + i.price * i.qty, 0);
  const charged = items.reduce((a, i) => a + (i.registerPrice ?? i.price) * i.qty, 0);
  const done = items.filter((i) => itemStatus(i) !== "pending").length;
  const diffItems = items.filter((i) => itemStatus(i) === "diff");

  const confirmEdit = (item) => {
    const p = parseUserPrice(value);
    if (Number.isFinite(p) && p > 0) onVerify(item, p);
    setEditing(null);
    setValue("");
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.sheet} ${styles.sheetTall}`} onClick={(e) => e.stopPropagation()}>
        <div className={styles.handle} />
        <h2 className={styles.sheetTitle}>🧾 Modo caja</h2>
        <p className={styles.sheetSub}>
          Marcá cada producto cuando lo pasen. Si cobran otro precio, escribilo.
        </p>

        <div className={styles.progress}>
          <div style={{ width: `${(done / Math.max(items.length, 1)) * 100}%` }} />
          <span>
            {done}/{items.length} verificados
          </span>
        </div>

        <ul className={styles.checkList}>
          {items.map((item) => {
            const st = itemStatus(item);
            const isEditing = editing === item.id;
            return (
              <li key={item.id} className={`${styles.checkItem} ${styles[`st_${st}`]}`}>
                <div className={styles.checkThumb}>
                  {item.productPhoto || item.labelImage ? (
                    <img src={item.productPhoto || item.labelImage} alt="" />
                  ) : (
                    <span>🛒</span>
                  )}
                </div>

                <div className={styles.checkInfo}>
                  <strong>
                    {item.name || "Producto"} {item.qty > 1 && `x${item.qty}`}
                  </strong>
                  <span>
                    Góndola {formatMoney(item.price)}
                    {st === "diff" && (
                      <>
                        {" · "}
                        <b className={styles.diffText}>Caja {formatMoney(item.registerPrice)}</b>
                      </>
                    )}
                  </span>

                  {st === "diff" && (
                    <div className={styles.dispute}>
                      {item.source === "scan" && item.labelImage ? (
                        <>
                          <span>
                            Escaneaste la etiqueta: el error parece ser de la góndola o de caja.
                          </span>
                          <button type="button" onClick={() => onViewImage(item.labelImage)}>
                            📸 Mostrar etiqueta al cajero
                          </button>
                        </>
                      ) : (
                        <span>
                          Lo cargaste a mano: revisá la etiqueta, puede que se haya cargado mal.
                        </span>
                      )}
                    </div>
                  )}

                  {isEditing && (
                    <div className={styles.money}>
                      <b>$</b>
                      <input
                        autoFocus
                        inputMode="decimal"
                        placeholder="Precio cobrado"
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && confirmEdit(item)}
                      />
                      <button type="button" onClick={() => confirmEdit(item)}>
                        OK
                      </button>
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <div className={styles.checkBtns}>
                    <button
                      type="button"
                      className={styles.okBtn}
                      onClick={() => onVerify(item, item.price)}
                      aria-label="Cobraron lo mismo"
                    >
                      ✓
                    </button>
                    <button
                      type="button"
                      className={styles.diffBtn}
                      onClick={() => {
                        setEditing(item.id);
                        setValue("");
                      }}
                      aria-label="Cobraron otro precio"
                    >
                      ≠
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className={styles.checkTotals}>
          <div>
            <span>Según tu lista</span>
            <strong>{formatMoney(expected)}</strong>
          </div>
          <div>
            <span>Cobrado</span>
            <strong>{formatMoney(charged)}</strong>
          </div>
          <div className={charged - expected > 0.009 ? styles.bad : styles.good}>
            <span>Diferencia</span>
            <strong>
              {charged - expected > 0 ? "+" : ""}
              {formatMoney(charged - expected)}
            </strong>
          </div>
        </div>
        {diffItems.length > 0 && (
          <p className={styles.sheetSub}>
            ⚠️ {diffItems.length} {diffItems.length === 1 ? "producto" : "productos"} con precio
            distinto.
          </p>
        )}

        {/* 🤖 Pago con tarjeta: crédito en cuotas o débito */}
        {onPay && <PayButton total={charged} paying={paying} error={payError} onPay={onPay} />}

        <button type="button" className={styles.btnGhost} onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>
  );
};

export default CheckoutSheet;
