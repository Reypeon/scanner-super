/**
 * @file Hoja con la grilla de logros desbloqueados/bloqueados.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import styles from "./ui.module.css";
import { ACHIEVEMENTS } from "./game.js";

const Achievements = ({ game, onClose }) => (
  <div className={styles.backdrop} onClick={onClose}>
    <div className={styles.sheet} onClick={(e) => e.stopPropagation()}>
      <div className={styles.handle} />
      <h2 className={styles.sheetTitle}>🏆 Logros</h2>
      <p className={styles.sheetSub}>
        {game.unlocked.length} de {ACHIEVEMENTS.length} · Mejor combo x{game.bestCombo} ·{" "}
        {game.scans} escaneos
      </p>
      <div className={styles.achGrid}>
        {ACHIEVEMENTS.map((a) => {
          const on = game.unlocked.includes(a.id);
          return (
            <div key={a.id} className={`${styles.achCard} ${on ? styles.achOn : ""}`}>
              <span>{on ? a.icon : "🔒"}</span>
              <strong>{a.title}</strong>
              <small>{a.desc}</small>
            </div>
          );
        })}
      </div>
      <button type="button" className={styles.btnGhost} onClick={onClose}>
        Cerrar
      </button>
    </div>
  </div>
);

export default Achievements;
