import { describe, expect, it } from "vitest";
import jsonata from "../jsonata-shim";
import { clipToPolygon, clipToRect, DECORS, decorFill, decorInPolygon, decorLength } from "./decor";

const inside = (lines: number[][][], x0: number, y0: number, x1: number, y1: number) =>
  lines.every((l) => l.every(([x, y]) => x >= x0 - 1e-6 && x <= x1 + 1e-6 && y >= y0 - 1e-6 && y <= y1 + 1e-6));

describe("décors laser", () => {
  it("chaque décor remplit le cadre sans en sortir, en temps raisonnable", () => {
    expect(DECORS.length).toBeGreaterThanOrEqual(15);
    for (const d of DECORS) {
      const t0 = performance.now();
      const lines = decorFill(d.id, 140, 64, { seed: 3 });
      expect(performance.now() - t0, d.id).toBeLessThan(500);
      expect(lines.length, d.id).toBeGreaterThan(5);
      expect(inside(lines, 0, 0, 140, 64), d.id).toBe(true);
      expect(lines.every((l) => l.length >= 2 && l.every((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]))), d.id).toBe(true);
      // assez dense pour se voir, pas au point de graver une heure
      const len = decorLength(lines);
      expect(len, d.id).toBeGreaterThan(400);
      expect(len, d.id).toBeLessThan(9000);
    }
  });

  it("déterministe ; la graine change Mondrian ; aucun / non : rien ; inconnu : Art déco", () => {
    expect(decorFill("mondrian", 120, 60, { seed: 4 })).toEqual(decorFill("mondrian", 120, 60, { seed: 4 }));
    expect(decorFill("mondrian", 120, 60, { seed: 4 })).not.toEqual(decorFill("mondrian", 120, 60, { seed: 5 }));
    expect(decorFill("aucun", 120, 60)).toEqual([]);
    expect(decorFill("non", 120, 60)).toEqual([]);
    expect(decorFill("???", 120, 60)).toEqual(decorFill("deco", 120, 60));
  });

  it("le pas règle la taille du module", () => {
    expect(decorFill("pois", 100, 100, { pas: 14 }).length).toBeLessThan(decorFill("pois", 100, 100, { pas: 7 }).length / 2);
  });

  it("découpe à un rectangle et à un polygone", () => {
    expect(clipToRect([[[-10, 5], [20, 5]]], 0, 0, 10, 10)).toEqual([[[0, 5], [10, 5]]]);
    const tri: [number, number][] = [[0, 0], [10, 0], [0, 10]];
    const out = clipToPolygon([[[-5, 2], [15, 2]]], tri);
    expect(out.length).toBe(1);
    expect(out[0][0][0]).toBeCloseTo(0, 6);
    expect(out[0][1][0]).toBeCloseTo(8, 6);
    const disc = Array.from({ length: 48 }, (_, k) => [30 + 25 * Math.cos((k / 48) * Math.PI * 2), 30 + 25 * Math.sin((k / 48) * Math.PI * 2)] as [number, number]);
    const lines = decorInPolygon("hexagones", disc);
    expect(lines.length).toBeGreaterThan(10);
    expect(lines.every((l) => l.every(([x, y]) => Math.hypot(x - 30, y - 30) <= 25.01))).toBe(true);
  });

  it("JSONata : $laserDecors, $laserDecor, $laserDecorIn", async () => {
    const ids = await jsonata("$laserDecors().id").evaluate({});
    expect(ids).toContain("tricot");
    const n = await jsonata("$count($laserDecor('chevrons', 80, 40, {'pas': 8}))").evaluate({});
    expect(n).toBeGreaterThan(5);
    const pts = await jsonata("$laserDecorIn('pois', [[0,0],[50,0],[50,50],[0,50]])").evaluate({});
    expect(Array.isArray(pts) && pts.length > 10).toBe(true);
    await expect(jsonata("$laserDecor('deco', -1, 10)").evaluate({})).rejects.toThrow(/largeur/);
  });
});
