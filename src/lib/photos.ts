import type { Photo } from "./memory";

const MAX_EDGE = 1200;
const MAX_INPUT_BYTES = 20 * 1024 * 1024;

/**
 * Reads an image file, fixes its size (longest edge 1200px) and re-encodes it as JPEG.
 * The result is a data URL, so it is same-origin and always makes it into the PNG export.
 */
export async function readPhoto(file: File): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file (JPG, PNG, WebP or HEIC).");
  if (file.size > MAX_INPUT_BYTES) throw new Error("That photo is over 20 MB — please pick a smaller one.");

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error("We couldn’t read that image. Try a JPG or PNG.");
    });
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Your browser couldn’t process the photo.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    let quality = 0.86;
    let src = canvas.toDataURL("image/jpeg", quality);
    while (src.length > 600_000 && quality > 0.5) {
      quality -= 0.08;
      src = canvas.toDataURL("image/jpeg", quality);
    }
    // Faces usually sit in the upper third of a portrait photo.
    return { src, x: 50, y: h > w ? 32 : 40 };
  } finally {
    URL.revokeObjectURL(url);
  }
}
