/**
 * @file 🤖 Hook del tema claro/oscuro. Creado por IA (Claude), 2026-12-13.
 *
 * - Arranca con lo que eligió el usuario (localStorage `scanner_theme`) o, si nunca eligió,
 *   con el modo del celu (`prefers-color-scheme`). El script de `index.html` lo aplica antes de pintar.
 * - Si el usuario no eligió, sigue los cambios del celu (ej: modo oscuro automático de noche).
 * - Los colores de cada tema están en `src/index.css` (`:root` y `:root[data-theme="dark"]`).
 */
import { useEffect, useState } from "react";

const KEY = "scanner_theme";
const media = () => window.matchMedia?.("(prefers-color-scheme: dark)");
const systemTheme = () => (media()?.matches ? "dark" : "light");
const saved = () => {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark" ? t : null;
  } catch {
    return null;
  }
};

/** 🤖 Pone el tema en <html> y en la barra del navegador. */
const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#0e1411" : "#f5f7f2";
};

/**
 * @returns {{ theme: "light" | "dark", toggleTheme: () => void }}
 */
export function useTheme() {
  const [theme, setTheme] = useState(() => saved() || systemTheme());

  useEffect(() => apply(theme), [theme]);

  // si el usuario nunca eligió, seguimos al celu
  useEffect(() => {
    const m = media();
    if (!m) return;
    const onChange = () => {
      if (!saved()) setTheme(systemTheme());
    };
    m.addEventListener?.("change", onChange);
    return () => m.removeEventListener?.("change", onChange);
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* sin localStorage: igual cambia en esta sesión */
    }
    setTheme(next);
  };

  return { theme, toggleTheme };
}
