import { describe, expect, it } from "vitest";
import { paintImage } from "./painterly";
import { illustrateImage } from "./illustrate";
import { readGestures } from "./gestures";
import { maskRefOf, readPainterlyOptions } from "./painterly-element";
import { maskValues, subjectOf, type BackgroundMode } from "./subject";

/**
 * Image de test : fond rayé (bleu à gauche, orange à droite, rayures fines : du détail dans le fond), sujet = disque
 * clair (rayon 22) avec un motif sombre. Masque : le disque, en alpha (comme `sonic-segment-anything` mode alpha).
 */
const W = 120, H = 90, CX = 52, CY = 44, RD = 22;
function scene() {
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const d = Math.hypot(x - CX, y - CY);
    const stripe = (x + y) % 6 < 2 ? 40 : 0;
    let c = x < W / 2 ? [30 + stripe, 60 + stripe, 200] : [240, 140 - stripe, 30 + stripe];
    if (d < RD) c = Math.hypot(x - CX - 6, y - CY + 4) < 6 ? [40, 30, 30] : [250, 240, 225];
    data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
  }
  return { width: W, height: H, data };
}
/** Masque alpha du disque ; `gray` : blanc sur noir, opaque. */
function discMask(gray = false, w = W, h = H) {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const v = Math.hypot(((x + 0.5) * W) / w - 0.5 - CX, ((y + 0.5) * H) / h - 0.5 - CY) < RD ? 255 : 0;
    if (gray) { data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255; } else { data[i] = data[i + 1] = data[i + 2] = 255; data[i + 3] = v; }
  }
  return { width: w, height: h, data };
}
const emptyMask = () => ({ width: W, height: H, data: new Uint8ClampedArray(W * H * 4) });

type Run = (src: ReturnType<typeof scene>, o: Record<string, unknown>) => { width: number; height: number; strokes: Record<string, unknown>[]; layers: { strokes: number }[]; error: number; subject?: number };
const STYLES: [string, Run, Record<string, unknown>][] = [
  ["huile", paintImage as Run, { style: "huile", maxStrokes: 4000 }],
  ["realiste", illustrateImage as Run, { style: "realiste", optimizeMs: 0 }],
  ["illustration", illustrateImage as Run, { style: "illustration" }],
];
const base = { maxSide: 120, seed: 4, detail: 0.7 };

/** Traits relus (réglages complets), avec la position de leur milieu en px de l'image. */
function strokes(r: ReturnType<Run>) {
  const g = readGestures({ width: r.width, height: r.height, strokes: r.strokes })!;
  const k = W / r.width;
  return g.strokes.map((s) => {
    const n = s.pts.length / 3, m = n >> 1;
    return { s, k, mx: s.pts[m * 3] * k, my: s.pts[m * 3 + 1] * k };
  });
}
const inDisc = (x: number, y: number) => Math.hypot(x - CX, y - CY) < RD;

describe("sujet du peintre : masque et fond", () => {
  it("masque lu en alpha ou en clarté, à n'importe quelle taille ; vide : pas de sujet", () => {
    const a = maskValues(discMask());
    expect(a[CY * W + CX]).toBe(1);
    expect(a[0]).toBe(0);
    const g = maskValues(discMask(true));
    expect(g[CY * W + CX]).toBe(1);
    const s = subjectOf({ mask: discMask(false, 60, 45) }, W, H)!;
    expect(s.coverage).toBeGreaterThan(0.13);
    expect(s.coverage).toBeLessThan(0.15);
    expect(s.mode).toBe("garder");
    expect(subjectOf({ mask: emptyMask() }, W, H)).toBeNull();
    expect(subjectOf({}, W, H)).toBeNull();
  });

  for (const [name, run, o] of STYLES) {
    describe(name, () => {
      const plain = run(scene(), { ...base, ...o });
      const paint = (mode: BackgroundMode) => run(scene(), { ...base, ...o, mask: discMask(), backgroundMode: mode });
      const garder = paint("garder"), simplifier = paint("simplifier"), retirer = paint("retirer");

      it("sans masque (ou masque vide) : jeu de gestes inchangé, quel que soit le mode", () => {
        const ref = JSON.stringify(plain);
        expect(JSON.stringify(run(scene(), { ...base, ...o, backgroundMode: "retirer" }))).toBe(ref);
        expect(JSON.stringify(run(scene(), { ...base, ...o, backgroundMode: "simplifier", mask: emptyMask() }))).toBe(ref);
        expect(plain.subject).toBeUndefined();
        expect(garder.subject).toBeCloseTo(0.14, 1);
      });

      it("garder : budget et détail au sujet (~75 % des traits), fond toujours peint", () => {
        const share = (r: ReturnType<Run>) => { const l = strokes(r); return l.filter((t) => inDisc(t.mx, t.my)).length / l.length; };
        expect(share(plain)).toBeLessThan(0.45);
        expect(share(garder)).toBeGreaterThan(Math.max(0.55, share(plain) + 0.2));
        if (name === "huile") {
          // au-delà des deux couches de structure (fond, première couche) : au plus un trait de fond pour trois du sujet
          const ground = garder.strokes.length - garder.layers.reduce((a, l) => a + l.strokes, 0);
          const first = ground + garder.layers[0].strokes + garder.layers[1].strokes;
          const l = strokes(garder).slice(first);
          expect(l.filter((t) => inDisc(t.mx, t.my)).length / l.length).toBeGreaterThan(0.72);
        }
        // le fond reste peint : des traits partout dans le fond
        const bg = strokes(garder).filter((t) => !inDisc(t.mx, t.my));
        expect(bg.some((t) => t.mx < 20)).toBe(true);
        expect(bg.some((t) => t.mx > 100)).toBe(true);
      });

      it("simplifier : fond en grosses touches douces, sans détail ni couleur du sujet (pas de halo)", () => {
        const fine = (r: ReturnType<Run>) => strokes(r).filter((t) => !inDisc(t.mx, t.my) && Number(t.s.brush.size) * t.k < 120 / 45 * 2).length;
        expect(fine(simplifier)).toBeLessThan(fine(garder) / 4 + 1);
        // Les touches de fond près du disque n'ont pas sa couleur claire.
        const near = strokes(simplifier).filter((t) => t.s.brush.blend === "normal" && !inDisc(t.mx, t.my) && Math.hypot(t.mx - CX, t.my - CY) < RD + 6);
        expect(near.length).toBeGreaterThan(0);
        for (const t of near) {
          const c = String(t.s.brush.color), r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
          expect(r + g + b).toBeLessThan(600);
        }
      });

      it("retirer : aucun trait hors du masque, pas de fond de papier", () => {
        const l = strokes(retirer);
        expect(l.length).toBeGreaterThan(50);
        const tol = 1.5 + 1.5; // fondu + 1,5 px
        for (const t of l) {
          const R = (Number(t.s.brush.size) / 2) * (1 + Number(t.s.brush.scatter ?? 0)) * t.k;
          for (let q = 0; q < t.s.pts.length; q += 3) {
            const x = t.s.pts[q] * t.k, y = t.s.pts[q + 1] * t.k, p = t.s.brush.pressure ? t.s.pts[q + 2] : 1;
            const r = R * (0.2 + 0.8 * p) * (String(t.s.brush.tip ?? "").startsWith("M0,0") ? 1.42 : 1);
            expect(Math.hypot(x - CX, y - CY) + r).toBeLessThanOrEqual(RD + tol);
          }
        }
        // le sujet est couvert : le disque est repeint (couleur claire) et l'écart dans le sujet reste faible
        expect(retirer.error).toBeLessThan(0.12);
      });

      it("déterministe : même image, réglages, graine et masque, même jeu de gestes", () => {
        for (const [mode, r] of [["garder", garder], ["simplifier", simplifier], ["retirer", retirer]] as const) {
          expect(JSON.stringify(paint(mode).strokes)).toBe(JSON.stringify(r.strokes));
        }
        // masque gris de même forme, à une autre taille : même sujet
        const g = run(scene(), { ...base, ...o, mask: discMask(true, W * 2, H * 2), backgroundMode: "retirer" });
        expect(g.strokes.length).toBeGreaterThan(0);
      });
    });
  }

  it("réglages : backgroundMode, feather ; désignation du masque", () => {
    expect(readPainterlyOptions({ backgroundMode: "retirer", feather: "3" })).toEqual({ backgroundMode: "retirer", feather: 3 });
    expect(readPainterlyOptions({ backgroundMode: "effacer" }).backgroundMode).toBeUndefined();
    expect(maskRefOf("#sujet")).toEqual({ id: "sujet" });
    expect(maskRefOf({ url: "blob:abc" })).toEqual({ url: "blob:abc" });
    expect(maskRefOf("#a b")).toBeNull();
    expect(maskRefOf("javascript:alert(1)")).toBeNull();
  });
});
