// Service worker mínimo: permite instalar la app en el celu.
// No guarda nada en caché (los precios siempre se piden al servidor).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
