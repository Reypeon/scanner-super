/**
 * @file Animación de confeti.
 * 🤖 2026-12-13: colores de la marca y emojis de súper (sin monedas ni cerezas de casino).
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React, { useEffect, useState } from "react";
import styles from "./ui.module.css";

const COLORS = ["#12a150", "#ffd43b", "#2563eb", "#7bd88f", "#ff8a3d"];
const EMOJIS = ["🛒", "🥕", "⭐", "🍎", "🥖"];

/** Lluvia de confeti y monedas. Cambiá `trigger` para disparar una ráfaga. */
const Confetti = ({ trigger, big = false }) => {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (!trigger) return;
    const n = big ? 70 : 28;
    const pieces = Array.from({ length: n }, (_, i) => ({
      id: i,
      emoji: Math.random() < (big ? 0.35 : 0.25) ? EMOJIS[i % EMOJIS.length] : null,
      color: COLORS[i % COLORS.length],
      x: (Math.random() - 0.5) * (big ? 120 : 80), // vw
      y: -(30 + Math.random() * (big ? 70 : 45)), // vh
      r: (Math.random() - 0.5) * 900,
      delay: Math.random() * 0.15,
      dur: 1.1 + Math.random() * 0.8,
    }));
    const id = trigger;
    setBursts((b) => [...b, { id, pieces }]);
    const t = setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 2200);
    return () => clearTimeout(t);
  }, [trigger, big]);

  return (
    <div className={styles.confetti} aria-hidden="true">
      {bursts.map((b) =>
        b.pieces.map((p) => (
          <span
            key={`${b.id}-${p.id}`}
            className={p.emoji ? styles.coin : styles.piece}
            style={{
              "--x": `${p.x}vw`,
              "--y": `${p.y}vh`,
              "--r": `${p.r}deg`,
              background: p.emoji ? "none" : p.color,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.dur}s`,
            }}
          >
            {p.emoji}
          </span>
        ))
      )}
    </div>
  );
};

export default Confetti;
