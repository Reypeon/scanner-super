/**
 * @file Efectos de sonido sintetizados con WebAudio (`sfx.coin()`, `sfx.jackpot()`, ...).
 * 🤖 Encabezado de documentación agregado por IA (Claude).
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
      for (let i = 0; i < 8; i++) tone(300 + i * 60, i * 0.05, 0.04, "square", 0.03);
    }),
  coin: () =>
    play(() => {
      tone(988, 0, 0.08, "square", 0.06);
      tone(1319, 0.08, 0.25, "square", 0.06);
    }),
  jackpot: () =>
    play(() => {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
        tone(f, i * 0.09, 0.14, "square", 0.06)
      );
    }),
  levelUp: () =>
    play(() => {
      [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.2, "sawtooth", 0.04));
    }),
  error: () =>
    play(() => {
      tone(220, 0, 0.15, "sawtooth", 0.05);
      tone(160, 0.15, 0.25, "sawtooth", 0.05);
    }),
  shutter: () => play(() => tone(1800, 0, 0.03, "square", 0.04)),
};
