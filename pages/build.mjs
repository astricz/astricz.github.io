// Builds the GitHub Pages site, then draws the public page into its HTML so phones can show it
// before any JavaScript has loaded.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
import { build, createServer } from "vite";

const configFile = fileURLToPath(new URL("../vite.pages.config.js", import.meta.url));
const page = new URL("../dist-pages/index.html", import.meta.url);
const EMPTY = '<div id="root"></div>';

await build({ configFile });

const server = await createServer({
  configFile,
  appType: "custom",
  logLevel: "warn",
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { render } = await server.ssrLoadModule("/server.jsx");
  const html = await readFile(page, "utf8");
  if (!html.includes(EMPTY)) throw new Error("The page has no empty root to draw into.");
  await writeFile(page, html.replace(EMPTY, () => `<div id="root">${render()}</div>`));
} finally {
  await server.close();
}
