/**
 * @file Consejo para instalar la app en iPhone (Compartir → Agregar a inicio).
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React, { useState } from "react";
import styles from "./ui.module.css";

const KEY = "scanner_ios_tip_closed";

const isIOS = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const isInstalled = () =>
  window.navigator.standalone === true ||
  window.matchMedia?.("(display-mode: standalone)").matches;

/** En iPhone no hay botón "Instalar": mostramos cómo agregarla al inicio. */
const IosInstallTip = () => {
  const [open, setOpen] = useState(
    () => isIOS() && !isInstalled() && localStorage.getItem(KEY) !== "1"
  );
  if (!open) return null;

  return (
    <div className={styles.iosTip} role="note">
      <span className={styles.iosTipIcon}>📲</span>
      <p>
        <strong>Instalala en tu iPhone</strong>
        Tocá <b className={styles.shareIcon}>⬆︎</b> <b>Compartir</b> y después{" "}
        <b>"Agregar a inicio"</b>. Se abre a pantalla completa, como una app.
      </p>
      <button
        type="button"
        aria-label="Cerrar"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          setOpen(false);
        }}
      >
        ✕
      </button>
    </div>
  );
};

export default IosInstallTip;
