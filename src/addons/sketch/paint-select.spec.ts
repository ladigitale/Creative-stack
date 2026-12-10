import { describe, expect, it } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import type { SonicSketch } from "./sketch";
import { BRUSH_DEFAULTS } from "../paint/brush";
import { parseColor, toCss, type Rgba } from "./flat-color";
import { Doc, makeBrush, strokeBBox, strokeMargin, type Stroke } from "./model";
import {
  PAINT_TOLERANCE, coverage, coverageOutline, dominantColor, isPaper, paintDistance, paintedAt, recolorStrokes, referenceStroke, relativeColor,
  similarStrokes, strokesTouch, visibleCells,
} from "./paint-select";
import { samplePalette } from "./colormap";
import { oklab } from "./select";

let nextId = 0;
/** Trait peint doux (comme ceux du peintre) : couleur, points [x, y], diamètre. */
const paint = (color: string, pts: number[][], size = 10, extra: Record<string, unknown> = {}): Stroke => {
  const brush = { ...makeBrush({ ...BRUSH_DEFAULTS, hardness: 0.7, opacity: 0.8, pressure: false }, size), color, ...extra } as Stroke["brush"];
  const flat = pts.flatMap(([x, y]) => [x, y, 1]);
  return { id: ++nextId, brush, pts: flat, seed: 1, bbox: strokeBBox(flat, strokeMargin(brush)) };
};
const rgba = (c: string) => parseColor(c)!;
const lch = (c: Rgba) => { const [L, a, b] = oklab(c); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };
const paper = rgba("#f4f1ea");

// Une petite scène peinte : collerette saumon (trois touches, lumière et ombre), ventre pêche à l'écart, joue rose
// à l'écart, un trait de nettoyage couleur papier par-dessus la collerette, une tête sarcelle qui la touche.
const frillMid = paint("#e8907a", [[0, 0], [20, 0]]);
const frillLight = paint("#f6baa3", [[18, 4], [30, 6]]);
const frillDark = paint("#e67969", [[-6, 2], [4, 6]]);
const head = paint("#2e9996", [[-20, 0], [-8, 0]], 14);
const belly = paint("#f0b48c", [[0, 60], [20, 60]], 12);
const blush = paint("#ee8f9a", [[60, 0]], 8);
const cleanup = paint("#efede7", [[10, -2], [14, -2]], 6);
const scene = [head, frillMid, frillLight, frillDark, belly, blush, cleanup];

describe("traits peints : couleur et papier", () => {
  it("écart de ton peint : la clarté compte peu, la teinte beaucoup", () => {
    // Lumière de la collerette (même teinte, plus claire) : plus proche que la corne beige, à écart OKLab égal.
    expect(paintDistance(rgba("#f6baa3"), rgba("#e8907a"))).toBeLessThan(PAINT_TOLERANCE);
    expect(paintDistance(rgba("#dcbe97"), rgba("#e8907a"))).toBeGreaterThan(PAINT_TOLERANCE);
    expect(paintDistance(rgba("#e8907a"), rgba("#e8907a"))).toBe(0);
  });

  it("papier : les traits de nettoyage en sont, pas une lumière pâle colorée", () => {
    expect(isPaper(rgba("#efede7"), paper)).toBe(true);
    expect(isPaper(rgba("#f6baa3"), paper)).toBe(false);
    expect(isPaper(rgba("#efede7"), null)).toBe(false);
  });

  it("clic : traits sous le point, du dessus vers le dessous ; la couleur vue choisit la référence", () => {
    const hits = paintedAt(scene, 12, -1, 0.5);
    expect(hits[0]).toBe(cleanup);
    expect(hits).toContain(frillMid);
    // Sans couleur vue : le plus haut qui couvre ; avec : le plus proche de ce qu'on voit.
    expect(referenceStroke(hits)).toBe(cleanup);
    expect(referenceStroke(hits, rgba("#e9937c"))).toBe(frillMid);
    expect(paintedAt(scene, 200, 200, 1)).toEqual([]);
  });
});

describe("traits peints : sélection par couleur", () => {
  const opts = { tolerance: 0, paper, gap: 0.5 };

  it("select : les touches reliées au point, ni le ventre ni la joue (même famille, mais à l'écart), ni le papier", () => {
    const sel = similarStrokes(scene, rgba("#e8907a"), [frillMid], { ...opts, contiguous: true });
    expect(new Set(sel)).toEqual(new Set([frillMid, frillLight, frillDark]));
  });

  it("select-color : partout dans le dessin ; la tolérance élargit", () => {
    const all = similarStrokes(scene, rgba("#e8907a"), [frillMid], { ...opts, contiguous: false });
    expect(all).toContain(blush);
    expect(all).not.toContain(head);
    expect(all).not.toContain(cleanup);
    const wide = similarStrokes(scene, rgba("#e8907a"), [frillMid], { ...opts, tolerance: 20, contiguous: false });
    expect(wide).toContain(belly);
    expect(wide).not.toContain(cleanup);
  });

  it("le papier n'est pris que si on le touche exprès", () => {
    const sel = similarStrokes(scene, rgba("#efede7"), [cleanup], { ...opts, contiguous: true });
    expect(sel).toEqual([cleanup]);
  });

  it("se toucher : tracés à moins de leurs rayons visibles", () => {
    expect(strokesTouch(frillMid, frillLight, 0)).toBe(true);
    expect(strokesTouch(frillMid, belly, 0)).toBe(false);
    expect(strokesTouch(frillMid, belly, 60)).toBe(true);
  });
});

describe("traits peints : recoloration relative", () => {
  const lilac = rgba("#b58fd6");

  it("la référence devient la couleur choisie ; les autres gardent leur écart de clarté (modelé conservé)", () => {
    const ref = rgba("#e8907a");
    const out = relativeColor(ref, ref, lilac);
    expect(toCss(out)).toBe("#b58fd6");
    const light = lch(relativeColor(rgba("#f6baa3"), ref, lilac)), dark = lch(relativeColor(rgba("#e67969"), ref, lilac)), mid = lch(out);
    expect(light[0]).toBeGreaterThan(mid[0]);
    expect(dark[0]).toBeLessThan(mid[0]);
    expect(light[0] - mid[0]).toBeCloseTo(lch(rgba("#f6baa3"))[0] - lch(ref)[0], 2);
    // Teinte de la cible (à la rotation près de l'écart d'origine, faible ici).
    expect(Math.abs(light[2] - mid[2])).toBeLessThan(0.3);
  });

  it("depuis un gris, la teinte cible est posée ; une cible hors de l'espace sRGB est ramenée sans changer de teinte", () => {
    const g = relativeColor(rgba("#808080"), rgba("#808080"), rgba("#ff0000"));
    expect(toCss(g)).toBe("#ff0000");
    const v = relativeColor(rgba("#ff8080"), rgba("#808080"), rgba("#ff0000"));
    expect(v.every((c) => c >= 0 && c <= 1)).toBe(true);
  });

  it("une seule étape d'annulation ; mêmes traits (identifiants, points, graines), seule la couleur change", () => {
    const doc = new Doc();
    for (const s of scene) doc.add(s);
    const before = doc.strokes;
    const ids = new Set([frillMid.id, frillLight.id, frillDark.id]);
    const { strokes, changed, ref } = recolorStrokes(before, ids, lilac);
    expect(changed).toHaveLength(3);
    expect(ref).not.toBeNull();
    doc.replace(strokes);
    const after = doc.strokes;
    for (const s of after) {
      const old = before.find((o) => o.id === s.id)!;
      expect(s.pts).toBe(old.pts);
      expect(s.seed).toBe(old.seed);
      if (!ids.has(s.id)) expect(s).toBe(old);
      else expect(s.brush.color).not.toBe(old.brush.color);
    }
    // L'ordre clair → sombre est gardé.
    const L = (id: number) => lch(rgba(after.find((s) => s.id === id)!.brush.color))[0];
    expect(L(frillLight.id)).toBeGreaterThan(L(frillMid.id));
    expect(L(frillMid.id)).toBeGreaterThan(L(frillDark.id));
    expect(doc.undo()).toBe(true);
    expect(doc.strokes.map((s) => s.brush.color)).toEqual(before.map((s) => s.brush.color));
    expect(doc.strokes).toBe(before);
  });

  it("couleur dominante : moyenne pondérée", () => {
    const c = dominantColor([{ rgba: rgba("#ff0000"), weight: 1 }, { rgba: rgba("#0000ff"), weight: 0 }]);
    expect(toCss(c!)).toBe("#ff0000");
    expect(dominantColor([])).toBeNull();
  });
});

describe("traits peints : couverture visible et palette", () => {
  it("chaque case revient au trait du dessus ; un trait translucide ne cache rien", () => {
    const under = paint("#ff0000", [[0, 0], [40, 0]], 20);
    const over = paint("#0000ff", [[20, 0], [40, 0]], 20);
    const glaze = paint("#00ff00", [[0, 0], [40, 0]], 20, { opacity: 0.2 });
    const strokes = [under, over, glaze];
    const cov = coverage(strokes, { x: -10, y: -10, w: 60, h: 20 }, 60);
    const cells = visibleCells(cov);
    expect(cells.get(2)).toBeUndefined();
    expect(cells.get(1)!).toBeGreaterThan(cells.get(0)! * 0.8);
    expect(cells.get(0)!).toBeGreaterThan(0);
    const loops = coverageOutline(cov, (i) => i === 1);
    expect(loops.length).toBe(1);
    const xs = loops[0].map((p) => p[0]);
    expect(Math.min(...xs)).toBeGreaterThan(5);
  });

  it("palette : aire visible, sans le papier (les grands traits de nettoyage ne comptent pas)", () => {
    // Fond couleur papier en très grands traits, recouverts en partie par la scène.
    const big = paint("#f2efe8", [[-200, -200], [200, 200]], 300);
    const strokes = [big, ...scene];
    const box = { x: -60, y: -60, w: 160, h: 160 };
    const cov = coverage(strokes, box, 200);
    const entries = [...visibleCells(cov)].map(([i, k]) => ({ rgba: rgba(strokes[i].brush.color), weight: k }));
    const pal = samplePalette(entries, 6, [paper], 4).map((c) => toCss(c));
    expect(pal).not.toContain("#f2efe8");
    expect(pal).not.toContain("#efede7");
    expect(pal).toContain("#2e9996");
    expect(pal).toContain("#f0b48c");
    expect(pal.some((c) => ["#e8907a", "#e67969", "#f6baa3"].includes(c))).toBe(true);
  });
});

describe("sonic-sketch : sélection et recoloration d'un dessin peint", () => {
  const tick = () => new Promise((r) => setTimeout(r, 0));
  type Inner = { doc: Doc; view: { x: number; y: number; zoom: number; rotation: number }; selectAt(p: { x: number; y: number }, additive: boolean): void; dims(): { w: number; h: number } };

  it("select au clic, état de la sélection rempli, recoloration relative en une étape, annulation", async () => {
    set("psBrush", { tool: "select", color: "#000000", tolerance: 0 });
    set("psCtl", { undo: 0, samplePalette: 0 });
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "200", height: "200", background: "#f4f1ea", "brush-from": "psBrush", control: "psCtl", "out-data-provider": "psState" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await el.updateComplete;
    const inner = el as unknown as Inner;
    for (const s of scene) inner.doc.add({ ...s, brush: { ...s.brush } });
    inner.view = { x: 0, y: 0, zoom: 4, rotation: 0 };
    const { w, h } = inner.dims();
    // Clic sur la touche moyenne de la collerette (monde 7, 1 ; en 10, 0 le trait de nettoyage est dessus : le papier).
    inner.selectAt({ x: w / 2 + 28, y: h / 2 + 4 }, false);
    const sel = (get("psState") as { selection: { count: number; strokes?: number; colors: string[]; bbox: unknown; area: number } }).selection;
    expect(sel.strokes).toBe(3);
    expect(sel.count).toBe(3);
    expect(sel.colors.length).toBeGreaterThan(0);
    expect(sel.bbox).not.toBeNull();
    expect(sel.area).toBeGreaterThan(0);
    const before = inner.doc.strokes.map((s) => s.brush.color);
    // Choisir une couleur avec l'outil de sélection recolore.
    set("psBrush", { tool: "select", color: "#b58fd6", tolerance: 0 });
    await tick();
    const after = inner.doc.strokes.map((s) => s.brush.color);
    expect(after.filter((c, i) => c !== before[i])).toHaveLength(3);
    expect(after[0]).toBe(before[0]);
    expect((get("psState") as { selection: { strokes?: number } }).selection.strokes).toBe(3);
    set("psCtl", { undo: 1, samplePalette: 0 });
    await tick();
    expect(inner.doc.strokes.map((s) => s.brush.color)).toEqual(before);
    // Clic dans le vide : la sélection se vide.
    inner.selectAt({ x: 5, y: 5 }, false);
    expect((get("psState") as { selection: { count: number } }).selection.count).toBe(0);
    el.remove();
  });
});
