// The Diaphane mark: a closed box, a D-shaped window, and a ray of light that
// crosses the box from side to side through the D. The ray splits the box in
// two halves of clear water: the upper one leans blue, the lower one leans
// green, at the same lightness. The D and the ray are always cut-outs, so the
// ground shows through them. On a light ground (Lait) both halves fall back to
// the text colour, because the pale halves would vanish there; the colours are
// the --emblem-top / --emblem-bottom tokens in globals.css. Drawn on a 48-unit
// grid: box radius 3, D window x 13–35 / y 12–36 (bowl radius 12), ray 2.4
// thick on the centre line. Decorative: the word beside it names the product.
const TOP_PATH =
  "M0 22.8V3A3 3 0 0 1 3 0H45A3 3 0 0 1 48 3V22.8H34.94A12 12 0 0 0 23 12H13V22.8Z";
const BOTTOM_PATH =
  "M0 25.2V45A3 3 0 0 0 3 48H45A3 3 0 0 0 48 45V25.2H34.94A12 12 0 0 1 23 36H13V25.2Z";

export function Emblem({ className = "size-[1.375rem]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      data-slot="emblem"
      className={`shrink-0 ${className}`}
    >
      <path d={TOP_PATH} fill="var(--emblem-top)" />
      <path d={BOTTOM_PATH} fill="var(--emblem-bottom)" />
    </svg>
  );
}
