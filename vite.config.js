import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// HTTPS en desarrollo: el navegador del celular solo habilita la cámara
// en https (o en localhost). El certificado es autofirmado: la primera vez
// el celular muestra una advertencia, tocá "Avanzado" > "Continuar".
// Si todavía no corriste `npm install`, arranca igual pero sin https.
let basicSsl = null;
try {
  basicSsl = (await import("@vitejs/plugin-basic-ssl")).default;
} catch {
  console.warn(
    "\n⚠  Falta @vitejs/plugin-basic-ssl: corré `npm install`. Arrancando sin https (la cámara solo andará en localhost).\n"
  );
}

export default defineConfig({
  plugins: [react(), basicSsl && basicSsl()].filter(Boolean),
  server: {
    host: true,
    proxy: {
      // En desarrollo, /api va al servidor Express local (carpeta server/)
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
