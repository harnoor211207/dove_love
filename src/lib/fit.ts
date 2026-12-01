import { useEffect, useLayoutEffect, type RefObject } from "react";

/*
 * Measured text fitting.
 *
 * Every text region on a keepsake is a fixed-size box:
 *   <div class="fit" data-fit="MIN,MAX"><div class="fit-i">text</div></div>
 * We binary-search the largest font size (px) at which the inner block fits
 * the box both vertically and horizontally. Sizes are written inline, so the
 * PNG export (which clones computed styles) is pixel-identical to the preview.
 */

const fitsAt = (box: HTMLElement, inner: HTMLElement, size: number) => {
  box.style.fontSize = `${size}px`;
  return inner.offsetHeight <= box.clientHeight + 0.5 && inner.scrollWidth <= inner.clientWidth + 0.5;
};

export function fitBox(box: HTMLElement) {
  const inner = box.firstElementChild as HTMLElement | null;
  const spec = box.dataset["fit"];
  if (!inner || !spec) return;
  const [min = 12, max = 48] = spec.split(",").map(Number);
  box.classList.remove("fit-break");
  if (fitsAt(box, inner, max)) return;
  if (!fitsAt(box, inner, min)) {
    // Last resort for a single enormous word: allow breaking inside words.
    box.classList.add("fit-break");
    fitsAt(box, inner, min);
    return;
  }
  let lo = min;
  let hi = max;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    if (fitsAt(box, inner, mid)) lo = mid;
    else hi = mid;
  }
  fitsAt(box, inner, Math.floor(lo * 2) / 2);
}

export function fitAll(root: HTMLElement | null) {
  if (!root) return;
  root.querySelectorAll<HTMLElement>("[data-fit]").forEach(fitBox);
}

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Re-fit whenever content changes and whenever web fonts finish loading. */
export function useFitText(ref: RefObject<HTMLElement | null>, key: string) {
  useIsoLayoutEffect(() => {
    fitAll(ref.current);
  }, [key]);

  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) return;
    const refit = () => fitAll(ref.current);
    let alive = true;
    document.fonts.ready.then(() => alive && refit());
    document.fonts.addEventListener("loadingdone", refit);
    return () => {
      alive = false;
      document.fonts.removeEventListener("loadingdone", refit);
    };
  }, [ref]);
}
