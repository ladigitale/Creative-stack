import { describe, expect, it } from "vitest";
import { Doc, BLEND_MODES, compactStroke, sanitizeBlend, clampZoom, contentBBox, fitView, panBy, sanitizeView, strokeBBox, strokeHit, toScreen, toWorld, zoomAt, MAX_ZOOM, MIN_ZOOM, type Stroke } from "./model";
import { stampsOf } from "./stamps";
import { exportSvg } from "./export";
import { BRUSH_DEFAULTS } from "../paint/brush";
import { makeBrush } from "./model";
import { transformAt } from "../../shared/view2d";

const brush = (size = 10, extra: Record<string, unknown> = {}) => ({ ...makeBrush({ ...BRUSH_DEFAULTS, hardness: 1, pressure: false }, size), ...extra }) as ReturnType<typeof makeBrush>;
let id = 0;
const stroke = (pts: number[][], b = brush()): Stroke => {
  const flat = pts.flatMap(([x, y, p = 1]) => [x, y, p]);
  return { id: ++id, brush: b, pts: flat, seed: 7, bbox: strokeBBox(flat, b.size / 2) };
};

describe("vue", () => {
  it("écran ↔ monde est une bijection", () => {
    const v = { x: 12, y: -3, zoom: 7.5, rotation: 0.7 };
    const [wx, wy] = toWorld(v, 120, 80, 400, 300);
    const [sx, sy] = toScreen(v, wx, wy, 400, 300);
    expect(sx).toBeCloseTo(120);
    expect(sy).toBeCloseTo(80);
  });
  it("le zoom garde fixe le point sous le curseur, même très profond", () => {
    let v = { x: 0, y: 0, zoom: 1, rotation: -0.4 };
    const before = toWorld(v, 100, 60, 400, 300);
    for (let i = 0; i < 20; i++) v = zoomAt(v, 4, 100, 60, 400, 300);
    expect(v.zoom).toBe(MAX_ZOOM);
    const [wx, wy] = toWorld(v, 100, 60, 400, 300);
    expect(wx).toBeCloseTo(before[0], 6);
    expect(wy).toBeCloseTo(before[1], 6);
  });
  it("borne le zoom et ignore les valeurs invalides", () => {
    expect(clampZoom(0)).toBe(MIN_ZOOM);
    expect(clampZoom(1e99)).toBe(MAX_ZOOM);
    expect(clampZoom(NaN)).toBe(1);
    expect(sanitizeView({ x: "3", y: null, zoom: "abc", rotation: 7 }, { x: 1, y: 2, zoom: 5, rotation: 0 })).toEqual({ x: 3, y: 2, zoom: 5, rotation: expect.closeTo(7 - 2 * Math.PI, 9) });
  });
  it("le déplacement suit les pixels", () => {
    const v = panBy({ x: 0, y: 0, zoom: 4, rotation: 0 }, 40, -8);
    expect(v.x).toBe(-10);
    expect(v.y).toBe(2);
  });
  it("cadre le contenu", () => {
    const v = fitView({ x: 0, y: 0, w: 100, h: 50 }, 400, 300, 0);
    expect(v).toEqual({ x: 50, y: 25, zoom: 4, rotation: 0 });
    expect(fitView(null, 400, 300)).toEqual({ x: 0, y: 0, zoom: 1, rotation: 0 });
    // Tournée d'un quart de tour, la boîte 100 × 50 devient 50 × 100 à l'écran.
    expect(fitView({ x: 0, y: 0, w: 100, h: 50 }, 400, 300, 0, Math.PI / 2).zoom).toBeCloseTo(3);
  });
  it("tourner et zoomer à deux doigts garde le point sous les doigts", () => {
    const v = { x: 30, y: 40, zoom: 2, rotation: 0.3 };
    const before = toWorld(v, 250, 90, 400, 300);
    const t = transformAt(v, 1.7, 0.9, 250, 90, 400, 300, MIN_ZOOM, MAX_ZOOM);
    const [sx, sy] = toScreen(t, before[0], before[1], 400, 300);
    expect(sx).toBeCloseTo(250, 6);
    expect(sy).toBeCloseTo(90, 6);
    expect(t.rotation).toBeCloseTo(1.2);
  });
});

describe("Doc", () => {
  it("annule et rétablit ajouts, suppressions et effacement", () => {
    const d = new Doc();
    const a = stroke([[0, 0], [10, 0]]), b = stroke([[0, 5], [10, 5]]), c = stroke([[0, 9], [10, 9]]);
    d.add(a); d.add(b); d.add(c);
    expect(d.remove(new Set([a.id, c.id]))).toBe(2);
    expect(d.strokes).toEqual([b]);
    d.undo();
    expect(d.strokes).toEqual([a, b, c]);
    d.redo();
    expect(d.strokes).toEqual([b]);
    d.clear();
    expect(d.strokes).toEqual([]);
    d.undo();
    expect(d.strokes).toEqual([b]);
    d.undo(); d.undo(); d.undo(); d.undo();
    expect(d.strokes).toEqual([]);
    expect(d.canUndo).toBe(false);
    expect(d.canRedo).toBe(true);
  });
  it("une nouvelle action efface l'avenir et l'historique est borné", () => {
    const d = new Doc(3);
    for (let i = 0; i < 5; i++) d.add(stroke([[i, 0]]));
    d.undo(); d.undo();
    d.add(stroke([[9, 9]]));
    expect(d.canRedo).toBe(false);
    let n = 0;
    while (d.undo()) n++;
    expect(n).toBe(2);
  });
  it("un groupe est une seule étape, hors de la borne ; annuler le ferme ; les étapes gardent leur contenu", () => {
    const d = new Doc(5);
    const a = stroke([[0, 0]]);
    d.add(a);
    d.beginGroup();
    expect(d.grouping).toBe(true);
    const many: Stroke[] = [];
    for (let i = 0; i < 520; i++) { const s = stroke([[i, 1]]); many.push(s); d.add(s); }
    d.replace([...d.strokes, stroke([[0, 2]])]);
    d.remove(new Set([many[0].id]));
    expect(d.canUndo).toBe(true);
    expect(d.endGroup()).toBe(true);
    const after = d.strokes.slice();
    d.undo();
    expect(d.strokes).toEqual([a]);
    d.redo();
    expect(d.strokes).toEqual(after);
    // Un trait ajouté après un remplacement ne s'invite pas dans l'étape rétablie.
    const z = stroke([[9, 9]]);
    d.add(z);
    d.undo(); d.undo(); d.redo();
    expect(d.strokes).toEqual(after);
    // Groupe vide : pas d'étape ; groupe ouvert puis annuler : tout le groupe part.
    d.beginGroup();
    expect(d.endGroup()).toBe(false);
    d.beginGroup();
    d.add(stroke([[3, 3]])); d.add(stroke([[4, 4]]));
    d.undo();
    expect(d.grouping).toBe(false);
    expect(d.strokes).toEqual(after);
  });
  it("refuse au-delà des limites", () => {
    const d = new Doc();
    expect(d.add({ ...stroke([[0, 0]]), pts: new Array(3 * 2_000_001).fill(0) })).toBe(false);
  });
});

describe("hit-test et boîtes", () => {
  it("touche un trait selon son épaisseur", () => {
    const s = stroke([[0, 0], [100, 0]], brush(10));
    expect(strokeHit(s, 50, 4, 0)).toBe(true);
    expect(strokeHit(s, 50, 8, 0)).toBe(false);
    expect(strokeHit(s, 50, 8, 4)).toBe(true);
    expect(strokeHit(stroke([[5, 5]], brush(10)), 8, 5, 0)).toBe(true);
  });
  it("boîte du contenu", () => {
    expect(contentBBox([])).toBeNull();
    const b = contentBBox([stroke([[0, 0], [10, 0]]), stroke([[0, 20]])])!;
    expect(b.x).toBe(-5);
    expect(b.h).toBe(30);
  });
});

describe("empreintes", () => {
  it("sont déterministes", () => {
    const b = brush(10, { sizeJitter: 0.5, scatter: 0.5, angleJitter: 30 });
    const pts = [0, 0, 1, 50, 20, 1, 90, 5, 1];
    expect(stampsOf(b, 3, pts)).toEqual(stampsOf(b, 3, pts));
    expect(stampsOf(b, 3, pts)).not.toEqual(stampsOf(b, 4, pts));
  });
  it("fonctionnent à toute échelle du monde (sans plancher en pixels)", () => {
    for (const k of [1e-6, 1, 1e6]) {
      const b = brush(10 * k);
      const st = stampsOf(b, 1, [0, 0, 1, 100 * k, 0, 1]);
      expect(st.length).toBeGreaterThan(40);
      expect(st.length).toBeLessThan(200);
      expect(st[0].size).toBeCloseTo(10 * k, 6 - Math.log10(Math.max(1, 1 / k)) + 6);
    }
  });
});

describe("export SVG", () => {
  it("trait net opaque : un tracé", () => {
    const svg = exportSvg([stroke([[0, 0], [50, 10], [100, 0]])]);
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="[^"]+" height="[^"]+" viewBox="/);
    expect((svg.match(/<path /g) ?? []).length).toBe(1);
    expect(svg).toContain('stroke-linecap="round"');
  });
  it("pointe personnalisée : un seul chemin partagé et des <use>", () => {
    const tip = "M0 0L10 0L5 9Z";
    const svg = exportSvg([stroke([[0, 0], [100, 0]], brush(10, { tip, spacing: 0.5 })), stroke([[0, 20], [100, 20]], brush(10, { tip, spacing: 0.5 }))]);
    expect((svg.match(/<path id=/g) ?? []).length).toBe(1);
    expect((svg.match(/<use /g) ?? []).length).toBeGreaterThan(20);
    expect(svg).toContain("transform=");
  });
  it("disque doux : dégradé partagé", () => {
    const svg = exportSvg([stroke([[0, 0], [60, 0]], brush(10, { hardness: 0.3 }))]);
    expect((svg.match(/<radialGradient/g) ?? []).length).toBe(1);
    expect(svg).toContain("url(#g1)");
  });
  it("fond, vide et plafond d'empreintes", () => {
    expect(exportSvg([], { background: "#fff" })).toContain("<rect");
    expect(exportSvg([])).toContain("<svg");
    const soft = stroke([[0, 0], [1000, 0]], brush(10, { hardness: 0.5 }));
    expect(() => exportSvg([soft], { maxStamps: 10 })).toThrow(/trop d'empreintes/);
  });
});

describe("modes de fusion", () => {
  it("n'acceptent que les modes connus", () => {
    expect(sanitizeBlend("Multiply")).toBe("multiply");
    expect(sanitizeBlend(" screen ")).toBe("screen");
    expect(sanitizeBlend("source-over")).toBe("normal");
    expect(sanitizeBlend("x;y", "overlay")).toBe("overlay");
    expect(sanitizeBlend(42)).toBe("normal");
    expect(BLEND_MODES).toContain("luminosity");
  });
  it("le pinceau ne mémorise le mode que s'il n'est pas normal", () => {
    expect(makeBrush({ ...BRUSH_DEFAULTS }, 4).blend).toBeUndefined();
    expect(makeBrush({ ...BRUSH_DEFAULTS }, 4, "multiply").blend).toBe("multiply");
  });
  it("export SVG : chaque trait fusionné est un groupe mix-blend-mode", () => {
    const a = stroke([[0, 0], [100, 0]], brush(10, { blend: "multiply" }));
    const b = stroke([[0, 20], [100, 20]], brush(10, { hardness: 0.4, blend: "screen" }));
    const c = stroke([[0, 40], [100, 40]]);
    const svg = exportSvg([a, b, c]);
    expect(svg).toContain('<g style="mix-blend-mode:multiply"><path ');
    expect(svg).toContain('<g style="mix-blend-mode:screen"><g fill="url(#g1)">');
    expect((svg.match(/mix-blend-mode/g) ?? []).length).toBe(2);
  });
});

describe("compaction des traits", () => {
  const line = (n: number, f: (i: number) => [number, number, number]) => Array.from({ length: n }, (_, i) => f(i)).flat();
  it("une droite dense se réduit à ses extrémités", () => {
    const out = compactStroke(line(200, (i) => [i * 0.5, 0, 1]), 0.1);
    expect(out).toEqual([0, 0, 1, 99.5, 0, 1]);
  });
  it("garde la forme à la tolérance près", () => {
    const pts = line(400, (i) => [i, Math.sin(i / 20) * 30, 1]);
    const out = compactStroke(pts, 0.5);
    expect(out.length / 3).toBeLessThan(80);
    expect(out.length / 3).toBeGreaterThan(10);
    // Chaque point d'origine reste à moins de la tolérance de la polyligne simplifiée.
    for (let i = 0; i < pts.length; i += 3) {
      let best = Infinity;
      for (let k = 0; k + 5 < out.length; k += 3) {
        const [ax, ay, bx, by] = [out[k], out[k + 1], out[k + 3], out[k + 4]];
        const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
        const t = Math.max(0, Math.min(1, ((pts[i] - ax) * dx + (pts[i + 1] - ay) * dy) / l2));
        best = Math.min(best, Math.hypot(pts[i] - (ax + t * dx), pts[i + 1] - (ay + t * dy)));
      }
      expect(best).toBeLessThanOrEqual(0.5 + 1e-9);
    }
  });
  it("garde les variations de pression", () => {
    const out = compactStroke(line(100, (i) => [i, 0, i < 50 ? 0.2 : 1]), 0.5, 0.04);
    expect(out.length / 3).toBeGreaterThan(2);
    expect(compactStroke(line(100, (i) => [i, 0, i < 50 ? 0.2 : 1]), 0.5, Infinity)).toHaveLength(6);
  });
  it("joint les points confondus et garde le dernier", () => {
    expect(compactStroke([0, 0, 1, 0.01, 0, 1, 0.02, 0, 1, 5, 0, 1, 5.01, 0, 1], 1)).toEqual([0, 0, 1, 5.01, 0, 1]);
    expect(compactStroke([3, 3, 1, 3, 3, 1], 1)).toEqual([3, 3, 1, 3, 3, 1]);
    expect(compactStroke([1, 2, 0.5], 1)).toEqual([1, 2, 0.5]);
  });
  it("s'adapte à toute échelle du monde", () => {
    for (const k of [1e-6, 1e6]) {
      const out = compactStroke(line(300, (i) => [i * k, Math.sin(i / 15) * 20 * k, 1]), 0.3 * k);
      expect(out.length / 3).toBeGreaterThan(10);
      expect(out.length / 3).toBeLessThan(100);
    }
  });
});

describe("export SVG : jointure et culling", () => {
  it("fusionne les traits nets consécutifs de même style", () => {
    const a = stroke([[0, 0], [50, 10], [100, 0]]), b = stroke([[0, 30], [50, 40], [100, 30]]);
    const c = stroke([[0, 60], [100, 60]], brush(4));
    const svg = exportSvg([a, b, c]);
    expect((svg.match(/<path /g) ?? []).length).toBe(2);
    expect((svg.match(/M/g) ?? []).length).toBe(3);
  });
  it("ne joint pas à travers un trait d'un autre style (ordre de superposition gardé)", () => {
    const a = stroke([[0, 0], [100, 0]]), soft = stroke([[0, 5], [100, 5]], brush(10, { hardness: 0.3 })), b = stroke([[0, 9], [100, 9]]);
    expect((exportSvg([a, soft, b]).match(/<path /g) ?? []).length).toBe(2);
  });
  it("écarte les traits hors de la zone", () => {
    const svg = exportSvg([stroke([[0, 0], [10, 0]]), stroke([[1000, 1000], [1010, 1000]])], { area: { x: -20, y: -20, w: 60, h: 40 } });
    expect((svg.match(/<path /g) ?? []).length).toBe(1);
  });
});

describe("export SVG : marge", () => {
  it("zone de vue sans marge : viewBox = la zone exacte ; défaut 2 %", () => {
    const st = [stroke([[0, 0], [10, 0]])];
    expect(exportSvg(st, { area: { x: 0, y: 0, w: 100, h: 50 }, margin: 0 })).toMatch(/viewBox="0 0 100 50"/);
    expect(exportSvg(st, { area: { x: 0, y: 0, w: 100, h: 50 } })).toMatch(/viewBox="-2 -2 104 54"/);
  });
});

describe("couleurs d'aplat (W3C compositing)", async () => {
  const { composite, parseColor, toCss, blendRgb } = await import("./flat-color");
  const red = parseColor("#ff0000")!, blue = parseColor("#0000ff")!, white = parseColor("#ffffff")!;
  it("lit les couleurs CSS", () => {
    expect(parseColor("#f00")).toEqual([1, 0, 0, 1]);
    expect(parseColor("rgba(255, 0, 0, 0.5)")).toEqual([1, 0, 0, 0.5]);
    expect(toCss(parseColor("hsl(120, 100%, 50%)")!)).toBe("#00ff00");
    expect(parseColor("rebeccapurple")).toBeNull();
  });
  it("normal opaque : la couleur du trait", () => {
    expect(toCss(composite(red, blue, 1, "normal"))).toBe("#0000ff");
  });
  it("produit, écran, différence entre aplats", () => {
    expect(toCss(composite(red, parseColor("#808080")!, 1, "multiply"))).toBe("#800000");
    expect(toCss(composite(red, blue, 1, "screen"))).toBe("#ff00ff");
    expect(toCss(composite(white, red, 1, "difference"))).toBe("#00ffff");
  });
  it("opacité : mélange avec le fond", () => {
    expect(toCss(composite(white, red, 0.5, "normal"))).toBe("#ff8080");
  });
  it("sur fond transparent : la couleur avec son opacité", () => {
    expect(toCss(composite(null, red, 0.5, "multiply"))).toBe("#ff000080");
  });
  it("modes non séparables : couleur garde la luminance du fond", () => {
    const [r, g, b] = blendRgb("color", [0.5, 0.5, 0.5], [1, 0, 0]);
    expect(0.3 * r + 0.59 * g + 0.11 * b).toBeCloseTo(0.5, 5);
  });
});

describe("carte d'aplats (découpage polygonal)", async () => {
  const { strokeOutline } = await import("./merge");
  const { paintFlat, eraseFlat, flatBBox } = await import("./flat");
  const { parseColor } = await import("./flat-color");
  const { multiArea } = await import("../vector");
  const red = parseColor("#ff0000")!, blue = parseColor("#0000ff")!;
  const white = { known: true as const, color: parseColor("#ffffff") };
  const area = (rs: { shape: import("../vector").Multi }[]) => rs.reduce((n, r) => n + multiArea(r.shape), 0);
  const h = strokeOutline([0, 0, 1, 100, 0, 1], 5, 0.02);
  const v = strokeOutline([50, -50, 1, 50, 50, 1], 5, 0.02);

  it("un trait plein devient son contour : aire ≈ capsule", () => {
    expect(multiArea(h)).toBeCloseTo(100 * 10 + Math.PI * 25, -1);
  });
  it("même couleur : une seule région, sans double comptage", () => {
    let m = paintFlat([], h, red, 1, "normal", white);
    m = paintFlat(m, v, red, 1, "normal", white);
    expect(m).toHaveLength(1);
    expect(area(m)).toBeLessThan(multiArea(h) + multiArea(v) - 90);
  });
  it("couleur opaque par-dessus : ce qui est recouvert disparaît, les régions restent disjointes", () => {
    let m = paintFlat([], h, red, 1, "normal", white);
    m = paintFlat(m, v, blue, 1, "normal", white);
    // Le bleu coupe le rouge en deux morceaux disjoints (une région par morceau d'un seul tenant).
    expect(m.map((r) => r.color).sort()).toEqual(["#0000ff", "#ff0000", "#ff0000"]);
    expect(area(m)).toBeCloseTo(multiArea(h) + multiArea(v) - 100, -1);
    // Le rouge a perdu le carré du croisement.
    expect(area(m.filter((r) => r.color === "#ff0000"))).toBeCloseTo(multiArea(h) - 100, -1);
  });
  it("trait recouvert entièrement : il disparaît", () => {
    let m = paintFlat([], strokeOutline([40, 0, 1, 60, 0, 1], 3, 0.02), red, 1, "normal", white);
    m = paintFlat(m, h, blue, 1, "normal", white);
    expect(m).toHaveLength(1);
    expect(m[0].color).toBe("#0000ff");
  });
  it("produit : le croisement devient une vraie couleur", () => {
    let m = paintFlat([], h, parseColor("#ffff00")!, 1, "normal", white);
    m = paintFlat(m, v, parseColor("#00ffff")!, 1, "multiply", white);
    // Jaune × cyan = vert au croisement ; cyan × blanc = cyan ailleurs (deux bras) ; le jaune coupé en deux.
    expect([...new Set(m.map((r) => r.color))].sort()).toEqual(["#00ff00", "#00ffff", "#ffff00"]);
    expect(m.filter((r) => r.color === "#00ff00")).toHaveLength(1);
    expect(m.every((r) => !r.blend)).toBe(true);
  });
  it("fond inconnu : le mode est gardé hors des régions", () => {
    const m = paintFlat([], h, red, 1, "multiply", { known: false });
    expect(m[0].blend).toBe("multiply");
  });
  it("gomme : un vrai trou, pas la forme entière", () => {
    let m = paintFlat([], h, red, 1, "normal", white);
    const before = area(m);
    m = eraseFlat(m, v);
    // Le trait coupé en travers : deux morceaux, l'aire du croisement en moins.
    expect(m).toHaveLength(2);
    expect(area(m)).toBeCloseTo(before - 100, -1);
    expect(flatBBox(m).w).toBeGreaterThan(100);
    // Un coup de gomme au milieu d'un trait épais : un trou dans une seule région.
    const thick = paintFlat([], strokeOutline([0, 0, 1, 100, 0, 1], 20, 0.05), red, 1, "normal", white);
    const holed = eraseFlat(thick, strokeOutline([50, 0, 1], 4, 0.02));
    expect(holed).toHaveLength(1);
    expect(holed[0].shape[0].length).toBe(2);
  });
  it("gomme qui couvre tout : plus rien", () => {
    const m = eraseFlat(paintFlat([], strokeOutline([0, 0, 1, 10, 0, 1], 2, 0.02), red, 1, "normal", white), strokeOutline([-20, 0, 1, 30, 0, 1], 10, 0.05));
    expect(m).toHaveLength(0);
  });
  it("un trait qui retraverse sa propre couleur la rejoint en une seule région", () => {
    // Jaune, puis deux traits cyan (produit) qui se rejoignent en bas en traversant le jaune deux fois.
    let m = paintFlat([], strokeOutline([0, 0, 1, 100, 0, 1], 10, 0.02), parseColor("#ffff00")!, 1, "normal", white);
    m = paintFlat(m, strokeOutline([30, -40, 1, 30, 40, 1], 5, 0.02), parseColor("#00ffff")!, 1, "multiply", white);
    m = paintFlat(m, strokeOutline([30, 40, 1, 60, 40, 1, 60, -40, 1], 5, 0.02), parseColor("#00ffff")!, 1, "multiply", white);
    // Cyan : le U du bas (un seul tenant) et les deux bras du haut, séparés par le jaune.
    expect(m.filter((r) => r.color === "#00ffff")).toHaveLength(3);
    expect(m.filter((r) => r.color === "#00ff00")).toHaveLength(2);
  });
  it("traits au hasard : aucune paire de régions de même couleur qui se touchent, aucune aiguille", async () => {
    const { boolean } = await import("../vector");
    const cols = ["#ff0000", "#0000ff", "#00aa00", "#ffff00"].map((c) => parseColor(c)!);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    let m: import("./flat").Region[] = [];
    for (let s = 0; s < 40; s++) {
      const pts: number[] = [];
      let x = rnd() * 200, y = rnd() * 200;
      for (let k = 0; k < 6; k++) { x += (rnd() - 0.5) * 80; y += (rnd() - 0.5) * 80; pts.push(x, y, 1); }
      const sh = strokeOutline(pts, 3 + rnd() * 15, 0.05);
      m = rnd() < 0.1 ? eraseFlat(m, sh) : paintFlat(m, sh, cols[Math.floor(rnd() * 4)], 1, s % 2 ? "multiply" : "normal", white);
    }
    let touching = 0;
    for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
      if (m[i].color !== m[j].color) continue;
      try { if (boolean("union", m[i].shape, m[j].shape).length < 2) touching++; } catch { /* sommets dégénérés : ignoré */ }
    }
    expect(touching).toBe(0);
    expect(m.filter((r) => multiArea(r.shape) < 0.05).length).toBe(0);
  });
  it("à toute échelle du monde", () => {
    for (const k of [1e-6, 1e6]) {
      const a = strokeOutline([0, 0, 1, 100 * k, 0, 1], 5 * k, 0.02 * k), b = strokeOutline([50 * k, -50 * k, 1, 50 * k, 50 * k, 1], 5 * k, 0.02 * k);
      const m = eraseFlat(paintFlat(paintFlat([], a, red, 1, "normal", white), b, blue, 1, "normal", white), strokeOutline([0, 0, 1, 0, 1 * k, 1], 2 * k, 0.01 * k));
      expect(new Set(m.map((r) => r.color)).size).toBe(2);
      expect(area(m) / (k * k)).toBeGreaterThan(1500);
    }
  });
});

describe("historique : remplacement d'un bloc", () => {
  it("replace : une étape d'annulation", () => {
    const d = new Doc();
    const a = stroke([[0, 0]]), b = stroke([[5, 5]]);
    d.add(a); d.add(b);
    const flat = { ...stroke([[1, 1]]), pts: [], flat: [] };
    d.replace([flat]);
    expect(d.strokes).toEqual([flat]);
    d.undo();
    expect(d.strokes).toEqual([a, b]);
    d.redo();
    expect(d.strokes).toEqual([flat]);
  });
});

describe("export SVG : aplats et gomme", async () => {
  const { paintFlat } = await import("./flat");
  const { strokeOutline } = await import("./merge");
  const { parseColor } = await import("./flat-color");
  it("une carte = un chemin par couleur ; une gomme = un masque", () => {
    // Fond transparent : le bleu à 50 % reste translucide (sur un fond connu, il deviendrait une couleur opaque).
    const white = { known: true as const, color: null };
    let m = paintFlat([], strokeOutline([0, 0, 1, 100, 0, 1], 5, 0.05), parseColor("#ff0000")!, 1, "normal", white);
    m = paintFlat(m, strokeOutline([50, -50, 1, 50, 50, 1], 5, 0.05), parseColor("#0000ff")!, 0.5, "normal", white);
    const flatItem = { ...stroke([[0, 0]]), pts: [], flat: m, bbox: { x: -10, y: -60, w: 120, h: 120 } };
    const soft = stroke([[0, 20], [100, 20]], brush(10, { hardness: 0.3 }));
    const mask = { ...stroke([[0, 0]]), pts: [], mask: strokeOutline([20, -10, 1, 20, 30, 1], 3, 0.05), bbox: { x: 17, y: -13, w: 6, h: 46 } };
    const svg = exportSvg([flatItem, soft, mask]);
    expect((svg.match(/fill-rule="evenodd"/g) ?? []).length).toBe(m.length + 1);
    expect(svg).toContain('<mask id="m1"');
    expect(svg).toContain('mask="url(#m1)"');
    expect(svg).toMatch(/fill-opacity="/);
    // Régions opaques : bord scellé par un trait fin de même couleur ; la translucide n'en a pas (double alpha).
    expect(svg).toMatch(/fill="#ff0000" fill-rule="evenodd" stroke="#ff0000"[^>]*vector-effect="non-scaling-stroke"/);
    expect(svg).not.toMatch(/fill-opacity="[^"]*" fill-rule="evenodd" stroke=/);
  });
});

describe("sélection d'aplats et recoloration", async () => {
  const { strokeOutline } = await import("./merge");
  const { paintFlat, recolorFlat, deleteFlat } = await import("./flat");
  const { parseColor } = await import("./flat-color");
  const { regionAt, similarRegions, selectionInfo, colorDistance, touching } = await import("./select");
  const { multiArea } = await import("../vector");
  const white = { known: true as const, color: parseColor("#ffffff") };
  const red = parseColor("#ff0000")!, blue = parseColor("#0000ff")!, green = parseColor("#00aa00")!;
  // Rouge horizontal coupé en deux par un bleu vertical ; un rouge isolé plus loin ; un vert qui touche le bleu.
  let m = paintFlat([], strokeOutline([0, 0, 1, 100, 0, 1], 5, 0.02), red, 1, "normal", white);
  m = paintFlat(m, strokeOutline([50, -50, 1, 50, 50, 1], 5, 0.02), blue, 1, "normal", white);
  m = paintFlat(m, strokeOutline([0, 100, 1, 40, 100, 1], 5, 0.02), red, 1, "normal", white);
  m = paintFlat(m, strokeOutline([50, 50, 1, 90, 50, 1], 5, 0.02), green, 1, "normal", white);
  const map = { ...stroke([[0, 0]]), pts: [], flat: m, bbox: { x: -10, y: -60, w: 120, h: 170 } };
  const at = (x: number, y: number) => regionAt([map], x, y, 0.5);

  it("clic : la région visible sous le point", () => {
    expect(at(20, 0)?.color).toBe("#ff0000");
    expect(at(50, 20)?.color).toBe("#0000ff");
    expect(at(20, 50)).toBeNull();
    // Un trou de gomme ou un trait non aplati par-dessus : rien à sélectionner.
    const hole = { ...stroke([[0, 0]]), pts: [], mask: strokeOutline([20, -10, 1, 20, 10, 1], 3, 0.05), bbox: { x: 17, y: -13, w: 6, h: 26 } };
    expect(regionAt([map, hole], 20, 0, 0.5)).toBeNull();
    expect(regionAt([map, stroke([[10, 0], [30, 0]], brush(6, { hardness: 0.3 }))], 20, 0, 0.5)).toBeNull();
  });

  it("par couleur : tout le dessin, ou seulement ce qui touche", () => {
    const left = at(20, 0)!;
    expect(similarRegions([map], left, { tolerance: 0, contiguous: false }).map((r) => r.color)).toEqual(["#ff0000", "#ff0000", "#ff0000"]);
    // Les morceaux rouges ne se touchent pas (séparés par le bleu) : la sélection contiguë s'arrête au morceau cliqué.
    expect(similarRegions([map], left, { tolerance: 0, contiguous: true })).toEqual([left]);
    // Tolérance : le vert n'est pas proche du bleu ; un bleu à peine différent l'est.
    expect(colorDistance(blue, parseColor("#0000f8")!)).toBeLessThan(3);
    expect(colorDistance(blue, green)).toBeGreaterThan(30);
    expect(similarRegions([map], at(50, 20)!, { tolerance: 10, contiguous: false })).toHaveLength(1);
  });

  it("contigu avec tolérance : de proche en proche à travers les régions voisines", () => {
    const blueR = at(50, 20)!, greenR = at(70, 50)!;
    expect(touching(blueR, greenR, 1e-4)).toBe(true);
    expect(similarRegions([map], blueR, { tolerance: 100, contiguous: true })).toContain(greenR);
    expect(similarRegions([map], blueR, { tolerance: 100, contiguous: true })).not.toContain(at(20, 100));
  });

  it("recolorer : vraie couleur, ressoudée à la voisine de même couleur", () => {
    const blueR = at(50, 20)!;
    const { regions, fresh } = recolorFlat(m, new Set([blueR]), red);
    // Le bleu devenu rouge relie les deux moitiés du trait rouge : une seule région rouge (plus l'isolée).
    expect(regions.filter((r) => r.color === "#ff0000")).toHaveLength(2);
    expect(fresh).toHaveLength(1);
    expect(fresh[0].color).toBe("#ff0000");
    expect(multiArea(fresh[0].shape)).toBeGreaterThan(multiArea(blueR.shape));
    // Les régions non touchées gardent leur identité.
    expect(regions).toContain(at(20, 100));
    expect(regions).toContain(at(70, 50));
  });

  it("supprimer et décrire la sélection", () => {
    const reds = similarRegions([map], at(20, 0)!, { tolerance: 0, contiguous: false });
    const info = selectionInfo(reds);
    expect(info.count).toBe(3);
    expect(info.colors).toEqual(["#ff0000"]);
    expect(info.area).toBeGreaterThan(0);
    expect(info.bbox!.h).toBeGreaterThan(100);
    expect(deleteFlat(m, new Set(reds)).map((r) => r.color).sort()).toEqual(["#0000ff", "#00aa00"]);
    expect(selectionInfo([]).bbox).toBeNull();
  });
});
