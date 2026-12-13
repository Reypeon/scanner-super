/**
 * @file Efectos de sonido sintetizados con WebAudio (`sfx.coin()`, `sfx.jackpot()`, ...).
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 * 🤖 2026-12-13: sonidos más suaves (ondas seno/triángulo) en lugar de los "bip" de máquina de casino.
 *    Se mantienen los nombres (`coin`, `jackpot`) para no tocar el resto del código.
 */
// Efectos de sonido generados con WebAudio (sin archivos de audio).
let ctx = null;
let muted = localStorage.getItem("scanner_muted") === "1";

const audio = () => {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};

// iPhone: el audio solo se habilita dentro de un toque del usuario.
// Al primer toque "despertamos" el audio con un sonido mudo.
const unlock = () => {
  const a = audio();
  if (!a) return;
  const buf = a.createBuffer(1, 1, 22050);
  const src = a.createBufferSource();
  src.buffer = buf;
  src.connect(a.destination);
  src.start(0);
  ["touchend", "pointerdown", "keydown"].forEach((ev) =>
    document.removeEventListener(ev, unlock, true)
  );
};
["touchend", "pointerdown", "keydown"].forEach((ev) =>
  document.addEventListener(ev, unlock, true)
);

const tone = (freq, start, dur, type = "square", vol = 0.08) => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + start;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
};

const play = (fn) => {
  if (muted) return;
  try {
    fn();
  } catch {
    /* sin audio */
  }
};

export const sfx = {
  isMuted: () => muted,
  setMuted(v) {
    muted = v;
    localStorage.setItem("scanner_muted", v ? "1" : "0");
  },
  tap: () => play(() => tone(660, 0, 0.05, "triangle", 0.05)),
  spin: () =>
    play(() => {
      for (let i = 0; i < 4; i++) tone(520 + i * 90, i * 0.06, 0.06, "triangle", 0.04);
    }),
  coin: () =>
    play(() => {
      tone(880, 0, 0.1, "sine", 0.09);
      tone(1175, 0.08, 0.22, "sine", 0.08);
    }),
  jackpot: () =>
    play(() => {
      [659, 784, 1047].forEach((f, i) => tone(f, i * 0.1, 0.25, "sine", 0.08));
    }),
  levelUp: () =>
    play(() => {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.3, "triangle", 0.07));
    }),
  error: () =>
    play(() => {
      tone(330, 0, 0.12, "triangle", 0.07);
      tone(247, 0.12, 0.22, "triangle", 0.07);
    }),
  shutter: () => play(() => tone(1400, 0, 0.04, "triangle", 0.05)),
};
