import { describe, expect, it } from "vitest";
import jsonata from "../jsonata-shim";
import { circlePolygon, clipToPolygon, clipToRect, DECORS, decorFill, decorHasSurfaces, decorInPolygon, decorLength, decorPas, decorSurfaces, decorSurfacesIn, surfaceArea, surfaceHatch } from "./decor";

const inside = (lines: number[][][], x0: number, y0: number, x1: number, y1: number) =>
  lines.every((l) => l.every(([x, y]) => x >= x0 - 1e-6 && x <= x1 + 1e-6 && y >= y0 - 1e-6 && y <= y1 + 1e-6));

describe("décors laser", () => {
  it("chaque décor remplit le cadre sans en sortir, en temps raisonnable", () => {
    expect(DECORS.length).toBeGreaterThanOrEqual(15);
    for (const d of DECORS.filter((d) => !d.aplats)) {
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

  it("tissus : aplats dans le cadre, environ moitié foncée, couleurs inversées complémentaires", () => {
    const tissus = DECORS.filter((d) => d.aplats);
    expect(tissus.map((d) => d.id)).toEqual(["pied-de-poule", "prince-de-galles", "vichy", "ecossais", "tweed", "damier", "jacquard"]);
    for (const d of tissus) {
      expect(decorHasSurfaces(d.id)).toBe(true);
      expect(decorFill(d.id, 140, 64)).toEqual([]);
      const t0 = performance.now();
      const rings = decorSurfaces(d.id, 140, 64, { seed: 1 });
      expect(performance.now() - t0, d.id).toBeLessThan(500);
      expect(rings.length, d.id).toBeGreaterThan(3);
      expect(inside(rings, 0, 0, 140, 64), d.id).toBe(true);
      expect(rings.every((r) => r.length >= 4), d.id).toBe(true); // contours de cases : au moins un rectangle
      const a = surfaceArea(rings), b = surfaceArea(decorSurfaces(d.id, 140, 64, { inverse: true }));
      expect(a + b, d.id).toBeCloseTo(140 * 64, 0);
      expect(a / (140 * 64), d.id).toBeGreaterThan(d.id === "jacquard" ? 0.15 : 0.3);
      expect(a / (140 * 64), d.id).toBeLessThan(0.75);
    }
    expect(decorHasSurfaces("deco")).toBe(false);
    expect(decorSurfaces("deco", 100, 50)).toEqual([]);
    expect(decorSurfaces("non", 100, 50)).toEqual([]);
  });

  it("pied-de-poule : raccord de 8 fils, dents en sergé ; le pas change la taille", () => {
    // un raccord de 8 mm : moitié foncée exactement
    expect(surfaceArea(decorSurfaces("pied-de-poule", 8, 8))).toBeCloseTo(32, 6);
    expect(decorPas("pied-de-poule")).toBe(8);
    const small = decorSurfaces("pied-de-poule", 64, 64, { pas: 8 }), big = decorSurfaces("pied-de-poule", 64, 64, { pas: 16 });
    expect(small.length).toBeGreaterThan(big.length);
    // les dents ne se touchent que par un coin : contours séparés, aucun sommet en double dans un contour
    for (const r of small) expect(new Set(r.map((p) => p.join(","))).size).toBe(r.length);
  });

  it("tissu dans un disque, hors des réserves ; hachures dans les aplats", () => {
    const disc = circlePolygon(40, 40, 35);
    const hole = circlePolygon(40, 12, 5);
    const rings = decorSurfacesIn("damier", disc, { pas: 8 }, [hole]);
    expect(rings.length).toBeGreaterThan(10);
    for (const r of rings) for (const [x, y] of r) {
      expect(Math.hypot(x - 40, y - 40)).toBeLessThan(35 + 0.5);
      expect(Math.hypot(x - 40, y - 12)).toBeGreaterThan(5 - 0.5);
    }
    // à peu près la moitié du disque moins la réserve
    expect(surfaceArea(rings) / (Math.PI * (35 * 35 - 25))).toBeGreaterThan(0.4);
    expect(surfaceArea(rings) / (Math.PI * (35 * 35 - 25))).toBeLessThan(0.6);
    const segs = surfaceHatch(rings, 0.5);
    expect(segs.length).toBeGreaterThan(100);
    const len = decorLength(segs);
    expect(len * 0.5).toBeCloseTo(surfaceArea(rings), -2); // longueur × écart ≈ surface
  });

  it("JSONata : $laserDecorSurfaces, $laserDecorSurfacesIn, $laserHatch", async () => {
    const d = await jsonata("$laserDecors()[id = 'pied-de-poule']").evaluate({});
    expect(d.aplats).toBe(true);
    const n = await jsonata("$count($laserDecorSurfaces('pied-de-poule', 64, 32, {'inverse': true}))").evaluate({});
    expect(n).toBeGreaterThan(5);
    const m = await jsonata("$count($laserDecorSurfacesIn('vichy', [[0,0],[60,0],[60,40],[0,40]], {}, [[[20,10],[40,10],[40,30],[20,30]]]))").evaluate({});
    expect(m).toBeGreaterThan(3);
    const h = await jsonata("$count($laserHatch($laserDecorSurfaces('damier', 40, 40), 0.5))").evaluate({});
    expect(h).toBeGreaterThan(40);
    await expect(jsonata("$laserHatch([], 0)").evaluate({})).rejects.toThrow(/écart/);
  });
});
