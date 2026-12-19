import { useEffect, useState } from "react";

const SMALL_WIDTH = 96;
const SMALL_HEIGHT = 54;
const HOLD_MS = 700;

const smallCache = new Map();

// Lights made when the site was built: { src, soft, dim } by image address. They need no download.
const readyLights = new Map();

export function addLights(lights) {
  for (const [url, light] of Object.entries(lights)) readyLights.set(url, light);
}

// A tiny copy is all the blur needs. Its average brightness is measured too, so a mostly white
// thumbnail gives a dimmer light and the white text on top stays readable.
export function loadSmall(url) {
  if (smallCache.has(url)) return smallCache.get(url);
  const promise = new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = SMALL_WIDTH;
        canvas.height = SMALL_HEIGHT;
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, SMALL_WIDTH, SMALL_HEIGHT);
        const { data } = context.getImageData(0, 0, SMALL_WIDTH, SMALL_HEIGHT);
        let total = 0;
        for (let i = 0; i < data.length; i += 4) {
          total += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        }
        const brightness = total / (data.length / 4) / 255;
        resolve({ src: canvas.toDataURL("image/jpeg", 0.7), dim: brightness > 0.55 ? 0.55 : 0.95 });
      } catch {
        resolve({ src: url, dim: 0.7 });
      }
    };
    image.onerror = () => resolve({ src: url, dim: 0.7 });
    image.src = url;
  });
  smallCache.set(url, promise);
  return promise;
}

function GlowLayer({ url, fade }) {
  const [light, setLight] = useState(() => readyLights.get(url) ?? null);

  useEffect(() => {
    if (readyLights.has(url)) return undefined;
    let active = true;
    loadSmall(url).then((small) => {
      if (active) setLight(small);
    });
    return () => {
      active = false;
    };
  }, [url]);

  if (!light) return null;

  return (
    <div
      className={`ambient-glow absolute inset-0 ${light.soft ? "has-soft" : ""} ${fade ? "ambient-layer" : ""}`}
      style={{
        "--light": `url("${light.src}")`,
        "--soft-light": light.soft ? `url("${light.soft}")` : undefined,
        "--dim": light.dim,
      }}
    />
  );
}

// A blurred copy of the thumbnail that lights the dark page around it.
export default function AmbientLight({ url, className = "-inset-x-[16%] -inset-y-[14%]" }) {
  const [layers, setLayers] = useState(() => (url ? [url] : []));
  // The first light is simply on; only a change of thumbnail fades.
  const [firstUrl] = useState(url);
  const [changed, setChanged] = useState(false);
  if (url !== firstUrl && !changed) setChanged(true);

  useEffect(() => {
    if (!url) {
      setLayers([]);
      return undefined;
    }
    setLayers((prev) => (prev[prev.length - 1] === url ? prev : [...prev.slice(-1), url]));
    const timer = setTimeout(() => setLayers((prev) => prev.slice(-1)), HOLD_MS);
    return () => clearTimeout(timer);
  }, [url]);

  if (!layers.length) return null;

  return (
    <div
      aria-hidden="true"
      className={`ambient-light pointer-events-none absolute z-0 ${className}`}
    >
      {layers.map((layer) => (
        <GlowLayer key={layer} url={layer} fade={changed} />
      ))}
    </div>
  );
}
