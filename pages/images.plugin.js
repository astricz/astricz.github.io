// Prepares the thumbnails when the site is built, so phones download small files:
// resized WebP copies, plus a tiny inlined picture for the ambient light.
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const ID = "virtual:site-content";
const WIDTHS = [480, 1080, 1920];

const dataUri = (buffer) => `data:image/webp;base64,${buffer.toString("base64")}`;

// The same light the page makes with a CSS blur, already blurred. Phones show this one.
async function softLight(source, dim) {
  const s = 1.6;
  const [r, g, b] = [0.213, 0.715, 0.072];
  const tint = [
    [r + (1 - r) * s, g - g * s, b - b * s],
    [r - r * s, g + (1 - g) * s, b - b * s],
    [r - r * s, g - g * s, b + (1 - b) * s],
  ].map((row) => row.map((value) => value * dim));
  const inner = await sharp(source)
    .resize(46, 26, { fit: "fill" })
    .removeAlpha()
    .recomb(tint)
    .ensureAlpha()
    .png()
    .toBuffer();
  const padded = await sharp(inner)
    .extend({ top: 16, bottom: 16, left: 16, right: 16, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp(padded).blur(7).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
}

async function prepare(publicDir, url, files) {
  const source = await readFile(join(publicDir, url));
  const hash = createHash("sha256").update(source).digest("hex").slice(0, 8);
  const name = url.replace(/^.*\//, "").replace(/\.[^.]+$/, "");
  const { width } = await sharp(source).metadata();

  const widths = [...new Set(WIDTHS.map((wanted) => Math.min(wanted, width)))];
  const srcset = await Promise.all(
    widths.map(async (w) => {
      const file = `img/${name}-${hash}-${w}.webp`;
      files.set(file, await sharp(source).resize(w).webp({ quality: 84, effort: 6 }).toBuffer());
      return `/${file} ${w}w`;
    })
  );

  const { data } = await sharp(source)
    .resize(96, 54, { fit: "fill" })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });
  let total = 0;
  for (let i = 0; i < data.length; i += 3) {
    total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }
  const dim = total / (data.length / 3) / 255 > 0.55 ? 0.55 : 0.95;
  const small = await sharp(source).resize(96, 54, { fit: "fill" }).webp({ quality: 70 }).toBuffer();
  return {
    srcset: srcset.join(", "),
    light: { src: dataUri(small), soft: dataUri(await softLight(source, dim)), dim },
  };
}

export default function siteImages({ contentFile, publicDir }) {
  const files = new Map();
  let code = null;

  const load = async () => {
    const content = JSON.parse(await readFile(contentFile, "utf8"));
    const lights = {};
    const thumbnails = await Promise.all(
      content.thumbnails
        .filter((thumb) => thumb.published !== false && thumb.image_url)
        .map(async (thumb) => {
          const item = { id: thumb.image_url, ...thumb };
          if (!thumb.image_url.startsWith("/")) return item;
          try {
            const { srcset, light } = await prepare(publicDir, thumb.image_url, files);
            lights[thumb.image_url] = light;
            return { ...item, image_srcset: srcset };
          } catch (error) {
            // One bad file never stops a publish: that thumbnail just keeps its original image.
            console.warn(`Could not resize ${thumb.image_url}: ${error.message}`);
            return item;
          }
        })
    );
    return [
      `export const settings = ${JSON.stringify(content.settings)};`,
      `export const thumbnails = ${JSON.stringify(thumbnails)};`,
      `export const lights = ${JSON.stringify(lights)};`,
    ].join("\n");
  };

  return {
    name: "site-images",
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    load(id) {
      if (id !== `\0${ID}`) return null;
      code ??= load();
      return code;
    },
    generateBundle() {
      for (const [fileName, source] of files) this.emitFile({ type: "asset", fileName, source });
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const file = files.get(request.url.slice(1).split("?")[0]);
        if (!file) return next();
        response.setHeader("Content-Type", "image/webp");
        return response.end(file);
      });
    },
  };
}
