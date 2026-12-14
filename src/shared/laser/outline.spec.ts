import { describe, expect, it } from "vitest";
import { circleAround, outlineAround, type Ring } from "./outline";
import { clipOutsidePolygon, circlePolygon } from "./decor";

const area = (r: Ring) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
const inside = (p: [number, number], poly: Ring) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

describe("contour d'épargne autour d'une forme", () => {
  it("carré agrandi de la marge, coins arrondis", () => {
    const sq: Ring = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const o = outlineAround([sq], 2);
    expect(o.length).toBe(1);
    // aire d'un carré de 10 à coins ronds de rayon 2 : 100 + 4·10·2 + π·4
    expect(area(o[0])).toBeGreaterThan(190);
    expect(area(o[0])).toBeLessThan(195);
    expect(inside([-1.5, 5], o[0])).toBe(true);
    expect(inside([-2.5, 5], o[0])).toBe(false);
    expect(inside([-1.2, -1.2], o[0])).toBe(true);
    expect(inside([-1.8, -1.8], o[0])).toBe(false);
  });

  it("trous comblés, formes proches réunies, formes lointaines séparées", () => {
    const ring = [circlePolygon(0, 0, 10, 64), circlePolygon(0, 0, 6, 64)] as Ring[];
    const o = outlineAround(ring, 1);
    expect(o.length).toBe(1);
    expect(inside([0, 0], o[0])).toBe(true);
    const two = [circlePolygon(0, 0, 3) as Ring, circlePolygon(7, 0, 3) as Ring];
    expect(outlineAround(two, 1).length).toBe(1);
    expect(outlineAround(two, 0.3).length).toBe(2);
  });

  it("les traits s'arrêtent à la marge ; en rond, le disque englobe la forme", () => {
    const star: Ring = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4 : 10;
      return [r * Math.cos(a), r * Math.sin(a)] as [number, number];
    });
    const lines = Array.from({ length: 41 }, (_, k) => [[-20, -20 + k], [20, -20 + k]] as Ring);
    const o = outlineAround([star], 1.5);
    let cut = lines;
    for (const r of o) cut = clipOutsidePolygon(cut, r) as Ring[];
    // aucun point restant à moins de la marge du centre de l'étoile
    for (const l of cut) for (const p of l) expect(Math.hypot(p[0], p[1])).toBeGreaterThan(4 + 1.5 - 0.3);
    const c = circleAround([star], 0, 0, 1.5);
    expect(Math.hypot(c[0][0], c[0][1])).toBeCloseTo(11.5, 3);
    // au plus près : la réserve est plus petite que le disque
    expect(area(o[0])).toBeLessThan(area(c) * 0.75);
  });
});
