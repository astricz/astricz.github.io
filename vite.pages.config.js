// Builds the static GitHub Pages version: the public page and /admin/, with content from pages/content.json.
// The Base44 app uses vite.config.js and is not affected by this file.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import siteImages from "./pages/images.plugin.js";

const SITE = "https://astricz.github.io";
const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

// Link previews use the first published thumbnail. version.json lets the admin page see when a publish is live.
function siteDetails() {
  return {
    name: "site-details",
    transformIndexHtml(html) {
      const { thumbnails } = JSON.parse(readFileSync(path("./pages/content.json"), "utf8"));
      const first = thumbnails.find((thumb) => thumb.published !== false && thumb.image_url);
      return html.replace("%OG_IMAGE%", SITE + (first?.image_url ?? "/logo-white.png"));
    },
    generateBundle() {
      let commit = process.env.GITHUB_SHA;
      if (!commit) {
        try {
          commit = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
        } catch {
          commit = "unknown";
        }
      }
      this.emitFile({ type: "asset", fileName: "version.json", source: JSON.stringify({ commit }) });
    },
  };
}

export default defineConfig({
  root: path("./pages"),
  base: "/",
  plugins: [
    react(),
    siteDetails(),
    siteImages({ contentFile: path("./pages/content.json"), publicDir: path("./pages/public") }),
  ],
  resolve: {
    alias: [
      // The admin screens are the Base44 app's own. These three swap Base44 for GitHub underneath them.
      { find: "@/api/base44Client", replacement: path("./pages/admin/draft.js") },
      { find: "@/lib/AuthContext", replacement: path("./pages/stubs/AuthContext.js") },
      { find: "@tanstack/react-router", replacement: path("./pages/stubs/router.jsx") },
      { find: /^@\//, replacement: path("./src/") },
    ],
  },
  build: {
    outDir: path("./dist-pages"),
    emptyOutDir: true,
    rolldownOptions: { input: [path("./pages/index.html"), path("./pages/admin/index.html")] },
  },
});
