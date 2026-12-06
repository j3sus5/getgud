import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Production builds are served from GitHub Pages at https://j3sus5.github.io/getgud/,
// so assets need the /getgud/ prefix. The dev server stays at the root (http://localhost:5173/).
export default defineConfig(({ command, isPreview }) => ({
  base: command === "build" || isPreview ? "/getgud/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  server: { host: true, port: 5173 },
}));
