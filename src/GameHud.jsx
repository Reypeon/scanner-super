/**
 * @file HUD del juego: nivel, barra de XP, combo, racha, logros y sonido.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 * 🤖 2026-12-13: botón 🌙/☀️ para cambiar entre modo claro y oscuro.
 */
import React from "react";
import styles from "./ui.module.css";

/** Barra superior de juego: nivel, XP, combo y racha de días. */
const GameHud = ({ game, onTrophies, muted, onToggleMute, theme, onToggleTheme }) => {
  const { level, current, need } = game.level;
  const pct = Math.min(100, (current / need) * 100);

  return (
    <div className={styles.hud}>
      <div className={styles.levelBadge} title="Nivel">
        <span>NV</span>
        <strong>{level}</strong>
      </div>

      <div className={styles.xpWrap}>
        <div className={styles.xpTop}>
          <span>
            {current}/{need} XP
          </span>
          <span className={styles.hudStats}>
            {game.combo > 1 && <b className={styles.combo}>🔥 x{game.combo}</b>}
            {game.dayStreak > 0 && <b title="Días seguidos">📅 {game.dayStreak}</b>}
          </span>
        </div>
        <div className={styles.xpBar}>
          <div className={styles.xpFill} style={{ width: `${pct}%` }} />
        </div>
      </div>

      <button type="button" className={styles.hudBtn} onClick={onTrophies} aria-label="Logros">
        🏆<small>{game.unlocked.length}</small>
      </button>
      <button type="button" className={styles.hudBtn} onClick={onToggleMute} aria-label="Sonido">
        {muted ? "🔇" : "🔊"}
      </button>
      {/* 🤖 modo claro / oscuro */}
      {onToggleTheme && (
        <button
          type="button"
          className={styles.hudBtn}
          onClick={onToggleTheme}
          aria-label={theme === "dark" ? "Pasar a modo claro" : "Pasar a modo oscuro"}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      )}
    </div>
  );
};

export default GameHud;
