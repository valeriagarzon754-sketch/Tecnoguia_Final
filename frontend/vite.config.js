import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // permite abrir la web desde el celular en la misma red WiFi
    port: 5173,
    watch: {
      usePolling: true,
      interval: 1000,
    },
  },
});
