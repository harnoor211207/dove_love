import { toPng } from "html-to-image";
import { fitAll } from "./fit";
import { CARD_FONTS, FONT_CSS_URL } from "./fonts";
import { CARD_HEIGHT, CARD_WIDTH } from "./memory";

let fontCssPromise: Promise<string> | null = null;

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

/**
 * Google Fonts is a cross-origin stylesheet that html-to-image cannot read, so we
 * fetch it ourselves, keep only the Latin subsets, and inline each font file as a
 * data URL. The PNG therefore uses exactly the same typography as the preview.
 */
async function buildFontCss(): Promise<string> {
  const css = await (await fetch(FONT_CSS_URL)).text();
  const blocks = css
    .split(/(?=\/\*)/)
    .filter((block) => /^\/\*\s*latin(-ext)?\s*\*\//.test(block.trim()))
    .join("\n");
  const urls = Array.from(new Set(Array.from(blocks.matchAll(/url\((https:[^)]+)\)/g), (m) => m[1] ?? "").filter(Boolean)));
  const entries = await Promise.all(
    urls.map(async (url) => [url, await blobToDataUrl(await (await fetch(url)).blob())] as const),
  );
  return entries.reduce((acc, [url, data]) => acc.split(url).join(data), blocks);
}

const getFontCss = () => {
  fontCssPromise ??= buildFontCss().catch((error) => {
    fontCssPromise = null; // allow a retry next time
    throw error;
  });
  return fontCssPromise;
};

/** Start loading fonts early so the first download is fast. */
export const warmFontCache = () => {
  getFontCss().catch(() => undefined);
};

async function waitForAssets(node: HTMLElement) {
  if (document.fonts) {
    await Promise.all(CARD_FONTS.map((f) => document.fonts.load(f).catch(() => undefined)));
    await document.fonts.ready;
  }
  const images = Array.from(node.querySelectorAll("img"));
  await Promise.all(images.map((img) => (img.complete && img.naturalWidth ? Promise.resolve() : img.decode().catch(() => undefined))));
  // Fonts may have arrived after the last fit pass — re-measure now.
  fitAll(node);
  await new Promise((r) => requestAnimationFrame(() => r(null)));
}

/**
 * Renders the full-size (1080 × 1350) card element to a PNG data URL.
 * pixelRatio 2 → 2160 × 2700, sharp enough to print at ~7 × 9 in.
 */
export async function renderCardPng(node: HTMLElement, pixelRatio = 2): Promise<string> {
  await waitForAssets(node);

  let fontEmbedCSS: string | undefined;
  try {
    fontEmbedCSS = await getFontCss();
  } catch {
    fontEmbedCSS = undefined; // offline / blocked: fall back to whatever is loaded on the page
  }

  const options = {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    canvasWidth: CARD_WIDTH,
    canvasHeight: CARD_HEIGHT,
    pixelRatio,
    cacheBust: false,
    fontEmbedCSS: fontEmbedCSS ?? "",
    skipFonts: !fontEmbedCSS,
    style: { transform: "none", transformOrigin: "top left", margin: "0" },
  };
  // The first pass warms html-to-image's internal caches (fonts, decoded images);
  // the second pass is the reliable one.
  await toPng(node, options).catch(() => undefined);
  return toPng(node, options);
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
