/**
 * @file Hook de "festejos": confeti, pulso del total, vibración y sonidos del juego.
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`.
 */
import { useEffect, useState } from "react";
import { sfx } from "../sfx.js";

/**
 * 🤖 Conecta los eventos del juego con los efectos visuales y de sonido.
 * @param {ReturnType<typeof import("../game.js").useGame>} game Estado del juego.
 * @param {number} cartSize Cantidad de ítems distintos en el carrito (para el logro "Carrito lleno").
 * @returns {{
 *   confetti: { n: number, big: boolean },
 *   totalPulse: number,
 *   celebrate: (big?: boolean) => void,
 * }}
 */
export function useCelebration(game, cartSize) {
  const [confetti, setConfetti] = useState({ n: 0, big: false });
  const [totalPulse, setTotalPulse] = useState(0);

  // sonido + confeti grande al subir de nivel o desbloquear logro
  const lastEvent = game.events[game.events.length - 1];
  useEffect(() => {
    if (!lastEvent) return;
    if (lastEvent.type === "levelup") {
      sfx.levelUp();
      setConfetti((c) => ({ n: c.n + 1, big: true }));
    } else if (lastEvent.type === "achievement") {
      sfx.jackpot();
    }
  }, [lastEvent?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    game.onCartSize(cartSize);
  }, [cartSize]); // eslint-disable-line react-hooks/exhaustive-deps

  /** 🤖 Dispara confeti (grande si `big`), hace "latir" el total y vibra el celu. */
  const celebrate = (big = false) => {
    setConfetti((c) => ({ n: c.n + 1, big }));
    setTotalPulse((n) => n + 1);
    navigator.vibrate?.(big ? [40, 40, 80] : 40);
  };

  return { confetti, totalPulse, celebrate };
}
