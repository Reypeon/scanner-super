/**
 * @file Punto de entrada: monta <App/>, ajusta el alto visible en iPhone y registra el service worker.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./src/index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// iPhone: el teclado tapa la pantalla en vez de achicarla. Guardamos el alto
// visible real en --vvh para que las ventanas suban por encima del teclado.
const vv = window.visualViewport;
if (vv) {
  const update = () => {
    const root = document.documentElement.style;
    root.setProperty("--vvh", `${vv.height}px`);
    root.setProperty("--vvtop", `${vv.offsetTop}px`);
  };
  vv.addEventListener("resize", update);
  vv.addEventListener("scroll", update);
  update();
}

// Marca iOS para estilos específicos
const isIOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (isIOS) document.documentElement.classList.add("ios");

// Registro del service worker: hace que el celu ofrezca "Instalar app"
if ("serviceWorker" in navigator && window.isSecureContext) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
