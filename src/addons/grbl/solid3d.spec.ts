import { describe, expect, it } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { eulerOf, rotate, svgToMonde, type Axis } from "./solid3d";
import { getPattern, patternParams } from "./patterns";
import { readMonde } from "../../shared/monde/format";
import { DECORS } from "../../shared/laser/decor";
import "./laser3d";
import type { SonicLaser3d } from "./laser3d";

type V3 = [number, number, number];
type Solid = { name?: string; extrude: { pts: [number, number][]; depth: number }; at: V3; rot: V3 };

const AX: Record<Axis, V3> = { "+x": [1, 0, 0], "-x": [-1, 0, 0], "+y": [0, 1, 0], "-y": [0, -1, 0], "+z": [0, 0, 1], "-z": [0, 0, -1] };
const close = (a: V3, b: V3) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);

function solidsOf(monde: Record<string, unknown>): Solid[] {
  const models = monde.models as Record<string, { parts: Solid[] }>;
  return Object.entries(models).filter(([k]) => /^p\d+$/.test(k)).flatMap(([, m]) => m.parts);
}

function inRing(p: [number, number], ring: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Nombre de pièces qui contiennent le point (monde, mm). */
function hits(solids: Solid[], p: V3): number {
  let n = 0;
  for (const s of solids) {
    const ex = rotate(s.rot, [1, 0, 0]), ey = rotate(s.rot, [0, 1, 0]), ez = rotate(s.rot, [0, 0, 1]);
    const d: V3 = [p[0] - s.at[0], p[1] - s.at[1], p[2] - s.at[2]];
    const dot = (a: V3) => a[0] * d[0] + a[1] * d[1] + a[2] * d[2];
    const z = dot(ez);
    if (Math.abs(z) < s.extrude.depth / 2 && inRing([dot(ex), dot(ey)], s.extrude.pts)) n++;
  }
  return n;
}

function boxMonde(id: string, params: Record<string, unknown>) {
  const def = getPattern(id)!;
  const out = def.build(patternParams(def, { trait: 0, serrage: 0, ...params }));
  const res = svgToMonde(out.svg, { t: Number(params.epaisseur ?? 3), mode: "monte", assembly: out.assembly });
  return { out, res: res! };
}

describe("aperçu 3D d'un plan laser", () => {
  it("angles d'Euler : la base (droite, haut, normale) de chaque orientation", () => {
    const axes = Object.keys(AX) as Axis[];
    for (const r of axes) for (const u of axes) {
      if (AX[r].some((v, i) => v !== 0 && AX[u][i] !== 0)) continue;
      const e = eulerOf(r, u);
      expect(close(rotate(e, [1, 0, 0]).map((v) => Math.round(v * 1e9) / 1e9) as V3, AX[r]), `${r} ${u}`).toBe(true);
      expect(close(rotate(e, [0, 1, 0]).map((v) => Math.round(v * 1e9) / 1e9) as V3, AX[u]), `${r} ${u}`).toBe(true);
    }
    expect(eulerOf("+x", "-z")).toEqual([-90, 0, 0]);
  });

  it("boîte à encoches montée : extérieur juste, coins pleins, aucune pièce ne se chevauche", () => {
    const W = 60, D = 40, H = 30, t = 3;
    const { out, res } = boxMonde("boite", { largeur: W, profondeur: D, hauteur: H, epaisseur: t, creneau: 8, couvercle: 1 });
    expect(out.assembly!.filter((a) => a.place).length).toBe(6);
    expect(res.assembled).toBe(true);
    expect(res.pieces).toBe(6);
    const solids = solidsOf(res.monde);
    // Arêtes verticales : chaque point du coin appartient à une pièce et une seule.
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      for (let y = 0.25; y < H; y += 0.5) expect(hits(solids, [sx * (W / 2 + t / 2), y, sz * (D / 2 + t / 2)]), `coin ${sx},${sz} y=${y}`).toBe(1);
    }
    // Arêtes du fond et du dessus, le long de x et de z.
    for (let x = -W / 2 - t + 0.25; x < W / 2 + t; x += 0.5) {
      for (const y of [t / 2, H - t / 2]) for (const z of [D / 2 + t / 2, -D / 2 - t / 2]) expect(hits(solids, [x, y, z]), `x=${x} y=${y}`).toBe(1);
    }
    for (let z = -D / 2 - t + 0.25; z < D / 2 + t; z += 0.5) {
      for (const y of [t / 2, H - t / 2]) for (const x of [W / 2 + t / 2, -W / 2 - t / 2]) expect(hits(solids, [x, y, z]), `z=${z} y=${y}`).toBe(1);
    }
    // Rien à l'intérieur, rien au-delà de l'extérieur.
    expect(hits(solids, [0, H / 2, 0])).toBe(0);
    expect(hits(solids, [W / 2 + t + 0.1, H / 2, 0])).toBe(0);
    expect(hits(solids, [0, H + 0.1, 0])).toBe(0);
  });

  it("toutes les boîtes se montent sans chevauchement", () => {
    for (const id of ["boite", "boite-couvercle", "boite-coulissante", "boite-tiroir", "boite-charniere"]) {
      const { res } = boxMonde(id, { epaisseur: 3 });
      const solids = solidsOf(res.monde);
      // Grille de points dans l'emprise : jamais deux pièces au même endroit.
      const pts = solids.flatMap((s) => s.extrude.pts.map(([x, y]) => {
        const p = rotate(s.rot, [x, y, 0]);
        return [p[0] + s.at[0], p[1] + s.at[1], p[2] + s.at[2]] as V3;
      }));
      const lo = [0, 1, 2].map((k) => Math.min(...pts.map((p) => p[k]))), hi = [0, 1, 2].map((k) => Math.max(...pts.map((p) => p[k])));
      let worst = 0;
      for (let x = lo[0] + 0.37; x < hi[0]; x += 1.7) for (let y = lo[1] + 0.29; y < hi[1]; y += 1.3) for (let z = lo[2] + 0.41; z < hi[2]; z += 1.7) worst = Math.max(worst, hits(solids, [x, y, z]));
      expect(worst, id).toBeLessThanOrEqual(1);
      expect(res.pieces, id).toBeGreaterThanOrEqual(5);
    }
  });

  it("à plat : pièces, trous et gravures ; sans découpe, une planche", () => {
    const def = getPattern("pendentif")!;
    const out = def.build(patternParams(def, { decor: 11 }));
    const res = svgToMonde(out.svg, { t: 3 })!;
    expect(res.pieces).toBe(1);
    expect(res.assembled).toBe(false);
    const models = res.monde.models as Record<string, { parts: Record<string, unknown>[] }>;
    const details = Object.entries(models).filter(([k]) => /^d\d+$/.test(k)).flatMap(([, m]) => m.parts);
    expect(details.filter((d) => d.extrude && d.color === "#2b1d14").length).toBe(1); // bélière
    const tubes = details.filter((d) => d.tube) as { tube: { lines: unknown[] } }[];
    expect(tubes.reduce((n, d) => n + d.tube.lines.length, 0)).toBeGreaterThan(20); // décor gravé
    expect(tubes.length).toBeLessThanOrEqual(3); // en faisceaux, pas un maillage par trait
    const solo = svgToMonde('<svg xmlns="http://www.w3.org/2000/svg" width="40mm" height="20mm" viewBox="0 0 40 20"><path d="M2 2 L38 18" stroke="#000" fill="none"/></svg>')!;
    expect(solo.pieces).toBe(1);
    expect(solo.notes[0]).toContain("planche");
    expect(svgToMonde('<svg xmlns="http://www.w3.org/2000/svg" width="10mm" height="10mm" viewBox="0 0 10 10"></svg>')).toBeNull();
  });

  it("décor sur une boîte : parois et couvercle gravés, dans les limites du monde", () => {
    const { out, res } = boxMonde("boite", { decor: 6, epaisseur: 3 });
    expect(out.svg).toContain('stroke="#16130f"');
    for (const s of solidsOf(res.monde)) expect(s.extrude.pts.length).toBeLessThanOrEqual(1024);
    const models = res.monde.models as Record<string, { parts: unknown[] }>;
    for (const m of Object.values(models)) expect(m.parts.length).toBeLessThanOrEqual(150);
    expect(JSON.stringify(res.monde).length).toBeLessThan(3_000_000);
    // sillons en faisceaux : quelques maillages par paroi, et le monde les lit sans rien couper
    const tubes = Object.values(models).flatMap((m) => m.parts as { tube?: { lines: number[][][] } }[]).filter((p) => p.tube);
    expect(tubes.length).toBeGreaterThan(0);
    expect(tubes.length).toBeLessThanOrEqual(30);
    const read = readMonde(res.monde);
    expect(read.issues.filter((i) => i.message.includes("tube"))).toEqual([]);
  });
});

describe("sonic-laser-3d", () => {
  it("lit l'état d'un modèle et publie le monde monté, ou à plat", async () => {
    const def = getPattern("boite-couvercle")!;
    const out = def.build(patternParams(def, {}));
    set("l3dSrc", { svg: out.svg, assembly: out.assembly, thicknessMm: 3 });
    set("l3dCtl", {});
    document.body.insertAdjacentHTML("beforeend", '<sonic-laser-3d id="l3d" svg-from="l3dSrc" control="l3dCtl"></sonic-laser-3d>');
    const el = document.querySelector("sonic-laser-3d") as SonicLaser3d;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 200));
    const st = get("l3dState") as { status: string; assembled: boolean; canAssemble: boolean; monde: { unite: string } | null; pieces: number };
    expect(st.status).toBe("ready");
    expect(st.assembled).toBe(true);
    expect(st.canAssemble).toBe(true);
    expect(st.monde!.unite).toBe("mm");
    set("l3dCtl", { mode: "plat" });
    await new Promise((r) => setTimeout(r, 200));
    expect((get("l3dState") as { assembled: boolean }).assembled).toBe(false);
    set("l3dSrc", "pas un svg");
    await new Promise((r) => setTimeout(r, 200));
    expect((get("l3dState") as { monde: unknown }).monde).toBeNull();
  });

  it("tissu en aplats : hachures 3D en faisceaux, rien dans le médaillon", () => {
    const pdp = DECORS.findIndex((d) => d.id === "pied-de-poule") + 1;
    const { res } = boxMonde("boite", { decor: pdp, motif: 1 });
    const models = res.monde.models as Record<string, { parts: { tube?: { lines: number[][][] }; extrude?: unknown; color?: string }[] }>;
    const parts = Object.values(models).flatMap((m) => m.parts);
    const hatch = parts.filter((p) => p.tube && p.color === "#4a2f1d");
    expect(hatch.length).toBeGreaterThan(0);
    expect(hatch.length).toBeLessThanOrEqual(40);
    expect(hatch.reduce((n, p) => n + p.tube!.lines.length, 0)).toBeGreaterThan(500);
    expect(readMonde(res.monde).issues.filter((i) => i.message.includes("tube"))).toEqual([]);
  });
});
