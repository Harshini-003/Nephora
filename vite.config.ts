import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({ mode }) => ({
  base: mode === "demo" ? "/Nephora/" : "/",
  plugins: [tailwind()],
  server: { proxy: { "/api": "http://localhost:8090" } },
}));
