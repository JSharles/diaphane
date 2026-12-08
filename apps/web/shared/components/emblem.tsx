// The Diaphane mark: a closed box, a D-shaped window, and a ray of light that
// crosses the box from side to side through the D. One path in currentColor,
// so the mark takes the colour of the text beside it (Encre on Lait, Lait on
// Encre) and needs no mask or id. Drawn on a 48-unit grid: box radius 3,
// D window x 13–35 / y 12–36 (bowl radius 12), ray 2.4 thick on the centre
// line. Decorative: the word beside it names the product.
const MARK_PATH =
  "M0 22.8V3A3 3 0 0 1 3 0H45A3 3 0 0 1 48 3V22.8H34.94A12 12 0 0 0 23 12H13V22.8Z" +
  "M0 25.2V45A3 3 0 0 0 3 48H45A3 3 0 0 0 48 45V25.2H34.94A12 12 0 0 1 23 36H13V25.2Z";

export function Emblem({ className = "size-[22px]" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
      data-slot="emblem"
      className={`shrink-0 ${className}`}
    >
      <path d={MARK_PATH} fill="currentColor" />
    </svg>
  );
}
