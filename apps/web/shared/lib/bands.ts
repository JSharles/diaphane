/**
 * Diaphane — band motif (the rule of the reference sphere, as used in the d).
 *
 * The motif is a run of columns. Column A and column B alternate.
 *   Above the middle: A = 2u bands / 1u gaps, B = 1u bands / 2u gaps.
 *   Below the middle, the inverse: A = 1u bands / 2u gaps, B = 2u bands / 1u gaps.
 *   A 2u gap separates the two halves, so every column reads as a sphere cut in strips.
 * Returns one SVG path (fill it with a single colour). Units are px.
 *
 * Validated uses:
 *   separator in a client document : height 18, unit 3, column 90, fill Cobalt (Lait ground)
 *   empty state on Anthracite       : unit 8,  column 72,  fill Surface #2A2A2D
 *   loading bar on Anthracite       : height 48, unit 4, column 60, Surface; progress = same path in Cobalt, clipped
 *   decorative ground on Anthracite : unit 10, column 100, fill Surface #2A2A2D
 *   decorative ground on Cobalt     : unit 10, column 100, fill #2A52F5
 *   decorative ground on Lait       : unit 10, column 100, fill Brume #D7E1FB (decor only)
 */
export function bandsPath(width: number, height: number, unit: number, column: number, startWithB = false): string {
  const n = Math.floor(height / unit);
  const half = Math.floor((n - 2) / 2);
  const rects: Array<[number, number, number, number]> = [];
  for (let col = 0; col * column < width; col++) {
    const a = (col % 2 === 0) !== startWithB;
    const x = col * column;
    const w = Math.min(column, width - x);
    for (let i = half; ; i -= 3) {
      const top = a ? i - 2 : i - 1;
      if (top < 0) break;
      rects.push([x, top * unit, w, (i - top) * unit]);
    }
    for (let j = half + 2; ; j += 3) {
      const bottom = a ? j + 1 : j + 2;
      if (bottom > n) break;
      rects.push([x, j * unit, w, (bottom - j) * unit]);
    }
  }
  return rects.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join("");
}
