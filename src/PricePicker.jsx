/**
 * @file Hoja para elegir/corregir el precio escaneado.
 * 🤖 2026-12-13: la "máquina tragamonedas" pasó a ser una tarjeta de etiqueta de precio.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React, { useEffect, useState } from "react";
import styles from "./PricePicker.module.css";
import { formatMoney, parseUserPrice } from "./format.js";
import SlotNumber from "./SlotNumber.jsx";
import { sfx } from "./sfx.js";

/**
 * Hoja para confirmar el precio, mostrado como una etiqueta de góndola.
 * - Si hay varios candidatos, el usuario elige uno.
 * - Siempre puede corregirlo a mano.
 */
const PricePicker = ({ candidates, image, product = null, manualOnly = false, onConfirm, onCancel }) => {
  const [selected, setSelected] = useState(candidates[0]?.value ?? null);
  const [manual, setManual] = useState("");
  const [useManual, setUseManual] = useState(candidates.length === 0);
  const [name, setName] = useState(product || ""); // 🤖 nombre sugerido por la IA
  const [shown, setShown] = useState(0);

  const manualValue = parseUserPrice(manual);
  const finalValue = useManual ? manualValue : selected;
  const canConfirm = Number.isFinite(finalValue) && finalValue > 0;
  const several = candidates.length > 1;

  // los rodillos arrancan en 0 y "caen" en el precio
  useEffect(() => {
    const t = setTimeout(() => setShown(canConfirm ? finalValue : 0), 60);
    return () => clearTimeout(t);
  }, [finalValue, canConfirm]);

  const confirm = () => {
    if (canConfirm) onConfirm(finalValue, name.trim(), useManual ? "manual" : "scan");
  };

  return (
    <div className={styles.backdrop} onClick={onCancel}>
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.handle} />

        <div className={styles.machine}>
          <p className={styles.machineTitle}>
            {candidates.length === 0
              ? manualOnly
                ? "Carga manual"
                : "No pudimos leer el precio"
              : several
              ? "Encontramos varios precios"
              : "Precio detectado"}
          </p>
          <SlotNumber value={shown} className={styles.machineSlot} />
          {image && <img src={image} alt="" className={styles.thumb} />}
        </div>

        <p className={styles.help}>
          {several
            ? "Encontramos varios precios. Elegí el del producto:"
            : candidates.length
            ? "Confirmalo o corregilo antes de sumarlo."
            : manualOnly
            ? "Escribí el precio del producto."
            : "No pudimos leer la etiqueta. Escribí el precio a mano."}
        </p>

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
                    sfx.tap();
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

        <input
          className={styles.name}
          placeholder="¿Qué producto es? (opcional, +5 XP)"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
        />

        <div className={styles.footer}>
          <button type="button" className={styles.ghost} onClick={onCancel}>
            {manualOnly ? "Cancelar" : "↻ Otra vez"}
          </button>
          <button type="button" className={styles.primary} disabled={!canConfirm} onClick={confirm}>
            Sumar {canConfirm ? formatMoney(finalValue) : ""}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PricePicker;
