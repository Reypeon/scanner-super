/**
 * @file Acciones principales de la app: escanear, confirmar precio, fotos y verificación en caja.
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`. La lógica es la misma;
 * solo se movió para que `App.jsx` quede como composición de pantallas.
 */
import { useState } from "react";
import { itemStatus } from "../cart.js";
import { scanLabel, sendFeedback } from "../api.js";
import { sfx } from "../sfx.js";

/**
 * 🤖 Une carrito + juego + sonidos para cada acción del usuario.
 * @param {object} deps
 * @param {ReturnType<typeof import("../cart.js").useCart>} deps.cart
 * @param {ReturnType<typeof import("../game.js").useGame>} deps.game
 * @param {(big?: boolean) => void} deps.celebrate Efecto de festejo (ver `useCelebration`).
 * @param {(msg: string) => void} deps.setError Muestra un aviso de error.
 */
export function useShoppingActions({ cart, game, celebrate, setError }) {
  const [busy, setBusy] = useState(false);
  /** 🤖 Hoja de selección de precio abierta: `{ candidates, image, manualOnly }` o `null`. */
  const [picker, setPicker] = useState(null);

  /** 🤖 La cámara capturó una etiqueta: la manda al OCR y abre el selector de precio. */
  const handleCapture = async (blob, image) => {
    sfx.shutter();
    sfx.spin();
    setBusy(true);
    setError("");
    try {
      const { candidates, product } = await scanLabel(blob);
      sfx.coin();
      // 🤖 guardamos la foto para mandarla al dataset cuando el usuario confirme
      setPicker({ candidates, image, blob, product });
    } catch (err) {
      sfx.error();
      game.onScanFailed();
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  /** 🤖 Abre el selector para cargar un precio a mano (sin escanear). */
  const openManual = () => setPicker({ candidates: [], image: null, manualOnly: true });

  /** 🤖 El usuario confirmó un precio: lo agrega al carrito y suma XP. */
  const confirmPrice = (value, name, source) => {
    const fromScan = source === "scan" && !picker?.manualOnly;
    // 🤖 dataset del OCR: foto + precio real (también si lo corrigió a mano)
    if (picker?.blob) {
      sendFeedback(picker.blob, { price: value, candidates: picker.candidates, source, name });
    }
    cart.addItem({
      price: value,
      name,
      source: fromScan ? "scan" : "manual",
      labelImage: picker?.image ?? null,
    });
    if (fromScan) {
      sfx.jackpot();
      game.onScanAdded();
      celebrate(game.combo + 1 >= 3);
    } else {
      sfx.coin();
      game.onManualAdded();
      celebrate(false);
    }
    if (name) game.onNamed();
    setPicker(null);
  };

  /** 🤖 Guarda la foto del producto; da XP solo la primera vez por ítem. */
  const addPhoto = (id, img) => {
    const had = cart.items.find((i) => i.id === id)?.productPhoto;
    cart.updateItem(id, { productPhoto: img });
    sfx.coin();
    if (!had) game.onPhoto();
  };

  /** 🤖 Modo caja: registra lo que cobraron y detecta diferencias con la góndola. */
  const verify = (item, registerPrice) => {
    const wasPending = itemStatus(item) === "pending";
    cart.updateItem(item.id, { registerPrice });
    const diff = Math.abs(registerPrice - item.price) >= 0.01;
    const pendingAfter = cart.items.filter(
      (i) => i.id !== item.id && itemStatus(i) === "pending"
    ).length;
    if (diff) sfx.error();
    else sfx.coin();
    if (wasPending || diff) game.onVerified({ diff, allDone: pendingAfter === 0 && !diff });
  };

  return {
    busy,
    picker,
    closePicker: () => setPicker(null),
    openManual,
    handleCapture,
    confirmPrice,
    addPhoto,
    verify,
  };
}
