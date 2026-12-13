/**
 * @file Barra superior: logo, botones "Instalar" y "Manual", y el HUD del juego.
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`.
 */
import React from "react";
import GameHud from "../GameHud.jsx";
import { sfx } from "../sfx.js";
import styles from "../../app.module.css";

/**
 * @param {object} props
 * @param {object} props.game Estado del juego (`useGame`).
 * @param {boolean} props.canInstall Si se muestra el botón "Instalar".
 * @param {() => void} props.onInstall
 * @param {() => void} props.onManual Abre la carga manual de precio.
 * @param {boolean} props.muted
 * @param {() => void} props.onToggleMute
 * @param {() => void} props.onTrophies Abre la pantalla de logros.
 * @param {"light" | "dark"} props.theme 🤖 Tema actual.
 * @param {() => void} props.onToggleTheme 🤖 Cambia entre claro y oscuro.
 */
const TopBar = ({
  game,
  canInstall,
  onInstall,
  onManual,
  muted,
  onToggleMute,
  onTrophies,
  theme,
  onToggleTheme,
}) => (
  <header className={styles.topbar}>
    <div className={styles.brand}>
      {/* 🤖 2026-12-13: logo SVG en lugar del emoji 🎰 */}
      <span className={styles.logo}>
        <img src="/icons/logo.svg" alt="" />
      </span>
      <span className={styles.brandText}>
        Scan<b>Price</b>
      </span>
      {canInstall && (
        <button type="button" className={styles.installBtn} onClick={onInstall}>
          📲 Instalar
        </button>
      )}
      <button
        type="button"
        className={styles.manualBtn}
        onClick={() => {
          sfx.tap();
          onManual();
        }}
      >
        ✍️ Manual
      </button>
    </div>
    <GameHud
      game={game}
      muted={muted}
      onToggleMute={onToggleMute}
      onTrophies={onTrophies}
      theme={theme}
      onToggleTheme={onToggleTheme}
    />
  </header>
);

export default TopBar;
