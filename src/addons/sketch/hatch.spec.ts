import { describe, expect, it } from "vitest";
import { hatchImage, HATCH_PAPER } from "./hatch";
import { readGestures } from "./gestures";
import { readPainterlyOptions } from "./painterly-element";
import { runPainterly } from "./painterly-run";
import { BRUSH_DEFAULTS, sanitizeBrush } from "../paint/brush";
import { strokeBBox, strokeMargin, type Stroke } from "./model";
import { exportSvg } from "./export";

/** Dégradé horizontal (clair à gauche, sombre à droite), une bande claire en haut, un disque sombre au centre. */
function scene(w = 160, h = 120) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    let v = 235 - (x / w) * 200;
    if (Math.hypot(x - 80, y - 60) < 22) v = 25;
    const c = [v, v * 0.95, v * 0.8];
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  }
  return { width: w, height: h, data };
}

function uniform(v: number, w = 120, h = 90) {
  const data = new Uint8ClampedArray(w * h * 4).fill(v);
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  return { width: w, height: h, data };
}

/** Masque alpha du disque central de `scene()`. */
function discMask(w = 160, h = 120) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    data[i] = data[i + 1] = data[i + 2] = 255;
    data[i + 3] = Math.hypot(x - 80, y - 60) < 30 ? 255 : 0;
  }
  return { width: w, height: h, data };
}

/** Traits du jeu de gestes, pinceau complet (comme `sonic-sketch` les rejoue). */
function strokesOf(r: { width: number; height: number; strokes: Record<string, unknown>[] }): Stroke[] {
  const g = readGestures({ width: r.width, height: r.height, strokes: r.strokes })!;
  return g.strokes.map((s, i) => {
    const b = sanitizeBrush(sanitizeBrush({ ...BRUSH_DEFAULTS }, { pressure: true }), s.brush);
    const brush = { size: b.size, hardness: b.hardness, opacity: b.opacity, spacing: b.spacing, color: b.color, pressure: b.pressure, tip: b.tip, angle: b.angle, angleFollow: b.angleFollow, angleJitter: b.angleJitter, sizeJitter: b.sizeJitter, scatter: b.scatter, roundness: b.roundness };
    return { id: i + 1, brush, pts: s.pts, seed: i, bbox: strokeBBox(s.pts, strokeMargin(brush)), curve: s.curve && s.pts.length >= 9 } as Stroke;
  });
}

const inkOf = (r: { width: number; height: number; strokes: Record<string, unknown>[] }) =>
  readGestures({ width: r.width, height: r.height, strokes: r.strokes })!.strokes.filter((s) => s.brush.color !== HATCH_PAPER && !s.brush.tip);

describe("hatchImage (hachures : gravure, dessin à la plume)", () => {
  const r = hatchImage(scene(), { maxSide: 160, seed: 5, detail: 0.7, preview: true });

  it("papier puis traits d'encre pleins (nets, opaques, épaisseur constante, gardés en traits), dans le cadre", () => {
    expect(r.strokes[0]).toMatchObject({ reset: true, tool: "paint", pressure: false, flatten: false, color: HATCH_PAPER, hardness: 1, opacity: 1 });
    const names = r.layers.map((l) => (l as { name?: string }).name);
    expect(names).toEqual(["papier", "contours", "hachures", "contre-hachures", "diagonales"]);
    for (const l of r.layers.slice(1)) expect(l.strokes).toBeGreaterThan(0);
    const g = readGestures({ width: r.width, height: r.height, strokes: r.strokes })!;
    expect(g.strokes.length).toBe(r.strokes.length);
    const ink = inkOf(r);
    expect(ink.length).toBeGreaterThan(50);
    for (const s of ink) {
      expect(s.brush).toMatchObject({ hardness: 1, opacity: 1, pressure: false, flatten: false, tip: "", roundness: 1, color: "#1f1b24" });
      for (let i = 0; i < s.pts.length; i += 3) {
        expect(s.pts[i]).toBeGreaterThanOrEqual(0); expect(s.pts[i]).toBeLessThanOrEqual(r.width);
        expect(s.pts[i + 1]).toBeGreaterThanOrEqual(0); expect(s.pts[i + 1]).toBeLessThanOrEqual(r.height);
      }
    }
  });

  it("la densité d'encre suit la valeur : le côté sombre est plus couvert que le côté clair", () => {
    const p = r.preview!;
    const mean = (x0: number, x1: number) => {
      let s = 0, n = 0;
      for (let y = 0; y < p.height; y++) for (let x = Math.floor(x0 * p.width); x < x1 * p.width; x++) {
        if (Math.hypot(x / p.width - 0.5, y / p.height - 0.5) < 0.25) continue;
        s += p.data[(y * p.width + x) * 4]; n++;
      }
      return s / n;
    };
    expect(mean(0, 0.2)).toBeGreaterThan(mean(0.8, 1) + 60);
    // L'écart (vu à l'échelle des hachures) reste modéré.
    expect(r.error).toBeLessThan(0.2);
  });

  it("peu de traits, même graine : même jeu ; autre graine : autre jeu ; plafond tenu", () => {
    expect(r.strokes.length).toBeLessThan(1500);
    const a = hatchImage(scene(), { maxSide: 120, seed: 9 });
    expect(JSON.stringify(hatchImage(scene(), { maxSide: 120, seed: 9 }).strokes)).toBe(JSON.stringify(a.strokes));
    expect(JSON.stringify(hatchImage(scene(), { maxSide: 120, seed: 10 }).strokes)).not.toBe(JSON.stringify(a.strokes));
    expect(hatchImage(scene(), { maxSide: 120, maxStrokes: 40 }).strokes.length).toBeLessThanOrEqual(40);
  });

  it("direction fixe : hatchAngle 0 donne des traits horizontaux ; valeur claire unie : une seule couche", () => {
    const u = hatchImage(uniform(110), { maxSide: 120, hatchFollow: false, hatchAngle: 0, seed: 2 });
    const ink = inkOf(u);
    expect(ink.length).toBeGreaterThan(10);
    for (const s of ink) {
      const n = s.pts.length;
      const dx = s.pts[n - 3] - s.pts[0], dy = s.pts[n - 2] - s.pts[1];
      expect(Math.abs(dy)).toBeLessThanOrEqual(Math.abs(dx) * 0.06 + 1);
    }
    expect(u.layers.map((l) => l.strokes).slice(3)).toEqual([0, 0]);
    // Aspect fait main : longueurs variées.
    const lens = new Set(ink.map((s) => Math.round(Math.abs(s.pts[s.pts.length - 3] - s.pts[0]))));
    expect(lens.size).toBeGreaterThan(5);
  });

  it("encre choisie, ou couleur de l'image ; papier = background", () => {
    const red = hatchImage(scene(), { maxSide: 120, ink: "#aa1100", background: "#ffffff" });
    expect(red.strokes[0]).toMatchObject({ color: "#ffffff" });
    expect(new Set(inkOf({ ...red, strokes: red.strokes.slice(0) }).filter((s) => s.brush.color !== "#ffffff").map((s) => s.brush.color))).toEqual(new Set(["#aa1100"]));
    const data = scene().data.slice();
    for (let i = 0; i < data.length; i += 4) { data[i + 1] = data[i + 1] * 0.3; data[i + 2] = 40; }
    const col = hatchImage({ width: 160, height: 120, data }, { maxSide: 120, ink: "image" });
    const colors = new Set(inkOf(col).map((s) => s.brush.color));
    expect(colors.size).toBeGreaterThan(3);
    // Encre rouge-brun : prise de l'image (rouge dominant).
    expect([...colors].every((c) => parseInt(String(c).slice(1, 3), 16) >= parseInt(String(c).slice(3, 5), 16))).toBe(true);
  });

  it("sujet : retirer ne hachure que le sujet (sur papier qui épouse la silhouette, transparent autour) ; simplifier allège le fond", () => {
    const mask = discMask();
    const ret = hatchImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "retirer", mask, preview: true });
    expect(ret.subject).toBeGreaterThan(0.1);
    expect(ret.layers[0]).toMatchObject({ name: "silhouette" });
    const k = 160 / ret.width;
    for (const s of readGestures({ width: ret.width, height: ret.height, strokes: ret.strokes })!.strokes) {
      for (let i = 0; i < s.pts.length; i += 3) expect(Math.hypot(s.pts[i] * k - 80, s.pts[i + 1] * k - 60)).toBeLessThan(31);
    }
    const p = ret.preview!;
    expect(p.data[3]).toBe(0);
    expect(p.data[((p.height >> 1) * p.width + (p.width >> 1)) * 4 + 3]).toBe(255);
    const keep = hatchImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "garder", mask });
    const simp = hatchImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "simplifier", mask });
    expect(simp.strokes.length).toBeLessThan(keep.strokes.length);
    expect(keep.strokes.length).toBeGreaterThan(ret.strokes.length - ret.layers[0].strokes);
  });

  it("export SVG : des tracés joints, quelques dizaines de Ko, sans empreintes d'encre", () => {
    const big = hatchImage(scene(320, 240), { maxSide: 320, detail: 1, seed: 1 });
    const strokes = strokesOf(big);
    const svg = exportSvg(strokes, { background: "#f4f1ea", maxStamps: 100 });
    expect(svg.length).toBeLessThan(200_000);
    expect(svg).toMatch(/stroke="#1f1b24"/);
    expect(svg).not.toMatch(/<circle/);
    // Tracés de même encre et épaisseur réunis : bien moins de <path> que de traits.
    expect((svg.match(/<path /g) ?? []).length).toBeLessThan(strokes.length / 20);
  });

  it("runPainterly et les réglages du peintre connaissent la manière et ses options", () => {
    const out = runPainterly(scene(), { style: "hachures", maxSide: 100 });
    expect(JSON.parse(out.doc).strokes[0]).toMatchObject({ flatten: false });
    expect(readPainterlyOptions({ style: "hachures", ink: "image", hatchFollow: "non", hatchAngle: "30" })).toEqual({ style: "hachures", ink: "image", hatchFollow: false, hatchAngle: 30 });
    expect(readPainterlyOptions({ ink: "red", hatchFollow: 3 })).toEqual({});
    expect(readPainterlyOptions({ ink: "#AA0011" })).toEqual({ ink: "#AA0011" });
  });
});
