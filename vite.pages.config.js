// Builds the static GitHub Pages version: the same public page, with its content from pages/content.js.
// The Base44 app uses vite.config.js and is not affected by this file.
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  root: path("./pages"),
  base: "/",
  plugins: [react()],
  resolve: {
    alias: [
      { find: "@/lib/AuthContext", replacement: path("./pages/stubs/AuthContext.js") },
      { find: /^@\//, replacement: path("./src/") },
    ],
  },
  build: { outDir: path("./dist-pages"), emptyOutDir: true },
});
