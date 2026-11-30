import React, { useState } from "react";
import styles from "./PricePicker.module.css";
import { formatMoney, parseUserPrice } from "./format.js";

/**
 * Hoja inferior para confirmar el precio.
 * - Si hay varios candidatos, el usuario elige uno.
 * - Siempre puede corregirlo a mano.
 */
const PricePicker = ({ candidates, image, manualOnly = false, onConfirm, onCancel }) => {
  const [selected, setSelected] = useState(candidates[0]?.value ?? null);
  const [manual, setManual] = useState("");
  const [useManual, setUseManual] = useState(candidates.length === 0);

  const manualValue = parseUserPrice(manual);
  const finalValue = useManual ? manualValue : selected;
  const canConfirm = Number.isFinite(finalValue) && finalValue > 0;

  const several = candidates.length > 1;

  return (
    <div className={styles.backdrop} onClick={onCancel}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.handle} />

        <header className={styles.header}>
          {image && <img src={image} alt="" className={styles.thumb} />}
          <div>
            <h2>
              {candidates.length === 0
                ? "Cargá el precio"
                : several
                ? "Encontramos varios precios"
                : "Precio detectado"}
            </h2>
            <p>
              {several
                ? "Elegí el que corresponde al producto."
                : candidates.length
                ? "Confirmalo o corregilo antes de agregarlo."
                : manualOnly
                ? "Escribí el precio del producto."
                : "No pudimos leerlo, escribilo a mano."}
            </p>
          </div>
        </header>

        {candidates.length > 0 && (
          <div className={styles.options}>
            {candidates.map((c, idx) => {
              const active = !useManual && selected === c.value;
              return (
                <button
                  type="button"
                  key={c.value}
                  className={`${styles.option} ${active ? styles.active : ""}`}
                  onClick={() => {
                    setSelected(c.value);
                    setUseManual(false);
                  }}
                >
                  <span className={styles.radio} />
                  <span className={styles.amount}>{formatMoney(c.value)}</span>
                  {idx === 0 && several && <span className={styles.badge}>Más probable</span>}
                </button>
              );
            })}
          </div>
        )}

        <label className={`${styles.manual} ${useManual ? styles.active : ""}`}>
          <span>$</span>
          <input
            inputMode="decimal"
            placeholder={candidates.length ? "Otro precio" : "0,00"}
            value={manual}
            autoFocus={candidates.length === 0}
            onFocus={() => setUseManual(true)}
            onChange={(e) => {
              setManual(e.target.value);
              setUseManual(true);
            }}
          />
        </label>

        <div className={styles.footer}>
          <button type="button" className={styles.ghost} onClick={onCancel}>
            {manualOnly ? "Cancelar" : "Reintentar"}
          </button>
          <button
            type="button"
            className={styles.primary}
            disabled={!canConfirm}
            onClick={() => onConfirm(finalValue)}
          >
            Agregar {canConfirm ? formatMoney(finalValue) : ""}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PricePicker;
