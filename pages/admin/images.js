const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_WIDTH = 1920;
const MAX_BYTES = 1_500_000;

const toBase64 = async (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const hasTransparency = (context, width, height) => {
  const { data } = context.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) if (data[i] < 250) return true;
  return false;
};

// Big files are shrunk so the site stays fast. Small ones are kept exactly as they are.
export async function prepareImage(file) {
  if (!TYPES[file.type]) throw new Error("Use a PNG, JPG or WebP image.");
  const bitmap = await createImageBitmap(file);
  let blob = file;
  if (bitmap.width > MAX_WIDTH || file.size > MAX_BYTES) {
    const scale = Math.min(1, MAX_WIDTH / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const type = hasTransparency(context, canvas.width, canvas.height) ? "image/png" : "image/jpeg";
    blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.92));
  }
  bitmap.close();

  const name =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "image";
  const unique = crypto.randomUUID().slice(0, 6);
  return {
    url: `/thumbnails/${name}-${unique}.${TYPES[blob.type]}`,
    base64: await toBase64(blob),
    preview: URL.createObjectURL(blob),
  };
}
