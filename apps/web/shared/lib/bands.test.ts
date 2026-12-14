import { describe, expect, it } from "vitest";
import { bandsPath } from "./bands";

const rects = (path: string) =>
  path
    .split("M")
    .filter(Boolean)
    .map((part) => part.match(/-?\d+(\.\d+)?/g)!.map(Number))
    .map(([x, y, w, h]) => ({ x, y, w, h }));

describe("bandsPath", () => {
  it("draws column A with 2u bands above the middle and 1u bands below", () => {
    const column = rects(bandsPath(10, 18, 1, 10)).filter((r) => r.x === 0);
    const above = column.filter((r) => r.y < 8).map((r) => r.h);
    const below = column.filter((r) => r.y > 8).map((r) => r.h);
    expect(new Set(above)).toEqual(new Set([2]));
    expect(new Set(below)).toEqual(new Set([1]));
  });

  it("alternates columns A and B, and B starts first when asked", () => {
    const [a, b] = [0, 10].map((x) => rects(bandsPath(20, 18, 1, 10)).filter((r) => r.x === x));
    expect(a.find((r) => r.y < 8)?.h).toBe(2);
    expect(b.find((r) => r.y < 8)?.h).toBe(1);
    const first = rects(bandsPath(10, 18, 1, 10, true)).find((r) => r.y < 8);
    expect(first?.h).toBe(1);
  });

  it("clips the last column to the width", () => {
    const last = rects(bandsPath(25, 18, 1, 10)).filter((r) => r.x === 20);
    expect(last.every((r) => r.w === 5)).toBe(true);
  });
});
