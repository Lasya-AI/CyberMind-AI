import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Standard Vite + React config. No extra plugins are needed for this project.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
