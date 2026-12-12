/**
 * Peinture d'une image en gestes de pinceau (« stroke-based rendering », d'après Hertzmann 1998, avec
 * raffinement sur l'erreur) : l'image est peinte du gros au fin. Pour chaque taille de pinceau, du plus grand
 * au plus petit, on compare la toile simulée à l'image floutée à l'échelle du pinceau ; là où l'écart dépasse
 * un seuil, un trait part du point le plus faux, prend la couleur de l'image et suit les formes (perpendiculaire
 * au gradient de clarté) jusqu'à ce que la couleur change. Les grandes touches posent les masses, les petites
 * les détails, seulement là où il en manque.
 *
 * Le résultat est un jeu de gestes (`gestures.ts`) que `sonic-sketch` rejoue avec ses vrais pinceaux.
 * Fonction pure (tableaux de pixels), utilisable dans le navigateur comme dans Node.
 */

export type PaintSource = { width: number; height: number; data: ArrayLike<number> };

import { prepareCost, prepareImage, type PrepareOptions } from "./prefilter";
import { silhouette, simplifyBackground, subjectFirst, subjectOf, type SubjectOptions } from "./subject";

export type PainterlyOptions = PrepareOptions & SubjectOptions & {
  /**
   * Manière de peindre : `realiste` (défaut de `sonic-painterly`, `illustrate.ts`) reconstruit l'image par touches
   * posées fondues (aérographe, glacis en Produit et Écran, dureté selon la netteté de l'image) ; `illustration`
   * (`illustrate.ts`) la construit en passes visibles avec les outils (pinceau plat, glacis, craie, contours,
   * reflets) ; `huile` (cette fonction) accumule des touches opaques du gros au fin ; `hachures` (`hatch.ts`)
   * dessine l'image en traits droits parallèles et croisés, comme une gravure ou un dessin à la plume ; `aquarelle`
   * (`aquarelle.ts`) la monte en lavis transparents superposés, du clair au foncé, sur papier blanc.
   */
  style?: "realiste" | "illustration" | "huile" | "hachures" | "aquarelle";
  /** Hachures : encre (#rrggbb, défaut sombre) ou `image` (couleur de l'image sous chaque trait, assombrie). */
  ink?: string;
  /** Hachures : la première couche suit les contours de l'image (défaut) ; faux : direction fixe `hatchAngle`. */
  hatchFollow?: boolean;
  /** Hachures : direction de la première couche, en degrés (0 horizontale, 45 montante ; défaut 45). */
  hatchAngle?: number;
  /** Point focal (coordonnées 0..1 de l'image, rayon relatif) : les détails et l'ajustement s'y concentrent. */
  focus?: { x: number; y: number; r?: number };
  /** Temps d'ajustement des touches posées, en ms (réaliste : 4000 par défaut ; 0 pour s'en passer). */
  optimizeMs?: number;
  /** Côté maximal de l'analyse (px), défaut 360 : plus grand = plus de détails et plus de traits. */
  maxSide?: number;
  /** Détail 0..1 (défaut 0.6) : pinceau le plus fin et seuil d'erreur. */
  detail?: number;
  /** Nombre de tailles de pinceau (défaut 6). */
  layers?: number;
  /** Seuil d'erreur moyen d'une cellule (0..1, défaut selon `detail`). */
  threshold?: number;
  /** Longueur maximale d'un trait, en pas de pinceau (défaut 10). */
  maxLength?: number;
  /** Inertie de la direction (0 : suit le gradient, 1 : droit ; défaut 0.5). */
  curvature?: number;
  /** Opacité des traits (défaut 0.92). */
  opacity?: number;
  /** Variation de couleur par trait (0..0.2, défaut 0.025) : la touche vibre comme une vraie peinture. */
  jitter?: number;
  /** Plafond de traits (défaut 12000). */
  maxStrokes?: number;
  /** Côté long du cadre des gestes (défaut 1000). */
  frame?: number;
  /** Graine du hasard. */
  seed?: number;
  /** Fond de départ (#rrggbb) ; défaut : couleur moyenne de l'image. */
  background?: string;
  /** Joindre l'aperçu de la toile simulée (RGBA, taille d'analyse) au résultat. */
  preview?: boolean;
};

export type PainterlyStroke = {
  color: string; size: number; hardness: number; opacity: number; pts: number[];
};

export type PainterlyResult = {
  width: number; height: number; strokes: Record<string, unknown>[];
  /** Erreur moyenne finale (0..1) de la toile simulée par rapport à l'image. */
  error: number;
  layers: { radius: number; strokes: number }[];
  /** Toile simulée (si `preview`) : RGBA à la taille d'analyse. */
  preview?: { width: number; height: number; data: Uint8ClampedArray };
  /** Part de l'image couverte par le sujet (masque) ; absent sans sujet. */
  subject?: number;
};

/** Suivi d'un calcul : `progress` reçoit l'avancement (0..1), sans effet sur le résultat. */
export type PaintHooks = { progress?: (p: number) => void };

export type Img = { w: number; h: number; r: Float32Array; g: Float32Array; b: Float32Array };

export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

/** Réduction (moyenne par boîte) à `maxSide`, en flottants 0..1. */
export function toFloat(src: PaintSource, maxSide: number): Img {
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  const w = Math.max(2, Math.round(src.width * k)), h = Math.max(2, Math.round(src.height * k));
  const r = new Float32Array(w * h), g = new Float32Array(w * h), b = new Float32Array(w * h);
  const n = new Float32Array(w * h);
  const d = src.data;
  for (let y = 0; y < src.height; y++) {
    const ty = Math.min(h - 1, Math.floor((y * h) / src.height));
    for (let x = 0; x < src.width; x++) {
      const tx = Math.min(w - 1, Math.floor((x * w) / src.width));
      const i = (y * src.width + x) * 4, t = ty * w + tx;
      const a = (d[i + 3] ?? 255) / 255;
      // Transparent : vu sur blanc.
      r[t] += (d[i] / 255) * a + (1 - a); g[t] += (d[i + 1] / 255) * a + (1 - a); b[t] += (d[i + 2] / 255) * a + (1 - a);
      n[t]++;
    }
  }
  for (let t = 0; t < w * h; t++) { const m = n[t] || 1; r[t] /= m; g[t] /= m; b[t] /= m; }
  return { w, h, r, g, b };
}

function blur1(src: Float32Array, w: number, h: number, sigma: number, tick?: (f: number) => void): Float32Array {
  if (sigma < 0.3) return src.slice();
  const rad = Math.ceil(sigma * 2.5);
  const k: number[] = [];
  let sum = 0;
  for (let i = -rad; i <= rad; i++) { const v = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(v); sum += v; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (tick && x === 0 && (y & 15) === 0) tick((0.5 * y) / h);
    let s = 0;
    for (let i = -rad; i <= rad; i++) s += src[y * w + Math.min(w - 1, Math.max(0, x + i))] * k[i + rad];
    tmp[y * w + x] = s;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (tick && x === 0 && (y & 15) === 0) tick(0.5 + (0.5 * y) / h);
    let s = 0;
    for (let i = -rad; i <= rad; i++) s += tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x] * k[i + rad];
    out[y * w + x] = s;
  }
  return out;
}

/** Flou gaussien des trois canaux ; `tick` (facultatif) reçoit l'avancement 0..1, sans effet sur le résultat. */
export function blurImg(im: Img, sigma: number, tick?: (f: number) => void): Img {
  const t = (c: number) => (tick ? (f: number) => tick((c + f) / 3) : undefined);
  return { w: im.w, h: im.h, r: blur1(im.r, im.w, im.h, sigma, t(0)), g: blur1(im.g, im.w, im.h, sigma, t(1)), b: blur1(im.b, im.w, im.h, sigma, t(2)) };
}

export const hex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");

/*
 * Avancement de `paintImage`, pondéré par le coût réel de chaque étape (mesuré sur une illustration de
 * 1000 × 1250 px, maxSide 1000, 7 couches, 20 000 traits ; unité ≈ 10 ns) :
 * - flou de la référence ∝ pixels × prises du noyau (2·⌈1,25·R⌉ + 1) : ~1,3 par pixel et par prise ; le flou
 *   des grosses couches est l'étape la plus longue (≈ 15 % du total pour la première, 8 % pour la deuxième) ;
 * - analyse de la grille ∝ pixels : ~12 par pixel (≈ 1 % par couche) ;
 * - pose des traits ∝ surface de la boîte de chaque trait × segments : ~3,8 par unité (≈ 10 % par couche).
 * Le coût des couches à venir est estimé : traits = cellules de la grille × part des cellules à peindre (qui baisse
 * d'une couche à la suivante, ~×0,65), dans la limite du budget de traits ; surface × segments par trait ≈ 14·R²
 * pour la première couche, puis ∝ R^1,5 depuis la dernière couche analysée (×2,5 après la première). Dès qu'une couche est analysée, le coût
 * exact de sa pose remplace l'estimation. L'avancement publié ne recule jamais.
 */
const COST = { tap: 1.3, scan: 12, cover: 3.8 };
/** Les traits de la première couche, souvent coupés par le cadre, sont plus courts que la loi en R^1,5 : ×2,5 ensuite. */
const FIRST_TO_NEXT = 2.5;

/**
 * Avancement pondéré par le coût : l'étape en cours (`stageCost`) et le travail qui reste après elle
 * (`stageFuture`), dans la même unité (≈ 10 ns de calcul). L'avancement publié ne recule jamais et n'atteint 1
 * qu'à la fin (publié par l'appelant).
 */
export class WorkProgress {
  protected done = 0;
  protected stageCost = 0;
  protected stageFuture = 0;
  private last = 0;
  /** Avancement d'où repart l'estimation après une révision (`rebase`). */
  private from = 0;

  constructor(private readonly report: ((p: number) => void) | undefined) {}

  /** Début d'une étape de coût `cost`, suivie de `future`. */
  protected begin(cost: number, future: number): void {
    this.done += this.stageCost;
    this.stageCost = cost;
    this.stageFuture = future;
    this.at(0);
  }

  /** Estimation révisée de l'étape en cours (à son début) et de la suite : l'avancement repart d'où il est, sans saut. */
  protected rebase(cost: number, future: number): void {
    this.from = this.last;
    this.done = 0;
    this.stageCost = cost;
    this.stageFuture = future;
  }

  /** Avancement `f` (0..1) dans l'étape en cours. */
  at(f: number): void {
    if (!this.report) return;
    const total = this.done + this.stageCost + this.stageFuture;
    const raw = total > 0 ? (this.done + this.stageCost * Math.min(1, Math.max(0, f))) / total : 0;
    const p = this.from + (1 - this.from) * raw;
    if (p > this.last && p < 1) { this.last = p; this.report(p); }
  }
}

/**
 * Avancement d'un calcul dont les étapes sont connues d'avance : `plan` donne le coût estimé de chacune, dans
 * l'ordre ; `next()` passe à la suivante, `at(f)` (ou `f`, à passer à `blurImg`) suit l'avancement dans l'étape.
 */
export class PlanProgress extends WorkProgress {
  private i = 0;
  private rest: number;
  readonly f = (f: number) => this.at(f);

  constructor(report: ((p: number) => void) | undefined, private readonly plan: number[]) {
    super(report);
    this.rest = plan.reduce((a, c) => a + c, 0);
  }

  /** Étape suivante du plan. */
  next(): void {
    const c = this.plan[this.i++] ?? 0;
    this.rest = Math.max(0, this.rest - c);
    this.begin(c, this.rest);
  }

  /** Coût de l'étape en cours, mieux connu à son début (l'avancement repart d'où il est). */
  revise(cost: number): void {
    this.rebase(cost, this.rest);
  }
}

class HuileProgress extends WorkProgress {
  /** Part des cellules à peindre de la dernière couche analysée. */
  private frac = 1;
  private fracAt = -1;
  /** Surface × segments par trait de la dernière couche analysée, et son rayon. */
  private wps = 0;
  private wpsR = 0;
  private budgetLeft: number;
  private plannedNow = 0;
  private emitCost: number | null = null;
  private readonly N: number;

  constructor(tick: ((p: number) => void) | undefined, private w: number, private h: number, private radii: number[], private steps: number[], private maxStrokes: number) {
    super(tick);
    this.N = w * h;
    this.budgetLeft = maxStrokes;
  }

  private blurCost(li: number): number {
    const sigma = Math.max(0.4, this.radii[li] * 0.5);
    return this.N * (2 * Math.ceil(sigma * 2.5) + 1) * COST.tap;
  }

  private cells(li: number): number {
    return Math.ceil(this.w / this.steps[li]) * Math.ceil(this.h / this.steps[li]);
  }

  /** Coût estimé de la pose de la couche `li` avec `budget` traits disponibles ; renvoie aussi les traits posés. */
  private emitGuess(li: number, budget: number): [number, number] {
    const frac = this.fracAt < 0 ? Math.pow(0.65, li) : this.frac * Math.pow(0.65, li - this.fracAt);
    const used = Math.min(Math.max(1, this.cells(li) * Math.min(1, frac)), budget);
    const R = this.radii[li];
    // Référence : la dernière couche analysée, ou, avant la première, ~14·R² pour la couche 0.
    const ref = this.wps ? this.wps : 14 * this.radii[0] * this.radii[0];
    const refAt = this.wps ? this.fracAt : 0;
    const refR = this.wps ? this.wpsR : this.radii[0];
    const wps = ref * Math.pow(R / refR, 1.5) * (refAt === 0 && li > 0 ? FIRST_TO_NEXT : 1);
    return [used * wps * COST.cover, used];
  }

  /** Coût restant après l'étape `stage` de la couche `li` (étapes suivantes de la couche, puis couches suivantes). */
  private future(li: number, stage: "blur" | "scan" | "emit"): number {
    let f = 0;
    let budget = this.budgetLeft;
    if (stage === "emit") budget -= this.plannedNow;
    else {
      if (stage === "blur") f += this.N * COST.scan;
      const [c, used] = this.emitGuess(li, budget);
      f += c;
      budget -= used;
    }
    for (let j = li + 1; j < this.radii.length && budget > 0; j++) {
      const [c, used] = this.emitGuess(j, budget);
      f += this.blurCost(j) + this.N * COST.scan + c;
      budget -= used;
    }
    return f;
  }

  /** Préparation de l'image (filtre), de coût `cost` (voir `prepareCost`), avant la première couche. */
  prepare(cost: number): void {
    this.begin(cost, this.blurCost(0) + this.future(0, "blur"));
  }

  /** Début d'une étape de la couche `li` (`placed` : traits déjà posés). */
  stage(li: number, stage: "blur" | "scan" | "emit", placed: number): void {
    this.budgetLeft = this.maxStrokes - placed;
    if (stage === "blur") this.emitCost = null;
    this.begin(stage === "blur" ? this.blurCost(li) : stage === "scan" ? this.N * COST.scan : this.emitCost ?? 0, this.future(li, stage));
  }

  /** Couche analysée : `candidates` traits possibles, `work` = surface × segments des traits qui seront posés. */
  scanned(li: number, candidates: number, work: number): void {
    const planned = Math.min(candidates, this.budgetLeft);
    this.plannedNow = planned;
    this.emitCost = work * COST.cover;
    this.frac = candidates / this.cells(li);
    this.fracAt = li;
    if (planned > 0) { this.wps = work / planned; this.wpsR = this.radii[li]; }
  }
}

/** Peint l'image en gestes. */
export function paintImage(src: PaintSource, opts: PainterlyOptions = {}, hooks: PaintHooks = {}): PainterlyResult {
  hooks.progress?.(0);
  const detail = Math.max(0, Math.min(1, opts.detail ?? 0.6));
  const raw = toFloat(src, Math.max(32, Math.min(1200, opts.maxSide ?? 360)));
  const { w, h } = raw;
  const N = w * h;
  const rand = rng(opts.seed ?? 7);
  const maxStrokes = Math.max(1, Math.min(20000, opts.maxStrokes ?? 12000));
  const opacity = Math.max(0.05, Math.min(1, opts.opacity ?? 0.92));
  const jitter = Math.max(0, Math.min(0.2, opts.jitter ?? 0.025));
  const fc = Math.max(0, Math.min(1, opts.curvature ?? 0.5));
  const maxLen = Math.max(1, Math.min(40, opts.maxLength ?? 10));
  const T = opts.threshold ?? 0.09 - 0.06 * detail;
  // Tailles de pinceau (rayons, px d'analyse), du plus grand au plus fin.
  const side = Math.max(w, h);
  const nLayers = Math.max(2, Math.min(9, opts.layers ?? 6));
  const rMax = side / 14, rMin = Math.max(0.9, 2.4 - 1.6 * detail);
  const radii: number[] = [];
  for (let i = 0; i < nLayers; i++) radii.push(rMax * Math.pow(rMin / rMax, i / (nLayers - 1)));
  const steps = radii.map((R) => Math.max(1, Math.round(R)));
  const prog = new HuileProgress(hooks.progress, w, h, radii, steps, maxStrokes);
  prog.prepare(prepareCost(w, h, { ...opts, style: "huile" }));
  let im = prepareImage(raw, { ...opts, style: "huile" }, (f) => prog.at(f));
  // Sujet (masque) : sans masque, rien ne change.
  const subj = subjectOf(opts, w, h);
  const retire = subj?.mode === "retirer";
  let bgOnly: Img | null = null;
  if (subj?.mode === "simplifier") ({ im, bg: bgOnly } = simplifyBackground(im, subj, side / 40));

  // Toile simulée : fond uni.
  const cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  let br = 0, bg = 0, bb = 0;
  for (let i = 0; i < N; i++) { br += im.r[i]; bg += im.g[i]; bb += im.b[i]; }
  br /= N; bg /= N; bb /= N;
  const bgm = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(opts.background ?? "");
  if (bgm) { br = parseInt(bgm[1], 16) / 255; bg = parseInt(bgm[2], 16) / 255; bb = parseInt(bgm[3], 16) / 255; }
  cr.fill(br); cg.fill(bg); cb.fill(bb);
  // Sujet seul : rien n'est encore peint (toile « vide », loin de toute couleur).
  if (retire) { cr.fill(-1); cg.fill(-1); cb.fill(-1); }

  const scale = (opts.frame ?? 1000) / side;
  const out: Record<string, unknown>[] = [];
  const layersInfo: { radius: number; strokes: number }[] = [];
  let held: Record<string, unknown> = {};
  const emit = (brush: Record<string, unknown>, pts: number[]) => {
    const s: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(brush)) if (held[k] !== v) s[k] = v;
    held = { ...held, ...brush };
    s.pts = pts;
    out.push(s);
  };
  // Réglages communs (pinceau rond, pression qui module la taille), donnés avec le premier trait (le fond).
  const common = { reset: true, tool: "paint", blend: "normal", tip: "", angle: 0, angleFollow: false, angleJitter: 0, scatter: 0, roundness: 1, spacing: 0.15, pressure: true, sizeJitter: 0, tremble: 0 };
  if (subj && retire) {
    // Sujet seul : pas de fond, une sous-couche opaque qui épouse la silhouette.
    const soft = blurImg(im, Math.max(0.5, side / 120));
    let first = true;
    for (const d of silhouette(subj, side, (i) => [soft.r[i], soft.g[i], soft.b[i]])) {
      const [r, g, b] = d.color;
      const X0 = Math.max(0, Math.floor(d.x - d.R)), X1 = Math.min(w - 1, Math.ceil(d.x + d.R)), Y0 = Math.max(0, Math.floor(d.y - d.R)), Y1 = Math.min(h - 1, Math.ceil(d.y + d.R));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const q = Math.hypot(x - d.x, y - d.y) / d.R;
        const a = q <= d.hard ? 1 : q >= 1 ? 0 : (1 - q) / (1 - d.hard);
        const i = y * w + x;
        cr[i] += (r - cr[i]) * a; cg[i] += (g - cg[i]) * a; cb[i] += (b - cb[i]) * a;
      }
      emit({ ...(first ? common : {}), color: hex(r, g, b), size: Math.max(1, Math.round(2 * d.R * scale)), hardness: d.hard, opacity: 1 },
        [Math.round(d.x * scale), Math.round(d.y * scale), 1]);
      first = false;
    }
  } else {
    const R = side / 6;
    let first = true;
    for (let y = R * 0.6; y < h + R * 0.6; y += R * 1.2) {
      emit({ ...(first ? common : {}), color: hex(br, bg, bb), size: Math.round(2 * R * scale), hardness: 0.5, opacity: 1 },
        [Math.round(-R * 0.3 * scale), Math.round(y * scale), 1, Math.round((w + R * 0.3) * scale), Math.round(y * scale), 1]);
      first = false;
    }
  }

  const coverage = (pts: number[], R: number, hard: number, x0: number, y0: number, x1: number, y1: number, fn: (i: number, a: number) => void) => {
    const segs = pts.length / 3;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let best = 0;
      for (let s = 0; s < segs; s++) {
        const ax = pts[s * 3], ay = pts[s * 3 + 1], ap = pts[s * 3 + 2];
        const bx = s + 1 < segs ? pts[s * 3 + 3] : ax, by = s + 1 < segs ? pts[s * 3 + 4] : ay, bp = s + 1 < segs ? pts[s * 3 + 5] : ap;
        const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
        let t = L2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / L2 : 0;
        t = Math.max(0, Math.min(1, t));
        const px = ax + dx * t, py = ay + dy * t, p = ap + (bp - ap) * t;
        const rr = R * (0.2 + 0.8 * p);
        const d = Math.hypot(x - px, y - py) / Math.max(0.5, rr);
        const a = d <= hard ? 1 : d >= 1 ? 0 : 1 - (d - hard) / (1 - hard);
        if (a > best) best = a;
        if (best >= 1) break;
      }
      if (best > 0) fn(y * w + x, best);
    }
  };

  for (let li = 0; li < radii.length && out.length < maxStrokes; li++) {
    const R = radii[li];
    prog.stage(li, "blur", out.length);
    const ref = blurImg(im, Math.max(0.4, R * 0.5), (f) => prog.at(f));
    prog.stage(li, "scan", out.length);
    // Gradient de clarté de la référence.
    const L = new Float32Array(N);
    for (let i = 0; i < N; i++) L[i] = 0.3 * ref.r[i] + 0.59 * ref.g[i] + 0.11 * ref.b[i];
    const at = (x: number, y: number) => Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)));
    const grad = (x: number, y: number): [number, number] => {
      const xi = Math.min(w - 2, Math.max(1, Math.round(x))), yi = Math.min(h - 2, Math.max(1, Math.round(y)));
      const g = (xx: number, yy: number) => L[yy * w + xx];
      const gx = (g(xi + 1, yi - 1) + 2 * g(xi + 1, yi) + g(xi + 1, yi + 1)) - (g(xi - 1, yi - 1) + 2 * g(xi - 1, yi) + g(xi - 1, yi + 1));
      const gy = (g(xi - 1, yi + 1) + 2 * g(xi, yi + 1) + g(xi + 1, yi + 1)) - (g(xi - 1, yi - 1) + 2 * g(xi, yi - 1) + g(xi + 1, yi - 1));
      return [gx, gy];
    };
    const diff = (i: number, r: number, g: number, b: number) => Math.hypot(ref.r[i] - r, ref.g[i] - g, ref.b[i] - b);
    const step = steps[li];
    const hard = Math.max(0.15, Math.min(0.85, 0.25 + 0.6 * (li / Math.max(1, radii.length - 1))));
    let layer: { pts: number[]; color: [number, number, number]; seed: number; R: number; hard: number; err: number }[] = [];
    for (let gy0 = 0; gy0 < h; gy0 += step) for (let gx0 = 0; gx0 < w; gx0 += step) {
      if (gx0 === 0 && (gy0 & 7) === 0) prog.at(gy0 / h);
      let sum = 0, cnt = 0, worst = -1, wi = 0;
      for (let y = gy0; y < Math.min(h, gy0 + step); y++) for (let x = gx0; x < Math.min(w, gx0 + step); x++) {
        const i = y * w + x;
        if (retire && !subj!.inside(i)) continue;
        const e = diff(i, cr[i], cg[i], cb[i]);
        sum += e; cnt++;
        if (e > worst) { worst = e; wi = i; }
      }
      if (!cnt || sum / cnt <= T) continue;
      // Trait : part du point le plus faux, suit les formes.
      let x = wi % w, y = Math.floor(wi / w);
      const i0 = at(x, y);
      const col: [number, number, number] = [ref.r[i0], ref.g[i0], ref.b[i0]];
      const pts = [x, y, 0.65];
      let dx = 0, dy = 0;
      for (let k = 1; k <= maxLen; k++) {
        const i = at(x, y);
        if (k > 1 && diff(i, cr[i], cg[i], cb[i]) < diff(i, col[0], col[1], col[2])) break;
        const [gx, gy] = grad(x, y);
        const gm = Math.hypot(gx, gy);
        if (gm < 1e-4) break;
        let nx = -gy / gm, ny = gx / gm;
        if (dx * nx + dy * ny < 0) { nx = -nx; ny = -ny; }
        if (k > 1) { nx = fc * dx + (1 - fc) * nx; ny = fc * dy + (1 - fc) * ny; const m = Math.hypot(nx, ny) || 1; nx /= m; ny /= m; }
        const xn = x + R * nx, yn = y + R * ny;
        if (xn < 0 || yn < 0 || xn > w - 1 || yn > h - 1) break;
        const j = at(xn, yn);
        // La couleur change franchement : le trait s'arrête au bord de la forme.
        if (diff(j, col[0], col[1], col[2]) > 0.18 + 0.1 * (1 - detail)) break;
        x = xn; y = yn; dx = nx; dy = ny;
        pts.push(x, y, 1);
      }
      pts[pts.length - 1] = pts.length > 3 ? 0.55 : 0.8;
      if (jitter > 0) { const j = (rand() - 0.5) * 2 * jitter; col[0] += j + (rand() - 0.5) * jitter; col[1] += j + (rand() - 0.5) * jitter; col[2] += j + (rand() - 0.5) * jitter; }
      layer.push({ pts, color: col, seed: wi, R, hard, err: sum / cnt });
    }
    // Ordre mélangé dans la couche, comme des touches posées à la main.
    for (let i = layer.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [layer[i], layer[j]] = [layer[j], layer[i]]; }
    if (subj) {
      // Budget et détail au sujet ; ses traits ne débordent pas sur le fond (sauf `garder`) ; fond doux en `simplifier`.
      layer = subjectFirst(subj, layer, (s) => s.seed, li < 2, R < side / 40, (s) => s.err).flatMap((s) => {
        if (!subj.inside(s.seed)) {
          if (!bgOnly) return [s];
          // Fond simplifié : touche douce, couleur du fond seul (même écart de couleur que la touche).
          const i = s.seed, bo = bgOnly;
          const color: [number, number, number] = [bo.r[i] + s.color[0] - ref.r[i], bo.g[i] + s.color[1] - ref.g[i], bo.b[i] + s.color[2] - ref.b[i]];
          return [{ ...s, color, hard: Math.max(0.1, s.hard * 0.5) }];
        }
        if (subj.mode === "garder") return [s];
        const f = subj.fit(s.pts, R);
        return f ? [{ ...s, pts: f.pts, R: R * f.scale }] : [];
      });
    }
    // Zone de chaque trait posé (le budget de traits peut couper la couche) : coût exact de la pose à venir.
    const planned = Math.min(layer.length, maxStrokes - out.length);
    const boxes = new Int32Array(planned * 4);
    let work = 0;
    for (let q = 0; q < planned; q++) {
      const s = layer[q];
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (let k = 0; k < s.pts.length; k += 3) { x0 = Math.min(x0, s.pts[k]); y0 = Math.min(y0, s.pts[k + 1]); x1 = Math.max(x1, s.pts[k]); y1 = Math.max(y1, s.pts[k + 1]); }
      const X0 = Math.max(0, Math.floor(x0 - s.R)), Y0 = Math.max(0, Math.floor(y0 - s.R)), X1 = Math.min(w - 1, Math.ceil(x1 + s.R)), Y1 = Math.min(h - 1, Math.ceil(y1 + s.R));
      boxes.set([X0, Y0, X1, Y1], q * 4);
      work += (X1 - X0 + 1) * (Y1 - Y0 + 1) * (s.pts.length / 3);
    }
    prog.scanned(li, layer.length, work);
    prog.stage(li, "emit", out.length);
    let n = 0, done = 0;
    for (const s of layer) {
      if (out.length >= maxStrokes) break;
      const X0 = boxes[n * 4], Y0 = boxes[n * 4 + 1], X1 = boxes[n * 4 + 2], Y1 = boxes[n * 4 + 3];
      if ((n & 15) === 0) prog.at(done / (work || 1));
      done += (X1 - X0 + 1) * (Y1 - Y0 + 1) * (s.pts.length / 3);
      const [r, g, b] = s.color;
      coverage(s.pts, s.R, s.hard, X0, Y0, X1, Y1, (i, a) => {
        const k = a * opacity;
        cr[i] += (r - cr[i]) * k; cg[i] += (g - cg[i]) * k; cb[i] += (b - cb[i]) * k;
      });
      const pts: number[] = [];
      for (let k = 0; k < s.pts.length; k += 3) pts.push(Math.round(s.pts[k] * scale), Math.round(s.pts[k + 1] * scale), Math.round(s.pts[k + 2] * 100) / 100);
      emit({ color: hex(r, g, b), size: Math.max(1, Math.round(2 * s.R * scale)), hardness: Math.round(s.hard * 100) / 100, opacity }, pts);
      n++;
    }
    layersInfo.push({ radius: Math.round(R * scale * 10) / 10, strokes: n });
  }
  hooks.progress?.(1);
  const { error, preview } = finish(im, cr, cg, cb, retire ? subj!.inside : null, opts.preview);
  return { width: Math.round(w * scale), height: Math.round(h * scale), strokes: out, error, layers: layersInfo, preview, subject: subj?.coverage };
}

/**
 * Écart moyen final (0..1) de la toile simulée à l'image et aperçu (si demandé). `only` : pixels comptés (sujet seul) ;
 * les autres sont transparents dans l'aperçu.
 */
export function finish(im: Img, cr: Float32Array, cg: Float32Array, cb: Float32Array, only: ((i: number) => boolean) | null, withPreview?: boolean): Pick<PainterlyResult, "error" | "preview"> {
  const N = im.w * im.h;
  let err = 0, n = 0;
  for (let i = 0; i < N; i++) {
    if (only && !only(i)) continue;
    err += Math.hypot(im.r[i] - cr[i], im.g[i] - cg[i], im.b[i] - cb[i]);
    n++;
  }
  let preview: PainterlyResult["preview"];
  if (withPreview) {
    const data = new Uint8ClampedArray(N * 4);
    for (let i = 0; i < N; i++) { data[i * 4] = cr[i] * 255; data[i * 4 + 1] = cg[i] * 255; data[i * 4 + 2] = cb[i] * 255; data[i * 4 + 3] = only && !only(i) ? 0 : 255; }
    preview = { width: im.w, height: im.h, data };
  }
  return { error: (only ? err / Math.max(1, n) : err / N) / Math.sqrt(3), preview };
}
