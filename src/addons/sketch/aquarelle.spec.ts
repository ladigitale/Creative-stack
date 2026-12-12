import { describe, expect, it } from "vitest";
import { AQUARELLE_PAPER, watercolorImage } from "./aquarelle";
import { MAX_STAMP_SIZE, paperTiles } from "./hatch";
import { readGestures } from "./gestures";
import { readPainterlyOptions } from "./painterly-element";
import { runPainterly } from "./painterly-run";
import { STROKES_DEFAULT } from "./illustrate";
import { BRUSH_DEFAULTS, sanitizeBrush } from "../paint/brush";
import { strokeBBox, strokeMargin, type Stroke } from "./model";
import { exportSvg } from "./export";

/** Fond clair ; un dégradé du clair (gauche) au foncé (droite) en bas ; un disque bleu sombre au centre. */
function scene(w = 160, h = 120) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    let c = [245, 242, 236];
    if (y > h * 0.6) { const v = 235 - (x / w) * 190; c = [v, v * 0.9, v * 0.7]; }
    if (Math.hypot(x - 80, y - 50) < 22) c = [30, 50, 120];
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
    data[i + 3] = Math.hypot(x - 80, y - 50) < 30 ? 255 : 0;
  }
  return { width: w, height: h, data };
}

const played = (r: { width: number; height: number; strokes: Record<string, unknown>[] }) => readGestures({ width: r.width, height: r.height, strokes: r.strokes })!.strokes;
const washes = (r: { width: number; height: number; strokes: Record<string, unknown>[] }) => played(r).filter((s) => s.brush.blend === "multiply");

/** Traits du jeu de gestes, pinceau complet (comme `sonic-sketch` les rejoue). */
function strokesOf(r: { width: number; height: number; strokes: Record<string, unknown>[] }): Stroke[] {
  return played(r).map((s, i) => {
    const b = sanitizeBrush(sanitizeBrush({ ...BRUSH_DEFAULTS }, { pressure: true }), s.brush);
    const brush = { size: b.size, hardness: b.hardness, opacity: b.opacity, spacing: b.spacing, color: b.color, pressure: b.pressure, tip: b.tip, angle: b.angle, angleFollow: b.angleFollow, angleJitter: b.angleJitter, sizeJitter: b.sizeJitter, scatter: b.scatter, roundness: b.roundness, blend: b.blend };
    return { id: i + 1, brush, pts: s.pts, seed: i, bbox: strokeBBox(s.pts, strokeMargin(brush)), curve: s.curve && s.pts.length >= 9 } as Stroke;
  });
}

const lumHex = (c: unknown) => { const v = String(c); return (0.299 * parseInt(v.slice(1, 3), 16) + 0.587 * parseInt(v.slice(3, 5), 16) + 0.114 * parseInt(v.slice(5, 7), 16)) / 255; };

describe("watercolorImage (aquarelle : lavis transparents superposés)", () => {
  const r = watercolorImage(scene(), { maxSide: 160, seed: 5, detail: 0.7, preview: true });
  const names = r.layers.map((l) => (l as { name?: string }).name);

  it("papier en tuiles, puis lavis en Produit à pleine opacité (la transparence est dans la couleur), gardés en traits, dans le cadre", () => {
    expect(r.strokes[0]).toMatchObject({ reset: true, tool: "paint", blend: "normal", flatten: false, pressure: false, color: AQUARELLE_PAPER, hardness: 1, opacity: 1 });
    expect(names).toEqual(["papier", "lavis clair", "lavis moyen", "lavis foncé", "accents", ...(names.includes("fleurs") ? ["fleurs"] : []), "bords", "granulation", "détails"]);
    const w = washes(r);
    expect(w.length).toBeGreaterThan(10);
    for (const s of played(r)) {
      expect(s.brush).toMatchObject({ opacity: 1, flatten: false });
      expect(["normal", "multiply", "screen"]).toContain(s.brush.blend);
      for (let i = 0; i < s.pts.length; i += 3) {
        expect(s.pts[i]).toBeGreaterThanOrEqual(0); expect(s.pts[i]).toBeLessThanOrEqual(r.width);
        expect(s.pts[i + 1]).toBeGreaterThanOrEqual(0); expect(s.pts[i + 1]).toBeLessThanOrEqual(r.height);
      }
    }
    // Lavis : pinceau rond, sans pointe ; une flaque = un serpentin en segments droits (pas de courbe qui déborde).
    const fills = w.filter((s) => !s.brush.pressure && !s.brush.scatter && s.pts.length >= 6 && s.curve === false);
    expect(fills.length).toBeGreaterThan(5);
    for (const s of w) expect(s.brush).toMatchObject({ tip: "", roundness: 1, angle: 0 });
  });

  it("du clair au foncé : les couleurs des lavis foncent de couche en couche, le foncé ne couvre que les zones sombres", () => {
    const at = (name: string) => names.indexOf(name);
    const starts: number[] = [];
    let acc = 0;
    for (const l of r.layers) { starts.push(acc); acc += l.strokes; }
    const meanLum = (li: number) => {
      // Couleur en main de chaque trait (réglages repris d'un trait à l'autre).
      const p = played(r).slice(starts[li], starts[li] + r.layers[li].strokes).filter((t) => t.brush.blend === "multiply" && !t.brush.pressure);
      return p.reduce((a, t) => a + lumHex(t.brush.color), 0) / Math.max(1, p.length);
    };
    expect(r.layers[at("lavis clair")].strokes).toBeGreaterThan(0);
    expect(meanLum(at("lavis clair"))).toBeGreaterThan(meanLum(at("lavis foncé")) - 0.05);
    // Papier en réserve : le fond clair (en haut à gauche) reste proche du papier, le bas à droite est foncé.
    const p = r.preview!;
    const mean = (x0: number, x1: number, y0: number, y1: number) => {
      let s = 0, n = 0;
      for (let y = Math.floor(y0 * p.height); y < y1 * p.height; y++) for (let x = Math.floor(x0 * p.width); x < x1 * p.width; x++) { s += p.data[(y * p.width + x) * 4 + 1]; n++; }
      return s / n;
    };
    expect(mean(0.02, 0.2, 0.05, 0.3)).toBeGreaterThan(225);
    expect(mean(0.8, 0.98, 0.7, 0.95)).toBeLessThan(mean(0.02, 0.2, 0.7, 0.95) - 60);
    // Disque bleu : bleu dominant dans la toile simulée.
    const c = ((Math.round(p.height * 50 / 120)) * p.width + Math.round(p.width / 2)) * 4;
    expect(p.data[c + 2]).toBeGreaterThan(p.data[c] + 30);
    expect(r.error).toBeLessThan(0.12);
  });

  it("image claire unie : le papier seul, aucun lavis", () => {
    const u = watercolorImage(uniform(250), { maxSide: 120, seed: 2 });
    expect(washes(u)).toHaveLength(0);
    expect(u.layers.find((l) => (l as { name?: string }).name === "papier")!.strokes).toBeGreaterThan(0);
  });

  it("bords de flaque assombris, détails au petit pinceau effilés (pression), granulation en grains dispersés", () => {
    const big = watercolorImage(scene(320, 240), { maxSide: 320, seed: 3, detail: 1 });
    const w = washes(big);
    // Bord : trait fin net, plus foncé que les lavis.
    expect(big.layers.find((l) => (l as { name?: string }).name === "bords")!.strokes).toBeGreaterThan(0);
    const details = w.filter((s) => s.brush.pressure);
    expect(details.length).toBeGreaterThan(0);
    for (const s of details) { const p = s.pts.filter((_, i) => i % 3 === 2); expect(Math.min(...p)).toBeLessThan(Math.max(...p)); }
    const grain = w.filter((s) => (s.brush.scatter as number) > 0);
    expect(grain.length).toBeGreaterThan(0);
    for (const s of grain) expect(s.brush).toMatchObject({ sizeJitter: expect.any(Number) });
  });

  it("déterministe : même graine, même jeu ; autre graine, autre jeu ; plafond de traits tenu", () => {
    const a = watercolorImage(scene(), { maxSide: 120, seed: 9 });
    expect(JSON.stringify(watercolorImage(scene(), { maxSide: 120, seed: 9 }).strokes)).toBe(JSON.stringify(a.strokes));
    expect(JSON.stringify(watercolorImage(scene(), { maxSide: 120, seed: 10 }).strokes)).not.toBe(JSON.stringify(a.strokes));
    expect(watercolorImage(scene(), { maxSide: 120, maxStrokes: 12 }).strokes.length).toBeLessThanOrEqual(12);
    expect(STROKES_DEFAULT.aquarelle).toBe(4000);
  });

  it("papier = background ; tuiles jamais plus grandes qu'une empreinte permise, qui couvrent le cadre", () => {
    expect(watercolorImage(scene(), { maxSide: 100, background: "#ffffff" }).strokes[0]).toMatchObject({ color: "#ffffff" });
    for (const [w, h, scale] of [[288, 360, 1000 / 360], [1000, 800, 1.3], [160, 120, 1000 / 160], [100, 400, 2.5]]) {
      const t = paperTiles(w, h, scale);
      const W = w * scale, H = h * scale;
      for (const q of t) expect(q.size).toBeLessThanOrEqual(MAX_STAMP_SIZE);
      // Chaque point du cadre est dans une tuile (pointe carrée écrasée en largeur à 0°, en hauteur à 90°).
      for (let y = 0.5; y < H; y += H / 37) for (let x = 0.5; x < W; x += W / 41) {
        expect(t.some((q) => {
          const tw = q.angle === 0 ? q.size * q.roundness : q.size, th = q.angle === 0 ? q.size : q.size * q.roundness;
          return Math.abs(x - q.x) <= tw / 2 && Math.abs(y - q.y) <= th / 2;
        })).toBe(true);
      }
    }
  });

  it("sujet : retirer ne peint que le sujet sur une sous-couche de papier (transparent autour) ; simplifier sans détail hors du sujet", () => {
    const mask = discMask();
    const ret = watercolorImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "retirer", mask, preview: true });
    expect(ret.subject).toBeGreaterThan(0.1);
    expect(ret.layers[0]).toMatchObject({ name: "silhouette" });
    expect(ret.strokes[0]).toMatchObject({ color: AQUARELLE_PAPER, tip: "" });
    const k = 160 / ret.width;
    for (const s of played(ret)) {
      for (let i = 0; i < s.pts.length; i += 3) expect(Math.hypot(s.pts[i] * k - 80, s.pts[i + 1] * k - 50)).toBeLessThan(31);
    }
    expect(washes(ret).length).toBeGreaterThan(3);
    const p = ret.preview!;
    expect(p.data[3]).toBe(0);
    expect(p.data[((Math.round(p.height * 50 / 120)) * p.width + (p.width >> 1)) * 4 + 3]).toBe(255);
    const simp = watercolorImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "simplifier", mask });
    const ks = 160 / simp.width;
    for (const s of washes(simp).filter((t) => t.brush.pressure)) {
      for (let i = 0; i < s.pts.length; i += 3) expect(Math.hypot(s.pts[i] * ks - 80, s.pts[i + 1] * ks - 50)).toBeLessThan(31);
    }
    const keep = watercolorImage(scene(), { maxSide: 160, seed: 5, backgroundMode: "garder", mask });
    expect(washes(keep).length).toBeGreaterThan(washes(ret).length);
  });

  it("export SVG réaliste : lavis nets en tracés, en Produit, sous le plafond d'empreintes", () => {
    const big = watercolorImage(scene(320, 240), { maxSide: 320, detail: 1, seed: 1 });
    const svg = exportSvg(strokesOf(big), { background: "#f4f1ea" });
    expect(svg).toMatch(/mix-blend-mode:multiply/);
    expect(svg).toMatch(/<path d="[^"]+" fill="none" stroke="#[0-9a-f]{6}"/);
    expect(svg.length).toBeLessThan(2_000_000);
  });

  it("runPainterly et les réglages du peintre connaissent la manière", () => {
    const out = runPainterly(scene(), { style: "aquarelle", maxSide: 100 });
    expect(JSON.parse(out.doc).strokes[0]).toMatchObject({ flatten: false, color: AQUARELLE_PAPER });
    expect(out.layers.map((l) => (l as { name?: string }).name)).toContain("lavis clair");
    expect(readPainterlyOptions({ style: "aquarelle" })).toEqual({ style: "aquarelle" });
  });
});
