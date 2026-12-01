import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Tailwind v4 entra como plugin de Vite: no hay tailwind.config.js ni postcss.config.js.
// La configuración del diseño vive en src/index.css (@import + @theme).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Rutas relativas para que el build también funcione desde una subcarpeta
  base: "./",
});
