/**
 * @file Hook para el botón "Instalar" (Android/Chrome).
 * 🤖 Extraído y documentado por IA (Claude) desde `App.jsx`.
 */
import { useEffect, useState } from "react";

/**
 * Botón "Instalar" (Android/Chrome): agrega la app al inicio, a pantalla completa
 * 🤖 Guarda el evento `beforeinstallprompt` para mostrarlo cuando el usuario toque el botón.
 * @returns {{ canInstall: boolean, install: () => Promise<void> }}
 */
export function useInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    installPrompt.prompt();
    await installPrompt.userChoice.catch(() => {});
    setInstallPrompt(null);
  };

  return { canInstall: Boolean(installPrompt), install };
}
