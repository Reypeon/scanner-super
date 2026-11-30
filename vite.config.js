import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";

// HTTPS en desarrollo: el navegador del celular solo habilita la cámara
// en https (o en localhost). El certificado es autofirmado: la primera vez
// el celular muestra una advertencia, tocá "Avanzado" > "Continuar".
export default defineConfig({
  plugins: [react(), basicSsl()],
  server: {
    host: true,
    proxy: {
      // En desarrollo, /api va al servidor Express local
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
});
