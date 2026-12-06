/**
 * @file Hoja de detalle de un producto: nombre, precio y fotos.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React, { useState } from "react";
import styles from "./ui.module.css";
import { formatMoney, parseUserPrice } from "./format.js";
import PhotoButton from "./PhotoButton.jsx";

/** Detalle de un producto: nombre, foto, foto de la etiqueta y precio. */
const ItemSheet = ({ item, onSave, onPhoto, onRemove, onViewImage, onClose }) => {
  const [name, setName] = useState(item.name || "");
  const [price, setPrice] = useState(String(item.price).replace(".", ","));

  const save = () => {
    const p = parseUserPrice(price);
    const patch = { name: name.trim() };
    if (Number.isFinite(p) && p > 0 && p !== item.price) {
      // si el usuario corrige el precio a mano, deja de contar como escaneado
      patch.price = p;
      patch.source = "manual";
      patch.registerPrice = null;
    }
    onSave(patch);
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
        <div className={styles.handle} />

        <div className={styles.photoRow}>
          <PhotoButton
            className={styles.bigPhoto}
            onPhoto={onPhoto}
            ariaLabel="Foto del producto"
          >
            {item.productPhoto ? (
              <img src={item.productPhoto} alt="Producto" />
            ) : (
              <span>
                📷
                <small>Foto del producto</small>
              </span>
            )}
          </PhotoButton>

          <button
            type="button"
            className={styles.bigPhoto}
            disabled={!item.labelImage}
            onClick={() => item.labelImage && onViewImage(item.labelImage)}
          >
            {item.labelImage ? (
              <img src={item.labelImage} alt="Etiqueta" />
            ) : (
              <span>
                🏷️
                <small>Sin foto de etiqueta</small>
              </span>
            )}
            {item.labelImage && <em className={styles.photoTag}>Etiqueta 🔍</em>}
          </button>
        </div>

        <label className={styles.field}>
          <span>Producto</span>
          <input
            value={name}
            placeholder="Ej: Yerba 1kg"
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
          />
        </label>

        <label className={styles.field}>
          <span>Precio en góndola</span>
          <div className={styles.money}>
            <b>$</b>
            <input inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
        </label>

        <p className={styles.sourceNote}>
          {item.source === "scan"
            ? "🎯 Precio escaneado de la etiqueta. La foto sirve de prueba en caja."
            : "✍️ Precio cargado a mano. Si en caja no coincide, revisá que esté bien cargado."}
        </p>

        <div className={styles.row}>
          <button type="button" className={styles.btnDanger} onClick={onRemove}>
            Quitar
          </button>
          <button type="button" className={styles.btnPrimary} onClick={save}>
            Guardar · {formatMoney(parseUserPrice(price) || item.price)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ItemSheet;
