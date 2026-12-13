/**
 * @file Gamificación: hook `useGame` con XP, niveles, combos, racha diaria y logros.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import { useCallback, useEffect, useRef, useState } from "react";

/*
  Gamificación: XP, niveles, racha diaria y logros.
  Todo se guarda en localStorage. No hay dinero ni apuestas: los premios
  son solo puntos y medallas por usar la app.
*/

const KEY = "scanner_game";

export const XP = {
  scan: 25,
  manual: 10,
  photo: 15,
  name: 5,
  verify: 10,
  catchError: 50,
};

export const ACHIEVEMENTS = [
  { id: "first_scan", icon: "🏷️", title: "Primer escaneo", desc: "Escaneaste tu primer precio" },
  { id: "combo3", icon: "🔥", title: "Combo x3", desc: "3 escaneos seguidos sin fallar" },
  { id: "combo10", icon: "💥", title: "Combo x10", desc: "10 escaneos seguidos sin fallar" },
  { id: "cart10", icon: "🛒", title: "Carrito lleno", desc: "10 productos en el carrito" },
  { id: "photo1", icon: "📸", title: "Paparazzi", desc: "Sacaste la primera foto de un producto" },
  { id: "photo10", icon: "🖼️", title: "Galería", desc: "10 fotos de productos" },
  { id: "verify_all", icon: "✅", title: "Caja perfecta", desc: "Verificaste toda la compra en caja" },
  { id: "catch", icon: "🕵️", title: "Detective", desc: "Encontraste un precio distinto en caja" },
  { id: "streak3", icon: "📅", title: "Habitué", desc: "Usaste la app 3 días seguidos" },
  { id: "level5", icon: "👑", title: "VIP", desc: "Llegaste al nivel 5" },
];

export const levelFromXp = (xp) => {
  // cada nivel pide un poco más: 100, 150, 200, ...
  let level = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    level += 1;
    need += 50;
  }
  return { level, current: rest, need };
};

const today = () => new Date().toISOString().slice(0, 10);
const yesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

const initial = () => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && typeof s.xp === "number") return s;
  } catch {
    /* empezamos de cero */
  }
  return {
    xp: 0,
    combo: 0,
    bestCombo: 0,
    scans: 0,
    photos: 0,
    unlocked: [],
    dayStreak: 0,
    lastDay: null,
  };
};

export function useGame() {
  const [state, setState] = useState(initial);
  const [events, setEvents] = useState([]); // { id, type, ... } para mostrar animaciones
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  const push = useCallback((ev) => {
    const id = Math.random();
    setEvents((e) => [...e, { id, ...ev }]);
    setTimeout(() => setEvents((e) => e.filter((x) => x.id !== id)), ev.ms || 2600);
  }, []);

  /** Aplica un cambio, calcula XP / logros / subida de nivel y emite eventos. */
  const apply = useCallback(
    (fn) => {
      const prev = stateRef.current;
      const next = { ...prev, unlocked: [...prev.unlocked] };
      const gained = fn(next) || 0;

      // racha diaria
      const d = today();
      if (next.lastDay !== d) {
        next.dayStreak = next.lastDay === yesterday() ? next.dayStreak + 1 : 1;
        next.lastDay = d;
      }

      next.xp += gained;

      const unlock = (id) => {
        if (!next.unlocked.includes(id)) {
          next.unlocked.push(id);
          const a = ACHIEVEMENTS.find((x) => x.id === id);
          push({ type: "achievement", ...a, ms: 3200 });
        }
      };
      if (next.scans >= 1) unlock("first_scan");
      if (next.combo >= 3) unlock("combo3");
      if (next.combo >= 10) unlock("combo10");
      if (next.photos >= 1) unlock("photo1");
      if (next.photos >= 10) unlock("photo10");
      if (next.dayStreak >= 3) unlock("streak3");
      next._extra?.forEach(unlock);
      delete next._extra;

      const before = levelFromXp(prev.xp).level;
      const after = levelFromXp(next.xp).level;
      if (after >= 5) unlock("level5");

      if (gained > 0) push({ type: "xp", amount: gained, ms: 1400 });
      if (after > before) push({ type: "levelup", level: after, ms: 3000 });

      stateRef.current = next;
      setState(next);
      return { gained, levelUp: after > before };
    },
    [push]
  );

  const onScanAdded = useCallback(
    () =>
      apply((s) => {
        s.scans += 1;
        s.combo += 1;
        s.bestCombo = Math.max(s.bestCombo, s.combo);
        // bonus por combo
        return XP.scan + Math.min(s.combo - 1, 10) * 5;
      }),
    [apply]
  );

  const onManualAdded = useCallback(() => apply(() => XP.manual), [apply]);

  const onScanFailed = useCallback(
    () =>
      apply((s) => {
        s.combo = 0;
        return 0;
      }),
    [apply]
  );

  const onPhoto = useCallback(
    () =>
      apply((s) => {
        s.photos += 1;
        return XP.photo;
      }),
    [apply]
  );

  const onNamed = useCallback(() => apply(() => XP.name), [apply]);

  const onVerified = useCallback(
    ({ diff, allDone }) =>
      apply((s) => {
        s._extra = [];
        if (diff) s._extra.push("catch");
        if (allDone) s._extra.push("verify_all");
        return diff ? XP.catchError : XP.verify;
      }),
    [apply]
  );

  const onCartSize = useCallback(
    (n) => {
      if (n >= 10 && !stateRef.current.unlocked.includes("cart10")) {
        apply((s) => {
          s._extra = ["cart10"];
          return 0;
        });
      }
    },
    [apply]
  );

  return {
    ...state,
    level: levelFromXp(state.xp),
    events,
    onScanAdded,
    onManualAdded,
    onScanFailed,
    onPhoto,
    onNamed,
    onVerified,
    onCartSize,
  };
}
