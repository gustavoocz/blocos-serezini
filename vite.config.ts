import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    host: true,
  },
  build: {
    // Three.js é carregado sob demanda (dynamic import) apenas ao abrir o visualizador 3D
    chunkSizeWarningLimit: 800,
  },
});
