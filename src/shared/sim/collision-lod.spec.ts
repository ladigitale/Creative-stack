import { describe, expect, it } from "vitest";
import { type V3, DEFAULT_LOD_POLICY, SpatialGrid, boxCompound, farShape, wantedLevel } from "./collision-lod";
import type { ShapeDesc } from "./rigid-core";

/** Maillage de pavés (fermés), pour les tests. */
function boxes(list: [V3, V3][]) {
  const pos: number[] = [], idx: number[] = [];
  for (const [lo, hi] of list) {
    const b = pos.length / 3;
    for (let k = 0; k < 8; k++) pos.push(k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2]);
    const f = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
    for (const [a, c, d, e] of f) idx.push(b + a, b + c, b + d, b + a, b + d, b + e);
  }
  return { pos, idx };
}
const inside = (s: ShapeDesc[], p: V3) => s.some((b) => Math.abs(p[0] - b.c[0]) <= b.h[0] && Math.abs(p[1] - b.c[1]) <= b.h[1] && Math.abs(p[2] - b.c[2]) <= b.h[2]);

describe("collisions à niveaux de détail", () => {
  it("loin : sphère pour un objet rond, pavé sinon, bas de l'objet gardé", () => {
    const ball = farShape([-0.5, 0, -0.5], [0.5, 1, 0.5]);
    expect(ball.kind).toBe("ball");
    expect(ball.c[1] - ball.h[1]).toBeCloseTo(0, 5);
    expect(farShape([-2, 0, -1], [2, 3, 1]).kind).toBe("box");
    expect(farShape([-2, 0, -1], [2, 3, 1], "round").kind).toBe("ball");
    expect(farShape([-0.5, 0, -0.5], [0.5, 1, 0.5], "box").kind).toBe("box");
  });
  it("moyen : une table garde le vide sous son plateau, une arche son passage", () => {
    const leg = (x: number, z: number): [V3, V3] => [[x - 0.04, 0, z - 0.04], [x + 0.04, 0.72, z + 0.04]];
    const table = boxes([[[-0.8, 0.72, -0.45], [0.8, 0.78, 0.45]], leg(-0.75, -0.4), leg(0.75, -0.4), leg(-0.75, 0.4), leg(0.75, 0.4)]);
    const t = boxCompound(table.pos, table.idx);
    expect(t.length).toBeGreaterThan(1);
    expect(t.length).toBeLessThanOrEqual(8);
    expect(inside(t, [0, 0.3, 0])).toBe(false);
    expect(inside(t, [0, 0.75, 0])).toBe(true);
    expect(inside(t, [-0.75, 0.3, -0.4])).toBe(true);
    const arch = boxes([[[-1.5, 0, -0.3], [-1, 3, 0.3]], [[1, 0, -0.3], [1.5, 3, 0.3]], [[-1.5, 2.4, -0.3], [1.5, 3, 0.3]]]);
    const a = boxCompound(arch.pos, arch.idx);
    expect(inside(a, [0, 1, 0])).toBe(false);
    expect(inside(a, [-1.25, 1, 0])).toBe(true);
    expect(inside(a, [0, 2.7, 0])).toBe(true);
  });
  it("moyen : une planche mince garde son épaisseur, un bloc plein reste un pavé", () => {
    const plank = boxes([[[-2, 0, -0.01], [2, 0.3, 0.01]]]);
    const p = boxCompound(plank.pos, plank.idx);
    expect(p.length).toBe(1);
    expect(p[0].h[2]).toBeCloseTo(0.01, 3);
    const cube = boxes([[[0, 0, 0], [1, 1, 1]]]);
    const c = boxCompound(cube.pos, cube.idx);
    expect(c.length).toBe(1);
    expect(c[0].h).toEqual([0.5, 0.5, 0.5]);
  });
  it("niveau voulu avec hystérésis : monte aussitôt, redescend au-delà d'une marge", () => {
    const P = DEFAULT_LOD_POLICY;
    expect(wantedLevel(20, 0)).toBe(0);
    expect(wantedLevel(3, 0)).toBe(1);
    expect(wantedLevel(0.2, 0)).toBe(2);
    expect(wantedLevel(P.contact + 0.1, 2)).toBe(2);
    expect(wantedLevel(P.contact * P.hysteresis + 0.5, 2)).toBe(1);
    expect(wantedLevel(P.mid + 0.5, 1)).toBe(1);
    expect(wantedLevel(P.mid * P.hysteresis + 1, 1)).toBe(0);
  });
  it("grille : seuls les voisins, une fois, distance au bord", () => {
    const g = new SpatialGrid<string>(4);
    g.insert("a", 0, 0, 1);
    g.insert("grand", 10, 0, 6);
    g.insert("loin", 50, 50, 1);
    const got: Record<string, number> = {};
    g.query(2, 0, 3, (id, d) => (got[id] = d));
    expect(Object.keys(got).sort()).toEqual(["a", "grand"]);
    expect(got.a).toBeCloseTo(1, 5);
    expect(got.grand).toBeCloseTo(2, 5);
  });
});
