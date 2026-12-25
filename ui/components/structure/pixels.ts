// Which pixels differ between two pictures of the same size. Pure: no React, no DOM.

/** A channel may move this much (of 255) before a pixel counts: JPEG noise and antialiasing move a little. */
export const TOLERANCE = 16;
/** Pictures larger than this are not compared: it would freeze the page. */
export const MAX_PIXELS = 16_000_000;

export interface PixelDiff {
  changed: number;
  /** Pixels that differ, but within the tolerance. */
  faint: number;
  /** The smallest box around what changed, in pixels; null when nothing did. */
  box: { x: number; y: number; width: number; height: number } | null;
}

/** Compares RGBA `a` and `b` (`width` pixels a row) and paints `out`: the picture faint and grey, what changed in a strong pink. */
export function diffPixels(a: Uint8ClampedArray, b: Uint8ClampedArray, width: number, out: Uint8ClampedArray): PixelDiff {
  let changed = 0;
  let faint = 0;
  let left = Infinity;
  let top = Infinity;
  let right = -1;
  let bottom = -1;
  for (let i = 0; i < a.length; i += 4) {
    const most = Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!), Math.abs(a[i + 3]! - b[i + 3]!));
    if (most > TOLERANCE) {
      changed++;
      const pixel = i / 4;
      const x = pixel % width;
      const y = (pixel - x) / width;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
      out[i] = 255;
      out[i + 1] = 0;
      out[i + 2] = 110;
      out[i + 3] = 255;
      continue;
    }
    if (most > 0) faint++;
    out[i] = out[i + 1] = out[i + 2] = 0.3 * b[i]! + 0.59 * b[i + 1]! + 0.11 * b[i + 2]!;
    out[i + 3] = b[i + 3]! * 0.3;
  }
  return { changed, faint, box: changed ? { x: left, y: top, width: right - left + 1, height: bottom - top + 1 } : null };
}

/** The result in words: never "nothing changed" when something did. */
export function diffWords({ changed, faint, box }: PixelDiff, total: number): string {
  if (!box) return faint ? "No clear change: a few colours moved very slightly" : "No pixels changed";
  const share = (changed / total) * 100;
  return `${share < 0.01 ? "Under 0.01%" : share > 99.99 && changed < total ? "Over 99.99%" : `${Number(share.toFixed(share < 1 ? 2 : 1))}%`} of the pixels changed, inside x ${box.x} to ${box.x + box.width}, y ${box.y} to ${box.y + box.height}`;
}
