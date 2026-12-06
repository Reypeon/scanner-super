/**
 * @file Animaciones flotantes de +XP, logros y subida de nivel.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import styles from "./ui.module.css";

/** Animaciones flotantes: +XP, logros desbloqueados y subida de nivel. */
const GameToasts = ({ events }) => (
  <>
    <div className={styles.xpFloats}>
      {events
        .filter((e) => e.type === "xp")
        .map((e) => (
          <span key={e.id} className={styles.xpFloat}>
            +{e.amount} XP
          </span>
        ))}
    </div>

    <div className={styles.achievements}>
      {events
        .filter((e) => e.type === "achievement")
        .map((e) => (
          <div key={e.id} className={styles.achievement}>
            <span className={styles.achIcon}>{e.icon}</span>
            <div>
              <small>¡Logro desbloqueado!</small>
              <strong>{e.title}</strong>
            </div>
          </div>
        ))}
    </div>

    {events
      .filter((e) => e.type === "levelup")
      .slice(-1)
      .map((e) => (
        <div key={e.id} className={styles.levelUp}>
          <div>
            <small>¡SUBISTE DE NIVEL!</small>
            <strong>NIVEL {e.level}</strong>
          </div>
        </div>
      ))}
  </>
);

export default GameToasts;
