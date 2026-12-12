/**
 * Aquarelle : l'image peinte en lavis transparents superposés sur papier blanc, du clair au foncé, comme on monte
 * une aquarelle par glacis. Le papier reste visible là où l'image est claire (réserves).
 *
 * - Toile simulée en mode Produit (multiply) : un lavis ne fait qu'assombrir ce qui est dessous, comme un pigment
 *   transparent. Chaque trait est rejoué en Produit, à pleine opacité, avec pour couleur le facteur de
 *   transmission du lavis (blanc = sans effet) : la transparence est dans la couleur, le trait peut rester net.
 * - Quatre couches de lavis emboîtées, de plus en plus petites et foncées : chacune descend la toile jusqu'à sa
 *   valeur (50 %, 55 %, 82 % d'assombrissement, puis tout), et seulement là où la cible lissée à l'échelle de la
 *   couche, et la cible nette (pas de halo), sont plus sombres que la toile ; le papier reste en réserve dans les
 *   clairs.
 * - Lavis de fond : larges bandes horizontales de ton voisin (ciel, sol), un peu plus foncées en descendant ; n'y
 *   entrent que les pixels de teinte proche de la bande (le sujet n'est pas grisé par le fond).
 * - Couches suivantes : palette (k-moyennes sur la couleur visée), filtre de majorité, composantes connexes, puis
 *   fusion des zones voisines de couleur proche (pas de mosaïque sur une photo) ; couleur d'une flaque prise canal
 *   par canal du côté clair de la zone (deux teintes réunies ne se grisent pas).
 * - Chaque flaque est remplie par un seul geste en serpentin (rangées jointes dans la zone, segments droits) d'un
 *   pinceau rond : la couleur ne s'accumule pas dans un même trait ; deux flaques mouillées voisines se recouvrent
 *   chacune à moitié au bord. Dégradé dans la flaque : un second passage doux sur la part qui demande plus de
 *   foncé (le pigment s'accumule d'un côté).
 * - Premières couches « mouillé sur mouillé » : pinceau doux, bords fondus, quelques auréoles dans les grandes
 *   flaques. Couches suivantes « mouillé sur sec » : bord net et, par endroits seulement (flaques foncées), bord de
 *   flaque assombri.
 * - Granulation discrète : des grains de pigment dispersés le long de quelques grands lavis.
 * - En fin de peinture, petit pinceau : traits fins et effilés sur les arêtes de l'image d'origine, là où il manque
 *   du foncé ; puis rehauts : les petites taches claires (phares, reflets) couvertes par les lavis reçoivent une
 *   touche couvrante de leur couleur.
 *
 * Papier `background` (défaut #fbf8f1). Sujet (masque) : `garder` peint tout, détails et dernières couches au
 * sujet ; `simplifier` peint le fond d'après sa version adoucie, en lavis mouillés seulement ; `retirer` ne peint
 * que le sujet, sur une sous-couche de papier qui épouse la silhouette (le reste est transparent), avec des pinceaux à
 * l'échelle du sujet.
 *
 * Quelques centaines à quelques milliers de traits ; export SVG compris (les traits nets sont des tracés, les doux
 * des empreintes). Algorithme propre au projet, déterministe (graine). Fonction pure, navigateur et Node.
 */
import { kuwaharaAniso, prepareCost, prepareImage } from "./prefilter";
import { blurImg, finish, hex, PlanProgress, rng, toFloat, type Img, type PainterlyOptions, type PainterlyResult, type PaintHooks, type PaintSource } from "./painterly";
import { edgeChains, paperTiles } from "./hatch";
import { silhouette, simplifyBackground, subjectFirst, subjectOf } from "./subject";

/** Papier par défaut (blanc chaud). */
export const AQUARELLE_PAPER = "#fbf8f1";

/** Pointe carrée (papier). */
const SQUARE = "M0,0 L100,0 L100,100 L0,100 Z";

type Layer = {
  name: string;
  /** Lissage de la cible et rayon du pinceau, en fraction du côté. */
  sigma: number; radius: number;
  /** Valeur atteinte par la couche (assombrissement par rapport au papier, 0..1) : la toile n'est pas descendue plus bas. */
  level: number;
  /** Mouillé (doux, fleurs) ou sec (net, bord assombri). */
  wet: boolean;
  /** Couche de structure (tout le cadre, même en `garder`) ; couche fine (sujet seul en `simplifier`). */
  structure: boolean; fine: boolean;
  /** Lavis de fond : bandes horizontales de ton voisin (ciel, sol) plutôt que zones de couleur. */
  band?: boolean;
};

const LAYERS: Layer[] = [
  { name: "lavis de fond", sigma: 1 / 20, radius: 1 / 14, level: 0.5, wet: true, structure: true, fine: false, band: true },
  { name: "lavis moyen", sigma: 1 / 48, radius: 1 / 28, level: 0.55, wet: true, structure: true, fine: false },
  { name: "lavis foncé", sigma: 1 / 110, radius: 1 / 60, level: 0.82, wet: false, structure: false, fine: false },
  { name: "accents", sigma: 1 / 260, radius: 1 / 150, level: 1, wet: false, structure: false, fine: true },
];

/** Écart de deux couleurs : en clarté (tolérée large) et en teinte (stricte), la plus forte des deux rapportée. */
const toneGap = (r0: number, g0: number, b0: number, U: number[], lumTol: number, chromaTol: number) => {
  const l0 = 0.299 * r0 + 0.587 * g0 + 0.114 * b0, l1 = 0.299 * U[0] + 0.587 * U[1] + 0.114 * U[2];
  const dc = Math.max(Math.abs(r0 - l0 - U[0] + l1), Math.abs(g0 - l0 - U[1] + l1), Math.abs(b0 - l0 - U[2] + l1));
  return Math.max(Math.abs(l0 - l1) / lumTol, dc / chromaTol);
};
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

/** Image réduite de moitié (moyenne 2 × 2). */
function half(im: Img): Img {
  const w = Math.max(1, im.w >> 1), h = Math.max(1, im.h >> 1);
  const o: Img = { w, h, r: new Float32Array(w * h), g: new Float32Array(w * h), b: new Float32Array(w * h) };
  for (const c of ["r", "g", "b"] as const) {
    const s = im[c], d = o[c];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const x0 = 2 * x, y0 = 2 * y, x1 = Math.min(im.w - 1, x0 + 1), y1 = Math.min(im.h - 1, y0 + 1);
      d[y * w + x] = (s[y0 * im.w + x0] + s[y0 * im.w + x1] + s[y1 * im.w + x0] + s[y1 * im.w + x1]) / 4;
    }
  }
  return o;
}

/** Agrandissement bilinéaire vers `w` × `h`. */
function upscale(im: Img, w: number, h: number): Img {
  const o: Img = { w, h, r: new Float32Array(w * h), g: new Float32Array(w * h), b: new Float32Array(w * h) };
  const sx = im.w / w, sy = im.h / h;
  for (let y = 0; y < h; y++) {
    const fy = Math.min(im.h - 1, Math.max(0, (y + 0.5) * sy - 0.5)), y0 = Math.floor(fy), y1 = Math.min(im.h - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < w; x++) {
      const fx = Math.min(im.w - 1, Math.max(0, (x + 0.5) * sx - 0.5)), x0 = Math.floor(fx), x1 = Math.min(im.w - 1, x0 + 1), tx = fx - x0;
      for (const c of ["r", "g", "b"] as const) {
        const s = im[c];
        const a = s[y0 * im.w + x0] + (s[y0 * im.w + x1] - s[y0 * im.w + x0]) * tx;
        const b = s[y1 * im.w + x0] + (s[y1 * im.w + x1] - s[y1 * im.w + x0]) * tx;
        o[c][y * w + x] = a + (b - a) * ty;
      }
    }
  }
  return o;
}

/**
 * Préparation des lavis : avec `prepare` à `auto`, Kuwahara anisotrope calculé à demi-résolution puis agrandi
 * (les lavis sont larges, seize fois moins de calcul) ; un autre filtre demandé passe par `prepareImage`.
 */
function washImage(raw: Img, opts: PainterlyOptions, tick?: (f: number) => void): Img {
  if (opts.prepare && opts.prepare !== "auto") return prepareImage(raw, opts, tick);
  if (Math.max(raw.w, raw.h) < 160) return raw;
  const force = clamp01(opts.prepareForce ?? 0.4);
  const r = (Math.max(raw.w, raw.h) / 360) * (2 + 4 * force) * 0.5;
  return upscale(kuwaharaAniso(half(raw), r, 8, tick), raw.w, raw.h);
}
const washCost = (w: number, h: number, opts: PainterlyOptions) => {
  if (opts.prepare && opts.prepare !== "auto") return prepareCost(w, h, opts);
  const r = (Math.max(w, h) / 360) * (2 + 4 * clamp01(opts.prepareForce ?? 0.4)) * 0.5;
  return (w * h) / 4 * (160 + 17.9 * Math.max(2, r) ** 2) + 12 * w * h;
};

function parseHex(s: string | undefined): [number, number, number] | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s ?? "");
  return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : null;
}

/** Couverture d'un trait (segments `pts` [x, y, p…] en px d'analyse, rayon `R` × (0,2 + 0,8 p) si `pressure`). */
class Coverage {
  readonly cov: Float32Array;
  private mark: Int32Array;
  private id = 0;
  touched: number[] = [];
  constructor(private w: number, private h: number) {
    this.cov = new Float32Array(w * h);
    this.mark = new Int32Array(w * h).fill(-1);
  }

  /** Empreintes réunies (maximum, pas d'accumulation dans un même trait) ; `touched` : pixels couverts. */
  stroke(pts: number[], R: number, hard: number, pressure: boolean): number[] {
    const { w, h } = this;
    const id = ++this.id;
    this.touched = [];
    const n = pts.length / 3;
    for (let s = 0; s < n; s++) {
      const ax = pts[s * 3], ay = pts[s * 3 + 1], ap = pts[s * 3 + 2];
      const last = s + 1 >= n;
      if (!last || n === 1) {
        const bx = last ? ax : pts[s * 3 + 3], by = last ? ay : pts[s * 3 + 4], bp = last ? ap : pts[s * 3 + 5];
        const rA = pressure ? R * (0.2 + 0.8 * ap) : R, rB = pressure ? R * (0.2 + 0.8 * bp) : R;
        const rm = Math.max(rA, rB);
        const X0 = Math.max(0, Math.floor(Math.min(ax, bx) - rm - 1)), X1 = Math.min(w - 1, Math.ceil(Math.max(ax, bx) + rm + 1));
        const Y0 = Math.max(0, Math.floor(Math.min(ay, by) - rm - 1)), Y1 = Math.min(h - 1, Math.ceil(Math.max(ay, by) + rm + 1));
        const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
        for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
          let t = L2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / L2 : 0;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const rr = Math.max(0.5, rA + (rB - rA) * t);
          const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
          // Bord anticrénelé d'un demi-pixel, puis profil de dureté.
          let a: number;
          if (hard >= 0.999) a = clamp01(rr + 0.5 - d);
          else { const q = d / rr; a = q <= hard ? 1 : q >= 1 ? 0 : (1 - q) / (1 - hard); }
          if (a <= 0) continue;
          const i = y * w + x;
          if (this.mark[i] !== id) { this.mark[i] = id; this.cov[i] = 0; this.touched.push(i); }
          if (a > this.cov[i]) this.cov[i] = a;
        }
      }
    }
    return this.touched;
  }
}

/** Distance (chanfrein) de chaque pixel étiqueté au bord de sa zone (le cadre ne compte pas). */
function zoneDistance(lab: Int32Array, w: number, h: number): Float32Array {
  const N = w * h, d = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (lab[i] < 0) { d[i] = 0; continue; }
    const x = i % w, y = (i - x) / w, k = lab[i];
    const edge = (x > 0 && lab[i - 1] !== k) || (x < w - 1 && lab[i + 1] !== k) || (y > 0 && lab[i - w] !== k) || (y < h - 1 && lab[i + w] !== k);
    d[i] = edge ? 0.5 : 1e6;
  }
  const D2 = Math.SQRT2;
  const relax = (i: number, j: number, c: number) => { if (lab[j] === lab[i] && d[j] + c < d[i]) d[i] = d[j] + c; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (lab[i] < 0) continue;
    if (x > 0) relax(i, i - 1, 1);
    if (y > 0) { relax(i, i - w, 1); if (x > 0) relax(i, i - w - 1, D2); if (x < w - 1) relax(i, i - w + 1, D2); }
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (lab[i] < 0) continue;
    if (x < w - 1) relax(i, i + 1, 1);
    if (y < h - 1) { relax(i, i + w, 1); if (x < w - 1) relax(i, i + w + 1, D2); if (x > 0) relax(i, i + w - 1, D2); }
  }
  return d;
}


/** Palette (k-moyennes déterministes) des couleurs de la région : départ aux quantiles de clarté. */
function palette(r: Float32Array, g: Float32Array, b: Float32Array, reg: Uint8Array, N: number, k: number, rand: () => number): [number, number, number][] {
  const idx: number[] = [];
  for (let i = 0; i < N; i++) if (reg[i]) idx.push(i);
  if (!idx.length) return [[1, 1, 1]];
  // Échantillon borné (pas régulier) : même résultat, coût tenu.
  const stepS = Math.max(1, Math.floor(idx.length / 6000));
  const smp: number[] = [];
  for (let q = Math.floor(rand() * stepS); q < idx.length; q += stepS) smp.push(idx[q]);
  smp.sort((u, v) => lum(r[u], g[u], b[u]) - lum(r[v], g[v], b[v]));
  const kk = Math.max(1, Math.min(k, smp.length));
  const c: [number, number, number][] = [];
  for (let q = 0; q < kk; q++) { const i = smp[Math.floor(((q + 0.5) / kk) * smp.length)]; c.push([r[i], g[i], b[i]]); }
  for (let it = 0; it < 6; it++) {
    const acc = c.map(() => [0, 0, 0, 0]);
    for (const i of smp) {
      let best = 0, bd = Infinity;
      for (let q = 0; q < kk; q++) { const d = (r[i] - c[q][0]) ** 2 + (g[i] - c[q][1]) ** 2 + (b[i] - c[q][2]) ** 2; if (d < bd) { bd = d; best = q; } }
      const a = acc[best]; a[0] += r[i]; a[1] += g[i]; a[2] += b[i]; a[3]++;
    }
    for (let q = 0; q < kk; q++) if (acc[q][3]) c[q] = [acc[q][0] / acc[q][3], acc[q][1] / acc[q][3], acc[q][2] / acc[q][3]];
  }
  return c;
}

/** Filtre de majorité des étiquettes (−1 = dehors) sur une fenêtre de rayon `rad` ; `ok(i)` : pixels permis. */
function majority(lab: Int32Array, w: number, h: number, k: number, rad: number, ok: (i: number) => boolean): Int32Array {
  const N = w * h, out = new Int32Array(N).fill(-1);
  const best = new Float32Array(N).fill(-1);
  const tmp = new Float32Array(N), cnt = new Float32Array(N);
  for (let c = -1; c < k; c++) {
    // Boîte séparable (sommes glissantes).
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -rad; x <= rad; x++) if (x >= 0 && x < w && lab[y * w + x] === c) s++;
      for (let x = 0; x < w; x++) {
        tmp[y * w + x] = s;
        const xo = x - rad, xi = x + rad + 1;
        if (xo >= 0 && lab[y * w + xo] === c) s--;
        if (xi < w && lab[y * w + xi] === c) s++;
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -rad; y <= rad; y++) if (y >= 0 && y < h) s += tmp[y * w + x];
      for (let y = 0; y < h; y++) {
        cnt[y * w + x] = s;
        const yo = y - rad, yi = y + rad + 1;
        if (yo >= 0) s -= tmp[yo * w + x];
        if (yi < h) s += tmp[yi * w + x];
      }
    }
    for (let i = 0; i < N; i++) if (cnt[i] > best[i]) { best[i] = cnt[i]; out[i] = c; }
  }
  for (let i = 0; i < N; i++) if (!ok(i)) out[i] = -1;
  return out;
}

type Zone = { k: number; px: number[]; F: [number, number, number]; deep: number; maxD: number; need: number; x0: number; y0: number; x1: number; y1: number };

export function watercolorImage(src: PaintSource, opts: PainterlyOptions = {}, hooks: PaintHooks = {}): PainterlyResult {
  hooks.progress?.(0);
  const detail = clamp01(opts.detail ?? 0.6);
  const raw = toFloat(src, Math.max(48, Math.min(1200, opts.maxSide ?? 360)));
  const { w, h } = raw;
  const N = w * h;
  const side = Math.max(w, h);
  const scale = (opts.frame ?? 1000) / side;
  const rand = rng(opts.seed ?? 7);
  const maxStrokes = Math.max(1, Math.min(20000, opts.maxStrokes ?? 4000));
  const paper = parseHex(opts.background) ?? parseHex(AQUARELLE_PAPER)!;

  const blurC = (sigma: number) => N * (sigma < 0.3 ? 0.5 : 1.3 * (2 * Math.ceil(sigma * 2.5) + 1) + 1);
  const plan = [washCost(w, h, opts), blurC(side / 400) + 10 * N];
  for (const L of LAYERS) plan.push(blurC(L.sigma * side * 0.6) + 12 * N, 30 * N, 14 * N);
  plan.push(45 * N, 10 * N);
  const prog = new PlanProgress(hooks.progress, plan);

  // ---------------------------------------------------------------- image, sujet, cible
  prog.next();
  let im: Img = washImage(raw, opts, prog.f);
  const subj = subjectOf(opts, w, h);
  const retire = subj?.mode === "retirer";
  const simplify = subj?.mode === "simplifier";
  let bgOnly: Img | null = null;
  if (simplify) ({ im, bg: bgOnly } = simplifyBackground(im, subj!, side / 30));
  // Échelle des pinceaux : le cadre, ou le sujet seul quand il est détouré (il est peint à sa taille, pas à celle
  // de la photo : un petit sujet garde ses phares et ses vitres).
  let S = side;
  if (retire) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < N; i++) if (subj!.inside(i)) { const x = i % w, y = (i - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 >= x0) S = Math.max(side * 0.3, Math.min(side, Math.max(x1 - x0 + 1, y1 - y0 + 1) * 1.15));
  }
  prog.next();
  // Cible : couleurs un peu désaturées et éclaircies (l'aquarelle ne monte pas jusqu'au noir), sur le papier.
  const target = (src: Img): Img => {
    const r = new Float32Array(N), g = new Float32Array(N), b = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      // Tons hauts : les clairs montent vers le papier (réserves), les foncés restent ; puis un peu de désaturation.
      const m = lum(src.r[i], src.g[i], src.b[i]), k = m > 1e-3 ? (1 - Math.pow(1 - m, 1.25)) / m : 1;
      const des = (v: number) => clamp01(1 - (1 - (m + (v - m) * 0.82) * k) * 0.93);
      r[i] = des(src.r[i]) * paper[0]; g[i] = des(src.g[i]) * paper[1]; b[i] = des(src.b[i]) * paper[2];
    }
    return { w, h, r, g, b };
  };
  const T = blurImg(target(im), Math.max(0.5, S / 400));
  const Tbg = bgOnly ? target(bgOnly) : null;

  // ---------------------------------------------------------------- toile simulée et jeu de gestes
  const cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  cr.fill(paper[0]); cg.fill(paper[1]); cb.fill(paper[2]);
  const out: Record<string, unknown>[] = [];
  let held: Record<string, unknown> = {};
  const emit = (brush: Record<string, unknown>, pts: number[], curve = true) => {
    const st: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(brush)) if (held[k] !== v) st[k] = v;
    held = { ...held, ...brush };
    if (!curve) st.curve = false;
    st.pts = pts;
    out.push(st);
  };
  const common = {
    reset: true, tool: "paint", blend: "normal", angle: 0, angleFollow: false, angleJitter: 0, scatter: 0, roundness: 1, spacing: 0.15,
    pressure: false, sizeJitter: 0, tremble: 0, flatten: false,
  };
  const layersInfo: { radius: number; strokes: number; name: string }[] = [];
  const r1 = (v: number) => Math.round(v * scale * 10) / 10;
  const P3 = (pts: number[]) => { const o: number[] = []; for (let k = 0; k < pts.length; k += 3) o.push(r1(pts[k]), r1(pts[k + 1]), Math.round(pts[k + 2] * 100) / 100); return o; };
  const paperHex = hex(paper[0], paper[1], paper[2]);
  if (subj && retire) {
    // Sujet seul : pas de papier autour, une sous-couche de papier qui épouse la silhouette.
    cr.fill(-1); cg.fill(-1); cb.fill(-1);
    let n = 0;
    for (const d of silhouette(subj, side, () => paper)) {
      const X0 = Math.max(0, Math.floor(d.x - d.R)), X1 = Math.min(w - 1, Math.ceil(d.x + d.R)), Y0 = Math.max(0, Math.floor(d.y - d.R)), Y1 = Math.min(h - 1, Math.ceil(d.y + d.R));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const q = Math.hypot(x - d.x, y - d.y) / d.R;
        const a = q <= d.hard ? 1 : q >= 1 ? 0 : (1 - q) / (1 - d.hard);
        const i = y * w + x;
        if (cr[i] < 0) { if (a >= 0.5) { cr[i] = paper[0]; cg[i] = paper[1]; cb[i] = paper[2]; } continue; }
        cr[i] += (paper[0] - cr[i]) * a; cg[i] += (paper[1] - cg[i]) * a; cb[i] += (paper[2] - cb[i]) * a;
      }
      emit({ ...(n ? {} : common), tip: "", color: paperHex, size: Math.max(1, Math.round(2 * d.R * scale)), hardness: d.hard, opacity: 1 }, P3([d.x, d.y, 1]));
      n++;
    }
    layersInfo.push({ radius: Math.round((side / 22) * scale), strokes: n, name: "silhouette" });
  } else {
    // Papier : quelques tuiles jointives (pointe carrée, une empreinte chacune) qui couvrent le cadre.
    const tiles = paperTiles(w, h, scale);
    tiles.forEach((t, n) => emit({ ...(n ? {} : common), tip: SQUARE, color: paperHex, size: t.size, roundness: t.roundness, angle: t.angle, hardness: 1, opacity: 1 }, [t.x, t.y, 1]));
    layersInfo.push({ radius: Math.round(Math.max(...tiles.map((t) => t.size))), strokes: tiles.length, name: "papier" });
  }
  const inSubj = (i: number) => !subj || subj.inside(i);
  /** Peut-on peindre ce pixel dans cette couche ? */
  const allowed = (i: number, L: Layer) => {
    if (!subj) return true;
    if (retire) return subj.inside(i);
    if (simplify && L.fine) return subj.inside(i);
    return true;
  };

  const covr = new Coverage(w, h);
  /** Pose un trait en Produit (couleur = facteur de transmission). */
  const multiply = (touched: number[], F: [number, number, number]) => {
    const cov = covr.cov;
    for (const i of touched) {
      if (cr[i] < 0) continue;
      const a = cov[i];
      cr[i] *= 1 - a * (1 - F[0]); cg[i] *= 1 - a * (1 - F[1]); cb[i] *= 1 - a * (1 - F[2]);
    }
  };
  /** Pose un trait en Écran. */
  const screen = (touched: number[], S: [number, number, number]) => {
    const cov = covr.cov;
    for (const i of touched) {
      if (cr[i] < 0) continue;
      const a = cov[i];
      cr[i] += a * S[0] * (1 - cr[i]); cg[i] += a * S[1] * (1 - cg[i]); cb[i] += a * S[2] * (1 - cb[i]);
    }
  };
  const left = () => maxStrokes - out.length;
  const powF = (F: [number, number, number], k: number): [number, number, number] => [Math.pow(F[0], k), Math.pow(F[1], k), Math.pow(F[2], k)];

  let blooms = 0;
  const maxBlooms = Math.round(2 + 4 * detail);
  const granCandidates: { zone: Zone; rows: number[][]; Rb: number; layer: number }[] = [];
  const nBloom = { n: 0 }, edgeCount = { n: 0 };

  for (let li = 0; li < LAYERS.length; li++) {
    const L = LAYERS[li];
    const R = Math.max(0.8, S * L.radius * (li >= 3 ? 1.25 - 0.5 * detail : 1));
    // ------------------------------------------------ reste à assombrir
    prog.next();
    const ref = blurImg(T, Math.max(0.5, S * L.sigma), prog.f);
    const refBg = Tbg && !L.fine ? blurImg(Tbg, Math.max(0.5, side * L.sigma * 1.6)) : null;
    const gr = new Float32Array(N), gg = new Float32Array(N), gb = new Float32Array(N);
    // Couleur visée (pour découper les zones : le lavis clair écrase les écarts de teinte, la cible les garde).
    const ur = new Float32Array(N), ug = new Float32Array(N), ub = new Float32Array(N);
    const reg = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      if (cr[i] < 0 || !allowed(i, L)) continue;
      const src = refBg && !subj!.inside(i) ? refBg : ref;
      const fr = clamp01(src.r[i] / Math.max(1e-3, cr[i])), fg = clamp01(src.g[i] / Math.max(1e-3, cg[i])), fb = clamp01(src.b[i] / Math.max(1e-3, cb[i]));
      // Clarté de la cible et de la toile, rapportées au papier ; la couche descend jusqu'à sa valeur, pas plus.
      const t = Math.max(1e-3, lum(src.r[i] / paper[0], src.g[i] / paper[1], src.b[i] / paper[2]));
      const c = Math.max(1e-3, lum(cr[i] / paper[0], cg[i] / paper[1], cb[i] / paper[2]));
      if (c - t < 0.045) continue;
      // Pas de halo : la cible nette doit, elle aussi, demander du foncé ici (le flou ne déborde pas sur le papier).
      if (c - Math.max(1e-3, lum(T.r[i] / paper[0], T.g[i] / paper[1], T.b[i] / paper[2])) < 0.045) continue;
      const t2 = Math.max(t, 1 - L.level);
      if (c - t2 < 0.025) continue;
      const al = clamp01(Math.log(t2 / c) / Math.log(t / c));
      reg[i] = 1;
      gr[i] = Math.pow(fr, al); gg[i] = Math.pow(fg, al); gb[i] = Math.pow(fb, al);
      ur[i] = src.r[i] / paper[0]; ug[i] = src.g[i] / paper[1]; ub[i] = src.b[i] / paper[2];
    }
    // ------------------------------------------------ zones : palette de la couche, filtre de majorité, composantes
    prog.next();
    const pal = palette(ur, ug, ub, reg, N, Math.round(L.wet ? 4 + 2 * detail : 3 + 3 * detail), rand);
    let lab: Int32Array = new Int32Array(N).fill(-1);
    for (let i = 0; i < N; i++) if (reg[i]) {
      let best = 0, bd = Infinity;
      for (let c = 0; c < pal.length; c++) {
        const d = (ur[i] - pal[c][0]) ** 2 + (ug[i] - pal[c][1]) ** 2 + (ub[i] - pal[c][2]) ** 2;
        if (d < bd) { bd = d; best = c; }
      }
      lab[i] = best;
    }
    // Majorité sur une fenêtre à l'échelle du pinceau (le dehors compte comme une couleur) : des flaques franches,
    // sans déborder de la région (pas de halo).
    lab = majority(lab, w, h, pal.length, Math.max(1, Math.round(R * 0.9)), (i) => reg[i] === 1);
    if (L.band) {
      // Bandes : rangées de ton moyen voisin, réunies de haut en bas (au moins un pinceau et demi de haut).
      const rowC: ([number, number, number] | null)[] = [];
      for (let y = 0; y < h; y++) {
        let a0 = 0, a1 = 0, a2 = 0, n = 0;
        for (let x = 0; x < w; x++) { const i = y * w + x; if (reg[i]) { a0 += ur[i]; a1 += ug[i]; a2 += ub[i]; n++; } }
        rowC.push(n > w * 0.05 ? [a0 / n, a1 / n, a2 / n] : null);
      }
      const bandOf = new Int32Array(h);
      let nb = 0, acc = [0, 0, 0], an = 0, y0 = 0;
      for (let y = 0; y < h; y++) {
        const c = rowC[y];
        if (c && an && y - y0 >= R * 1.2 && Math.max(Math.abs(c[0] - acc[0] / an), Math.abs(c[1] - acc[1] / an), Math.abs(c[2] - acc[2] / an)) > 0.035) { nb++; acc = [0, 0, 0]; an = 0; y0 = y; }
        if (c) { acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; an++; }
        bandOf[y] = nb;
      }
      nb++;
      // Teinte de la bande, canal par canal du côté clair (quantile) ; le lavis contourne ce qu'il foncerait trop.
      const qs: number[][][] = Array.from({ length: nb }, () => [[], [], []]);
      for (let i = 0; i < N; i++) if (reg[i]) { const b = bandOf[(i - (i % w)) / w]; qs[b][0].push(gr[i]); qs[b][1].push(gg[i]); qs[b][2].push(gb[i]); }
      // Couleur visée médiane de la bande : n'y entrent que les pixels proches (le ciel, le sol ; pas le sujet).
      const um: number[][][] = Array.from({ length: nb }, () => [[], [], []]);
      for (let i = 0; i < N; i++) if (reg[i]) { const b = bandOf[(i - (i % w)) / w]; um[b][0].push(ur[i]); um[b][1].push(ug[i]); um[b][2].push(ub[i]); }
      const BU = um.map((v) => v[0].length ? v.map((a) => { a.sort((u, t) => u - t); return a[Math.floor(0.5 * a.length)]; }) : [1, 1, 1]);
      const BF = qs.map((v) => v[0].length ? v.map((a) => { a.sort((u, t) => u - t); return a[Math.min(a.length - 1, Math.floor(0.8 * a.length))]; }) : [1, 1, 1]);
      lab = new Int32Array(N).fill(-1);
      for (let i = 0; i < N; i++) {
        if (!reg[i]) continue;
        const F = BF[bandOf[(i - (i % w)) / w]];
        if (Math.max(gr[i] - F[0], gg[i] - F[1], gb[i] - F[2]) > 0.07) continue;
        const U = BU[bandOf[(i - (i % w)) / w]];
        if (toneGap(ur[i], ug[i], ub[i], U, 0.18, 0.05) > 1) continue;
        lab[i] = bandOf[(i - (i % w)) / w];
      }
      // Majorité : les trous de la texture se referment (le lavis passe dessus), sauf là où il foncerait franchement trop.
      lab = majority(lab, w, h, nb, Math.max(1, Math.round(R * 0.8)), (i) => {
        if (!reg[i]) return false;
        const F = BF[bandOf[(i - (i % w)) / w]];
        const U = BU[bandOf[(i - (i % w)) / w]];
        return Math.max(gr[i] - F[0], gg[i] - F[1], gb[i] - F[2]) <= 0.1 && toneGap(ur[i], ug[i], ub[i], U, 0.22, 0.06) <= 1;
      });
    }
    const zones: Zone[] = [];
    const minArea = Math.max(4, R * R * (L.wet ? 1.5 : 2.5));
    const comp = new Int32Array(N).fill(-1);
    const stack: number[] = [];
    for (let s = 0; s < N; s++) {
      if (lab[s] < 0 || comp[s] >= 0) continue;
      const k = zones.length;
      const z: Zone = { k, px: [], F: [0, 0, 0], deep: s, maxD: 0, need: 0, x0: w, y0: h, x1: -1, y1: -1 };
      const c0 = lab[s], side0 = inSubj(s);
      comp[s] = k; stack.push(s);
      while (stack.length) {
        const i = stack.pop()!;
        z.px.push(i);
        const x = i % w, y = (i - x) / w;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
          if (j < 0 || lab[j] !== c0 || comp[j] >= 0) continue;
          if (subj && subj.mode !== "garder" && inSubj(j) !== side0) continue;
          comp[j] = k; stack.push(j);
        }
      }
      zones.push(z);
    }
    // Fusion des zones voisines de couleur proche (une photo se découpe en mille plaques de même ton : un seul
    // lavis les couvre), et des petites zones dans leur voisine la plus proche ; ce qui reste petit est laissé
    // (la couche suivante, plus fine, le reprend).
    const nz = zones.length;
    const sum = new Float64Array(nz * 4);
    for (let i = 0; i < N; i++) { const k = comp[i]; if (k < 0 || !reg[i]) continue; sum[k * 4] += ur[i]; sum[k * 4 + 1] += ug[i]; sum[k * 4 + 2] += ub[i]; sum[k * 4 + 3]++; }
    const size = new Float64Array(nz);
    zones.forEach((z, k) => { size[k] = z.px.length; });
    const root = new Int32Array(nz);
    for (let k = 0; k < nz; k++) root[k] = k;
    const find = (k: number): number => { while (root[k] !== k) { root[k] = root[root[k]]; k = root[k]; } return k; };
    const pairs = new Map<number, number>();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, a0 = comp[i];
      if (a0 < 0) continue;
      for (const j of [x < w - 1 ? i + 1 : -1, y < h - 1 ? i + w : -1]) {
        const b0 = j < 0 ? -1 : comp[j];
        if (b0 < 0 || b0 === a0) continue;
        const lo = Math.min(a0, b0), hi = Math.max(a0, b0);
        pairs.set(lo * nz + hi, (pairs.get(lo * nz + hi) ?? 0) + 1);
      }
    }
    const colorGap = (a0: number, b0: number) => {
      const na = Math.max(1, sum[a0 * 4 + 3]), nb = Math.max(1, sum[b0 * 4 + 3]);
      let d = 0;
      for (let c = 0; c < 3; c++) d = Math.max(d, Math.abs(sum[a0 * 4 + c] / na - sum[b0 * 4 + c] / nb));
      return d;
    };
    const tol = L.wet ? 0.08 : 0.06;
    const edges = [...pairs.keys()].map((key) => { const a0 = Math.floor(key / nz), b0 = key % nz; return { a0, b0, d: colorGap(a0, b0) }; }).sort((u, v) => u.d - v.d);
    const unite = (a0: number, b0: number) => {
      root[b0] = a0; size[a0] += size[b0];
      for (let c = 0; c < 4; c++) sum[a0 * 4 + c] += sum[b0 * 4 + c];
    };
    for (const pass of [0, 1]) for (const e of edges) {
      const a0 = find(e.a0), b0 = find(e.b0);
      if (a0 === b0) continue;
      const small = Math.min(size[a0], size[b0]) < minArea;
      // Les bandes du lavis de fond restent distinctes (lavis dégradé du haut vers le bas).
      if (pass === 0 ? L.band || colorGap(a0, b0) >= tol : !small || colorGap(a0, b0) >= tol * 2.5) continue;
      if (size[a0] >= size[b0]) unite(a0, b0); else unite(b0, a0);
    }
    const merged: Zone[] = [];
    const idx = new Int32Array(nz).fill(-1);
    for (let i = 0; i < N; i++) {
      if (comp[i] < 0) { lab[i] = -1; continue; }
      const r0 = find(comp[i]);
      if (size[r0] < minArea) { lab[i] = -1; continue; }
      if (idx[r0] < 0) { idx[r0] = merged.length; merged.push({ k: merged.length, px: [], F: [0, 0, 0], deep: i, maxD: 0, need: 0, x0: w, y0: h, x1: -1, y1: -1 }); }
      lab[i] = idx[r0];
      merged[idx[r0]].px.push(i);
    }
    const dist = zoneDistance(lab, w, h);
    let kept = merged;
    const q = (v: number[], f: number) => { v.sort((u, t) => u - t); return v[Math.min(v.length - 1, Math.floor(f * v.length))]; };
    for (const z of kept) {
      const vr: number[] = [], vg: number[] = [], vb: number[] = [];
      let need = 0;
      for (const i of z.px) {
        if (reg[i]) { vr.push(gr[i]); vg.push(gg[i]); vb.push(gb[i]); need += 1 - lum(gr[i], gg[i], gb[i]); }
        if (dist[i] > z.maxD) { z.maxD = dist[i]; z.deep = i; }
        const x = i % w, y = (i - x) / w;
        if (x < z.x0) z.x0 = x; if (x > z.x1) z.x1 = x; if (y < z.y0) z.y0 = y; if (y > z.y1) z.y1 = y;
      }
      // Couleur de la flaque, canal par canal du côté clair de la zone (quantile) : une flaque qui réunit deux
      // teintes ne grise pas la plus claire (le pêche d'un ventre sous un lavis bleu-vert) ; la couche suivante
      // complète. Un peu plus désaturée dans les lavis clairs.
      const qf = L.band ? 0.8 : 0.68;
      const F: [number, number, number] = vr.length ? [q(vr, qf), q(vg, qf), q(vb, qf)] : [1, 1, 1];
      const m = lum(F[0], F[1], F[2]), ds = L.wet ? 0.85 : 0.95;
      z.F = [clamp01(m + (F[0] - m) * ds), clamp01(m + (F[1] - m) * ds), clamp01(m + (F[2] - m) * ds)];
      z.need = need;
    }
    // Sujet d'abord (au-delà des couches de structure) ; ordre de pose : bandes du haut vers le bas.
    if (subj) kept = subjectFirst(subj, kept, (z) => z.deep, L.structure, L.fine, (z) => z.need);
    const band = S / 6;
    kept.sort((a, b) => Math.floor(a.y0 / band) - Math.floor(b.y0 / band) || a.x0 - b.x0);

    // ------------------------------------------------ flaques : serpentins
    prog.next();
    const hard = L.wet ? 0.55 + 0.1 * li : 1;
    const owner = new Int32Array(N).fill(-1);
    const startLen = out.length;
    for (const z of kept) {
      if (left() <= 0) break;
      // Liseré (le reste d'une flaque voisine, le long de son bord) : pas un trait, il ferait un contour.
      if (z.maxD < R * (L.wet ? 0.5 : 0.25)) continue;
      // Ruban long et mince (le bord resté clair d'un lavis voisin) : laissé clair, les détails reprennent les vrais traits.
      if (z.px.length > 30 * z.maxD * z.maxD && z.maxD < R) continue;
      // Pinceau petit devant la flaque (sa forme est tenue) ; un trait net reste un seul tracé quel que soit le nombre de rangées.
      const Rb = L.wet ? Math.max(0.7, Math.min(R * 0.7, z.maxD * 0.55)) : Math.max(0.7, Math.min(R * 0.6, z.maxD * 0.45));
      const paintRows = (Rr: number, sel: (i: number) => boolean): number[][] => {
        // Mouillé : deux flaques voisines se recouvrent chacune à moitié au bord (pas de liseré plus foncé).
        const thr = Rr * (hard < 1 ? 1 - 0.5 * (1 - hard) : 0.9);
        const step = Math.max(1, Rr * (hard < 1 ? 0.5 : 0.6));
        const rows: { y: number; runs: [number, number, boolean][] }[] = [];
        for (let yy = z.y0 + Math.min(step * 0.5, (z.y1 - z.y0) / 2) + (rand() - 0.5) * step * 0.3; yy <= z.y1 + 0.01; yy += step) {
          const y = Math.min(z.y1, Math.max(z.y0, Math.round(yy)));
          const runs: [number, number, boolean][] = [];
          let s = -1;
          for (let x = z.x0; x <= z.x1 + 1; x++) {
            const i = y * w + x;
            const ok = x <= z.x1 && lab[i] === z.k && dist[i] >= thr && sel(i);
            if (ok && s < 0) s = x;
            else if (!ok && s >= 0) { runs.push([s, x - 1, false]); s = -1; }
          }
          if (runs.length) rows.push({ y, runs });
        }
        const strokes: number[][] = [];
        const okAt = (x: number, y: number) => {
          const i = Math.round(y) * w + Math.round(x);
          return lab[i] === z.k && dist[i] >= thr * 0.5;
        };
        for (let ri = 0; ri < rows.length; ri++) for (const run of rows[ri].runs) {
          if (run[2]) continue;
          run[2] = true;
          const pts: number[] = [];
          const jit = () => (rand() - 0.5) * Rr * 0.3;
          let dir = 1, cur = run, y = rows[ri].y;
          pts.push(cur[0] + Math.abs(jit()) * 0.5, y + jit() * 0.5, 1, cur[1] - Math.abs(jit()) * 0.5, y + jit() * 0.5, 1);
          if (pts[3] < pts[0]) pts[3] = pts[0];
          for (let rj = ri + 1; rj < rows.length; rj++) {
            if (rows[rj].y - y > Rr * 1.6) break;
            const endX = dir > 0 ? cur[1] : cur[0];
            // Rangée suivante : le bout le plus proche d'une suite qui chevauche, puis on la parcourt jusqu'à l'autre bout.
            let best: [number, number, boolean] | null = null, bd = Infinity, bEnd: 0 | 1 = 0;
            for (const nr of rows[rj].runs) {
              if (nr[2] || nr[1] < cur[0] - Rr * 0.5 || nr[0] > cur[1] + Rr * 0.5) continue;
              for (const e of [0, 1] as const) { const d = Math.abs(nr[e] - endX); if (d < bd) { bd = d; best = nr; bEnd = e; } }
            }
            if (!best || bd > Rr * 1.5) break;
            const enter = best[bEnd], ny = rows[rj].y;
            let ok = true;
            for (let q = 1; q < 4 && ok; q++) ok = okAt(endX + ((enter - endX) * q) / 4, y + ((ny - y) * q) / 4);
            if (!ok) break;
            best[2] = true;
            dir = bEnd === 0 ? 1 : -1; cur = best; y = ny;
            const a = dir > 0 ? cur[0] : cur[1], b = dir > 0 ? cur[1] : cur[0];
            pts.push(a, y + jit() * 0.5, 1, b + (dir > 0 ? -1 : 1) * Math.abs(jit()) * 0.5, y + jit() * 0.5, 1);
          }
          strokes.push(pts);
        }
        return joinPieces(strokes, Rr);
      };
      /**
       * Morceaux de serpentin réunis en un seul geste quand un chemin dans la flaque les relie (plus court chemin sur
       * la grille, à au moins un demi-pinceau du bord) : la couleur ne double pas là où deux morceaux se touchent.
       */
      const joinPieces = (pieces: number[][], Rr: number): number[][] => {
        if (pieces.length < 2) return pieces;
        const bw = z.x1 - z.x0 + 1, bh = z.y1 - z.y0 + 1;
        const free = (x: number, y: number) => { const i = y * w + x; return lab[i] === z.k && dist[i] >= Rr * 0.5; };
        const prev = new Int32Array(bw * bh);
        const path = (ax: number, ay: number, bx: number, by: number): number[] | null => {
          const sx = Math.round(ax), sy = Math.round(ay), tx = Math.round(bx), ty = Math.round(by);
          if (sx < z.x0 || sx > z.x1 || sy < z.y0 || sy > z.y1 || tx < z.x0 || tx > z.x1 || ty < z.y0 || ty > z.y1) return null;
          prev.fill(-1);
          const s0 = (sy - z.y0) * bw + (sx - z.x0), t0 = (ty - z.y0) * bw + (tx - z.x0);
          prev[s0] = s0;
          const q = [s0];
          for (let h0 = 0; h0 < q.length; h0++) {
            const c = q[h0];
            if (c === t0) break;
            const cx = c % bw, cy = (c - cx) / bw;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nx = cx + dx, ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= bw || ny >= bh) continue;
              const n = ny * bw + nx;
              if (prev[n] >= 0 || !free(nx + z.x0, ny + z.y0)) continue;
              prev[n] = c;
              q.push(n);
            }
          }
          if (prev[t0] < 0) return null;
          const cells: number[] = [];
          for (let c = t0; ; c = prev[c]) { cells.push(c); if (c === s0) break; }
          cells.reverse();
          // Points de passage espacés (pas plus d'un pinceau), bouts exclus.
          const out: number[] = [];
          const k = Math.max(1, Math.round(Rr * 0.7));
          for (let j = k; j < cells.length - 1; j += k) { const c = cells[j], cx = c % bw; out.push(cx + z.x0, (c - cx) / bw + z.y0, 1); }
          return out;
        };
        const left = pieces.slice(1);
        const out: number[][] = [];
        let cur = pieces[0].slice();
        while (left.length) {
          const ex = cur[cur.length - 3], ey = cur[cur.length - 2];
          let bi = -1, bd = Infinity, rev = false;
          left.forEach((p, j) => {
            const d0 = Math.hypot(p[0] - ex, p[1] - ey), d1 = Math.hypot(p[p.length - 3] - ex, p[p.length - 2] - ey);
            if (d0 < bd) { bd = d0; bi = j; rev = false; }
            if (d1 < bd) { bd = d1; bi = j; rev = true; }
          });
          let p = left.splice(bi, 1)[0];
          if (rev) { const r: number[] = []; for (let j = p.length - 3; j >= 0; j -= 3) r.push(p[j], p[j + 1], p[j + 2]); p = r; }
          const link = path(ex, ey, p[0], p[1]);
          if (link) cur.push(...link, ...p);
          else { out.push(cur); cur = p.slice(); }
        }
        out.push(cur);
        return out;
      };
      const emitFill = (pts: number[], Rr: number, F: [number, number, number] = z.F, hd = hard) => {
        if (left() <= 0) return;
        for (let k = 0; k < pts.length; k += 3) { pts[k] = Math.min(w - 0.5, Math.max(0.5, pts[k])); pts[k + 1] = Math.min(h - 0.5, Math.max(0.5, pts[k + 1])); }
        const touched = covr.stroke(pts, Rr, hd, false);
        multiply(touched, F);
        if (F === z.F) for (const i of touched) if (covr.cov[i] >= 0.5) owner[i] = z.k;
        emit({ tip: "", angle: 0, roundness: 1, blend: "multiply", color: hex(F[0], F[1], F[2]), size: Math.max(0.5, Math.round(2 * Rr * scale * 10) / 10), hardness: Math.round(hd * 100) / 100, opacity: 1, scatter: 0, sizeJitter: 0, spacing: 0.15 }, P3(pts), false);
      };
      const rows1 = paintRows(Rb, () => true);
      // Un point isolé (touche ronde) dans une flaque déjà peinte ferait une bulle : seuls les vrais gestes restent.
      const isDot = (pts: number[]) => pts.length <= 6 && Math.hypot(pts[3] - pts[0], pts[4] - pts[1]) < Rb * 1.2;
      let painted = 0;
      for (const pts of rows1) if (!painted || !isDot(pts)) { emitFill(pts, Rb); painted++; }
      // Dégradé dans la flaque : le pigment s'accumule du côté le plus sombre de la zone (un second passage doux,
      // de la même flaque, sur la part qui demande plus de foncé).
      if (painted && z.px.length > R * R * 4) {
        const Lz = lum(z.F[0], z.F[1], z.F[2]);
        let ar = 0, ag = 0, ab = 0, an = 0;
        const charge = new Set<number>();
        for (const i of z.px) if (reg[i] && lum(gr[i], gg[i], gb[i]) < Lz - 0.05) { charge.add(i); ar += gr[i]; ag += gg[i]; ab += gb[i]; an++; }
        if (an > R * R * 1.5) {
          const X: [number, number, number] = [clamp01(ar / an / Math.max(1e-3, z.F[0])), clamp01(ag / an / Math.max(1e-3, z.F[1])), clamp01(ab / an / Math.max(1e-3, z.F[2]))];
          const Rc = Math.max(0.7, Rb * 0.8);
          if (lum(X[0], X[1], X[2]) < 0.97) for (const pts of paintRows(Rc, (i) => charge.has(i))) if (!isDot(pts)) emitFill(pts, Rc, X, 0.3);
        }
      }
      if (rows1.length && li >= 1 && li <= 2 && z.px.length > R * R * 10 && lum(z.F[0], z.F[1], z.F[2]) < 0.9) granCandidates.push({ zone: z, rows: rows1, Rb, layer: li });
      // ------------------------------------------------ fleurs (mouillé sur mouillé)
      if (L.wet && blooms < maxBlooms && z.maxD > R * 1.5 && z.px.length > R * R * 8 && rand() < 0.3 && left() > 2 && (!subj || subj.mode === "garder" || subj.inside(z.deep))) {
        const cx = z.deep % w, cy = (z.deep - cx) / w;
        const rb = Math.min(z.maxD * 0.7, R * 1.3);
        // Cœur éclairci (Écran), puis bord de pigment irrégulier, plus sombre (Produit).
        const S: [number, number, number] = [0.32, 0.32, 0.3];
        screen(covr.stroke([cx, cy, 1], rb, 0.2, false), S);
        emit({ tip: "", angle: 0, roundness: 1, blend: "screen", color: hex(S[0], S[1], S[2]), size: Math.max(1, Math.round(2 * rb * scale * 10) / 10), hardness: 0.2, opacity: 1 }, P3([cx, cy, 1]));
        const ring: number[] = [];
        // Bord irrégulier : deux ondulations lentes et un peu de hasard, pas d'étoile.
        const ph = rand() * Math.PI * 2, ph2 = rand() * Math.PI * 2, l2 = 3 + Math.floor(rand() * 3);
        // Un arc (deux tiers à trois quarts du tour) : le pigment repoussé ne fait pas un anneau complet.
        const a0 = rand() * Math.PI * 2, span = Math.PI * (1.3 + 0.4 * rand());
        for (let q = 0; q <= 20; q++) {
          const t = a0 + (q / 20) * span;
          const rr = rb * (0.9 + 0.06 * Math.sin(2 * t + ph) + 0.035 * Math.sin(l2 * t + ph2) + (rand() - 0.5) * 0.03);
          ring.push(Math.min(w - 0.5, Math.max(0.5, cx + Math.cos(t) * rr)), Math.min(h - 0.5, Math.max(0.5, cy + Math.sin(t) * rr)), 1);
        }
        const E = powF(z.F, 0.25);
        const lw = Math.max(0.5, R * 0.06);
        multiply(covr.stroke(ring, lw, 0.4, false), E);
        emit({ tip: "", angle: 0, roundness: 1, blend: "multiply", color: hex(E[0], E[1], E[2]), size: Math.max(0.5, Math.round(2 * lw * scale * 10) / 10), hardness: 0.4, opacity: 1 }, P3(ring));
        blooms++;
        nBloom.n += 2;
      }
    }
    layersInfo.push({ radius: Math.round(R * scale * 10) / 10, strokes: out.length - startLen, name: L.name });

    // ------------------------------------------------ bord de flaque assombri (mouillé sur sec)
    if (!L.wet && left() > 0) {
      const Q = new Float32Array(N);
      for (let i = 0; i < N; i++) if (owner[i] >= 0) { const F = merged[owner[i]].F; Q[i] = 4 * (1 - lum(F[0], F[1], F[2])); }
      const chains = edgeChains(Q, w, h, 0.5, Math.max(3, R * 4), subj && subj.mode !== "garder" ? (i) => allowed(i, L) : null);
      const lw = Math.max(0.45, R * 0.09);
      const start = out.length;
      for (const ch of chains) {
        if (left() <= 0) break;
        // Flaque la plus foncée au bord : sa couleur, plus soutenue.
        let best = -1, bl = 2;
        for (let k = 0; k < ch.length; k += 2) {
          const x = Math.round(ch[k]), y = Math.round(ch[k + 1]);
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
            const o = owner[yy * w + xx];
            if (o < 0) continue;
            const F = merged[o].F, l = lum(F[0], F[1], F[2]);
            if (l < bl) { bl = l; best = o; }
          }
        }
        if (best < 0) continue;
        // Par endroits seulement : les flaques franches et foncées, un bord sur deux environ.
        if (bl > 0.7 || rand() < 0.45) continue;
        const E = powF(merged[best].F, 0.35);
        // Contour coupé en gestes de longueur bornée.
        const cut = S * (0.15 + 0.1 * rand());
        let pts: number[] = [ch[0], ch[1], 1], acc = 0;
        const flush = () => {
          if (pts.length < 6 || left() <= 0) return;
          multiply(covr.stroke(pts, lw, 1, false), E);
          emit({ tip: "", angle: 0, roundness: 1, blend: "multiply", color: hex(E[0], E[1], E[2]), size: Math.max(0.3, Math.round(2 * lw * scale * 100) / 100), hardness: 1, opacity: 1, scatter: 0, sizeJitter: 0 }, P3(pts));
        };
        for (let k = 2; k < ch.length; k += 2) {
          acc += Math.hypot(ch[k] - ch[k - 2], ch[k + 1] - ch[k - 1]);
          pts.push(ch[k], ch[k + 1], 1);
          if (acc >= cut && k < ch.length - 2) { flush(); pts = [ch[k], ch[k + 1], 1]; acc = 0; }
        }
        flush();
      }
      edgeCount.n += out.length - start;
    }
  }
  if (nBloom.n) layersInfo.push({ radius: 0, strokes: nBloom.n, name: "fleurs" });
  layersInfo.push({ radius: 0, strokes: edgeCount.n, name: "bords" });

  // ---------------------------------------------------------------- granulation
  prog.next();
  {
    const start = out.length;
    const maxGran = Math.round(3 + 6 * detail);
    granCandidates.sort((a, b) => b.zone.px.length - a.zone.px.length);
    for (const g of granCandidates.slice(0, maxGran)) {
      if (left() <= 0) break;
      const E = powF(g.zone.F, 0.8);
      const gs = Math.max(0.3, g.Rb * 0.07);
      // Le serpentin le plus long de la flaque, en grains dispersés (le rejeu les place au hasard de sa graine).
      const pts = g.rows.reduce((a, b) => (b.length > a.length ? b : a));
      emit({ tip: "", angle: 0, roundness: 1, blend: "multiply", color: hex(E[0], E[1], E[2]), size: Math.max(0.3, Math.round(2 * gs * scale * 100) / 100), hardness: 0.5, opacity: 1, scatter: 5, sizeJitter: 0.7, spacing: 0.9 }, P3(pts), false);
    }
    layersInfo.push({ radius: 0, strokes: out.length - start, name: "granulation" });
  }

  // ---------------------------------------------------------------- petit pinceau : détails nets
  prog.next();
  {
    const start = out.length;
    const Lc = new Float32Array(N);
    for (let i = 0; i < N; i++) Lc[i] = lum(raw.r[i], raw.g[i], raw.b[i]);
    const keep = subj && subj.mode !== "garder" ? subj.inside : null;
    const sm = blurImg({ w, h, r: Lc, g: Lc, b: Lc }, Math.max(0.7, S / 600)).r;
    let chains = edgeChains(sm, w, h, 0.86 - 0.1 * detail, Math.max(4, S / 100), keep);
    chains = chains.map((c) => ({ c, len: c.length })).sort((a, b) => b.len - a.len).map((o) => o.c);
    if (subj && subj.mode === "garder") chains = subjectFirst(subj, chains, (c) => Math.round(c[1]) * w + Math.round(c[0]), false, true);
    chains = chains.slice(0, Math.round(120 + 480 * detail));
    const lw = Math.max(0.45, S / 520) * (1.3 - 0.5 * detail);
    for (const ch of chains) {
      if (left() <= 0) break;
      // Couleur : ce qu'il manque de foncé le long de l'arête (le côté sombre de la cible).
      let fr = 0, fg = 0, fb = 0, n = 0;
      for (let k = 0; k < ch.length; k += 2) {
        let bi = -1, bl = 2;
        const x = Math.round(ch[k]), y = Math.round(ch[k + 1]);
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const i = yy * w + xx;
          if (cr[i] < 0) continue;
          const l = lum(T.r[i], T.g[i], T.b[i]);
          if (l < bl) { bl = l; bi = i; }
        }
        if (bi < 0) continue;
        fr += clamp01(T.r[bi] / Math.max(1e-3, cr[bi])); fg += clamp01(T.g[bi] / Math.max(1e-3, cg[bi])); fb += clamp01(T.b[bi] / Math.max(1e-3, cb[bi])); n++;
      }
      if (!n) continue;
      // Un peu plus soutenu que le manque mesuré : le trait de fin de peinture se lit.
      const F = powF([fr / n, fg / n, fb / n], 1.4);
      if (lum(F[0], F[1], F[2]) > 0.93) continue;
      // Trait effilé : pression basse aux bouts (un segment seul gagne un milieu, à pleine pression).
      if (ch.length === 4) ch.splice(2, 0, (ch[0] + ch[2]) / 2, (ch[1] + ch[3]) / 2);
      const pts: number[] = [];
      const m = ch.length / 2;
      for (let k = 0; k < ch.length; k += 2) {
        const t = m > 1 ? k / 2 / (m - 1) : 0.5;
        pts.push(ch[k], ch[k + 1], Math.round((0.3 + 0.7 * Math.sin(Math.PI * t)) * 100) / 100);
      }
      multiply(covr.stroke(pts, lw, 0.8, true), F);
      emit({ tip: "", angle: 0, roundness: 1, blend: "multiply", color: hex(F[0], F[1], F[2]), size: Math.max(0.3, Math.round(2 * lw * scale * 100) / 100), hardness: 0.8, opacity: 1, scatter: 0, sizeJitter: 0, spacing: 0.3, pressure: true }, P3(pts));
    }
    layersInfo.push({ radius: Math.round(lw * scale * 100) / 100, strokes: out.length - start, name: "détails" });
  }

  // ---------------------------------------------------------------- rehauts : hautes lumières rendues au papier
  {
    // Petites taches nettement plus claires que leur entourage (phares, reflets, éclat de l'œil) que les lavis ont
    // couvertes : une touche couvrante de la couleur claire de l'image, comme une réserve ou un rehaut de gouache.
    const start = out.length;
    const Lr = new Float32Array(N);
    for (let i = 0; i < N; i++) Lr[i] = lum(raw.r[i], raw.g[i], raw.b[i]);
    const fine = blurImg({ w, h, r: Lr, g: Lr, b: Lr }, 0.7).r;
    const around = blurImg({ w, h, r: Lr, g: Lr, b: Lr }, Math.max(2, S / 50)).r;
    const Traw = target(raw);
    const cand = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      if (cr[i] < 0 || (subj && subj.mode !== "garder" && !subj.inside(i))) continue;
      const tl = lum(Traw.r[i], Traw.g[i], Traw.b[i]);
      if (fine[i] > 0.75 && fine[i] - around[i] > 0.18 && tl - lum(cr[i], cg[i], cb[i]) > 0.1) cand[i] = 1;
    }
    const maxA = (S / 22) ** 2;
    const spots: { px: number[]; c: number }[] = [];
    const seen = new Uint8Array(N), st: number[] = [];
    for (let s0 = 0; s0 < N; s0++) {
      if (!cand[s0] || seen[s0]) continue;
      const px: number[] = [];
      seen[s0] = 1; st.push(s0);
      while (st.length) {
        const i = st.pop()!; px.push(i);
        const x = i % w, y = (i - x) / w;
        for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && cand[j] && !seen[j]) { seen[j] = 1; st.push(j); }
      }
      if (px.length < 3 || px.length > maxA) continue;
      let c = 0;
      for (const i of px) c += fine[i] - around[i];
      spots.push({ px, c: c / px.length * Math.sqrt(px.length) });
    }
    spots.sort((u, v) => v.c - u.c);
    for (const sp of spots.slice(0, Math.round(20 + 60 * detail))) {
      if (left() <= 0) break;
      // Axe principal de la tache : une touche ronde, ou un trait court le long d'un reflet allongé.
      let mx = 0, my = 0, ar = 0, ag = 0, ab = 0;
      for (const i of sp.px) { const x = i % w; mx += x; my += (i - x) / w; ar += Traw.r[i]; ag += Traw.g[i]; ab += Traw.b[i]; }
      const n = sp.px.length;
      mx /= n; my /= n;
      let sxx = 0, syy = 0, sxy = 0;
      for (const i of sp.px) { const x = i % w, y = (i - x) / w; sxx += (x - mx) ** 2; syy += (y - my) ** 2; sxy += (x - mx) * (y - my); }
      sxx /= n; syy /= n; sxy /= n;
      const tr = sxx + syy, dt = Math.sqrt(Math.max(0, (sxx - syy) ** 2 / 4 + sxy * sxy));
      const l1 = tr / 2 + dt, l2 = Math.max(0, tr / 2 - dt);
      const ang = 0.5 * Math.atan2(2 * sxy, sxx - syy);
      const rr0 = Math.max(0.6, Math.min(Math.sqrt(3 * l2) * 0.9, S / 60));
      const rr = rr0, half = Math.min(Math.sqrt(3 * l1), rr * 3);
      const C: [number, number, number] = [clamp01(ar / n), clamp01(ag / n), clamp01(ab / n)];
      const pts = half > rr * 1.5
        ? [mx - Math.cos(ang) * (half - rr), my - Math.sin(ang) * (half - rr), 0.6, mx, my, 1, mx + Math.cos(ang) * (half - rr), my + Math.sin(ang) * (half - rr), 0.6]
        : [mx, my, 1];
      const touched = covr.stroke(pts, rr, 0.6, pts.length > 3);
      for (const i of touched) {
        if (cr[i] < 0) continue;
        const a2 = covr.cov[i];
        cr[i] += (C[0] - cr[i]) * a2; cg[i] += (C[1] - cg[i]) * a2; cb[i] += (C[2] - cb[i]) * a2;
      }
      emit({ tip: "", angle: 0, roundness: 1, blend: "normal", color: hex(C[0], C[1], C[2]), size: Math.max(0.5, Math.round(2 * rr * scale * 10) / 10), hardness: 0.6, opacity: 1, scatter: 0, sizeJitter: 0, spacing: 0.15, pressure: pts.length > 3 }, P3(pts));
    }
    layersInfo.push({ radius: 0, strokes: out.length - start, name: "rehauts" });
  }
  hooks.progress?.(1);
  // Écart : toile et cible vues à l'échelle des lavis ; aperçu de la toile.
  const only = retire ? subj!.inside : null;
  const fix = (c: Float32Array, p: number) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = c[i] < 0 ? p : c[i]; return o; };
  const sig = Math.max(0.6, side / 200);
  const cv = blurImg({ w, h, r: fix(cr, paper[0]), g: fix(cg, paper[1]), b: fix(cb, paper[2]) }, sig);
  const { error } = finish(blurImg(T, sig), cv.r, cv.g, cv.b, only, false);
  const { preview } = finish(T, cr, cg, cb, only, opts.preview);
  return { width: Math.round(w * scale), height: Math.round(h * scale), strokes: out, error, layers: layersInfo, preview, subject: subj?.coverage };
}
