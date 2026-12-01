import { describe, expect, it } from "vitest";
import { layoutExactSide, snapTransform } from "./shader";

describe("affichage pixel pour pixel", () => {
  it("layoutExactSide : taille CSS juste au 1/64 de pixel, au plus près en dessous", () => {
    for (const [n, dpr] of [[1202, 1.5], [1001, 1.25], [881, 1.1], [1402, 1.75], [1602, 2], [801, 1]] as const) {
      const w = layoutExactSide(n, dpr);
      expect(w).toBeLessThanOrEqual(n);
      expect(n - w).toBeLessThan(64);
      const u = (w / dpr) * 64;
      expect(Math.abs(u - Math.round(u))).toBeLessThan(1e-6);
    }
    expect(layoutExactSide(1202, 1.5)).toBe(1200);
    expect(layoutExactSide(801, 1)).toBe(801);
  });

  it("snapTransform : pose le coin sur un pixel d'écran", () => {
    expect(snapTransform(10, 8, 1.5)).toBe("");
    const t = snapTransform(10.3, 7.7, 1.25);
    const m = /translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(t)!;
    expect(Number.isInteger(Math.round((10.3 + Number(m[1])) * 1.25 * 1e3) / 1e3)).toBe(true);
    expect(Number.isInteger(Math.round((7.7 + Number(m[2])) * 1.25 * 1e3) / 1e3)).toBe(true);
  });
});
