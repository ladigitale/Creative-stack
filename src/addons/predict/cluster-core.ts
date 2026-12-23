import { Rng } from "../../shared/rng";
import { toNumber, type Row } from "./data";

/** Ranger des lignes sans étiquettes : groupes (k-moyennes), carte en deux dimensions (UMAP ou ACP), cas isolés. */

export const CLUSTER_LIMITS = { rows: 3000, dims: 1024, groups: [0, 20], neighbors: [2, 100] } as const;

export type ClusterField = {
  name: string;
  /** Poids dans la ressemblance (1). */
  weight: number;
  kind: "num" | "cat" | "vec";
  /** Moyenne par dimension, et écart type (commun aux dimensions d'un vecteur). */
  mean: number[];
  std: number;
  values?: string[];
};
export type ClusterData = { fields: ClusterField[]; ignored: { name: string; reason: string }[]; X: Float64Array; n: number; dim: number };

const width = (f: ClusterField) => (f.kind === "cat" ? f.values!.length : f.mean.length);
const isEmpty = (v: unknown) => v === null || v === undefined || (typeof v === "string" && !v.trim());
const isVector = (v: unknown): v is ArrayLike<number> => (Array.isArray(v) || ArrayBuffer.isView(v)) && (v as ArrayLike<number>).length > 0;
const own = (r: Row, k: string) => (Object.prototype.hasOwnProperty.call(r, k) ? r[k] : undefined);

/** `"timbre*3, prix"` → champs et poids. */
export function parseFields(spec: string): { name: string; weight: number }[] {
  return spec.split(",").map((s) => s.trim()).filter(Boolean).map((s) => {
    const m = /^(.*?)\s*\*\s*(\d+(?:\.\d+)?)$/.exec(s);
    return m ? { name: m[1], weight: Math.min(100, Number(m[2])) } : { name: s, weight: 1 };
  }).filter((f) => f.weight > 0);
}

/** Colonnes utiles : nombres, vecteurs (tableaux de nombres), et catégories si elles sont nommées dans `fields`. */
export function prepareCluster(rows: Row[], fields = "", skip = ""): ClusterData {
  if (rows.length > CLUSTER_LIMITS.rows) throw new Error(`pas plus de ${CLUSTER_LIMITS.rows} lignes (${rows.length})`);
  const asked = parseFields(fields), ignored: ClusterData["ignored"] = [], kept: ClusterField[] = [];
  const names = asked.length ? asked : [...new Set(rows.slice(0, 200).flatMap((r) => Object.keys(r)))].filter((k) => k !== skip).map((name) => ({ name, weight: 1 }));
  for (const { name, weight } of names) {
    const vals = rows.map((r) => own(r, name)).filter((v) => !isEmpty(v));
    const drop = (reason: string) => ignored.push({ name, reason });
    if (!vals.length) { drop("vide"); continue; }
    if (isVector(vals[0])) {
      const size = vals[0].length;
      const vecs = vals.filter((v): v is ArrayLike<number> => isVector(v) && v.length === size && Array.from(v).every((c) => typeof c === "number" && Number.isFinite(c)));
      if (vecs.length < vals.length) { drop("vecteurs de tailles différentes ou non numériques"); continue; }
      const mean = Array.from({ length: size }, (_, d) => vecs.reduce((s, v) => s + v[d], 0) / vecs.length);
      const std = Math.sqrt(vecs.reduce((s, v) => s + mean.reduce((t, m, d) => t + (v[d] - m) ** 2, 0), 0) / (vecs.length * size));
      if (std > 1e-12) kept.push({ name, weight, kind: "vec", mean, std }); else drop("constante");
      continue;
    }
    const nums = vals.map(toNumber).filter((v) => !Number.isNaN(v));
    if (nums.length >= vals.length * 0.9) {
      const mean = nums.reduce((s, v) => s + v, 0) / nums.length, std = Math.sqrt(nums.reduce((s, v) => s + (v - mean) ** 2, 0) / nums.length);
      if (std > 1e-12) kept.push({ name, weight, kind: "num", mean: [mean], std }); else drop("constante");
      continue;
    }
    if (!asked.length) { drop("texte : à nommer dans fields pour en tenir compte"); continue; }
    const values = [...new Set(vals.map((v) => String(v).trim()))].sort();
    if (values.length < 2) drop("constante"); else if (values.length > 30) drop(`trop de valeurs distinctes (${values.length})`);
    else kept.push({ name, weight, kind: "cat", mean: [], std: 1, values });
  }
  const dim = kept.reduce((s, f) => s + width(f), 0);
  if (dim > CLUSTER_LIMITS.dims) throw new Error(`trop de dimensions (${dim} > ${CLUSTER_LIMITS.dims})`);
  // Des lignes toutes pareilles se rangent au même endroit ; sans rien à comparer, c'est une erreur.
  if (rows.length && !dim && !ignored.some((f) => f.reason === "constante")) throw new Error("aucune colonne exploitable (nombres ou vecteurs attendus)");
  const X = new Float64Array(rows.length * dim);
  rows.forEach((r, i) => encodeCluster(kept, r, X, i * dim));
  return { fields: kept, ignored, X, n: rows.length, dim };
}

/** Encode une ligne ; chaque champ pèse autant, quelle que soit sa taille. Valeur absente : la moyenne. Rend le nombre de champs lus. */
export function encodeCluster(fields: ClusterField[], row: Row, out: Float64Array, at = 0): number {
  let o = at, read = 0;
  for (const f of fields) {
    const v = own(row, f.name), w = width(f);
    if (f.kind === "cat") {
      const k = isEmpty(v) ? -1 : f.values!.indexOf(String(v).trim());
      for (let d = 0; d < w; d++) out[o + d] = d === k ? f.weight : 0;
      if (k >= 0) read++;
    } else {
      const vec = f.kind === "vec" ? (isVector(v) && v.length === w ? v : null) : Number.isNaN(toNumber(v)) ? null : [toNumber(v)];
      const g = f.weight / Math.sqrt(w) / f.std;
      for (let d = 0; d < w; d++) out[o + d] = vec && Number.isFinite(vec[d]) ? (vec[d] - f.mean[d]) * g : 0;
      if (vec) read++;
    }
    o += w;
  }
  return read;
}

function dist2(A: Float64Array, a: number, B: Float64Array, b: number, dim: number): number {
  let s = 0;
  for (let d = 0; d < dim; d++) { const v = A[a + d] - B[b + d]; s += v * v; }
  return s;
}

/** Les `k` lignes les plus proches de `q`, de la plus proche à la plus lointaine. */
export function nearestRows(X: Float64Array, n: number, dim: number, q: Float64Array, qAt: number, k: number, except = -1): { i: number; d: number }[] {
  const best: { i: number; d: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (i === except) continue;
    const d = dist2(X, i * dim, q, qAt, dim);
    if (best.length === k && d >= best[k - 1].d) continue;
    let p = best.length;
    while (p > 0 && best[p - 1].d > d) p--;
    best.splice(p, 0, { i, d });
    if (best.length > k) best.pop();
  }
  for (const b of best) b.d = Math.sqrt(b.d);
  return best;
}

export type ClusterOptions = {
  /** Nombre de groupes ; 0 : choisi d'après la netteté. */
  groups: number;
  map: "umap" | "pca";
  /** Voisins pris en compte : peu = détail, beaucoup = vue d'ensemble. */
  neighbors: number;
  /** Écart entre points voisins sur la carte, 0 à 1. */
  spread: number;
  seed: number;
  /** Avec `known` : la carte part des anciennes places mais se reforme entièrement (autres colonnes comparées). */
  reshape?: boolean;
};

export type ClusterResult = {
  /** Groupe de chaque ligne, du plus grand (0) au plus petit. */
  group: Int32Array;
  centers: Float64Array;
  k: number;
  /** Netteté des groupes, −1 à 1 (silhouette) ; `null` avec un seul groupe. */
  quality: number | null;
  /** Écart de chaque ligne à son voisinage : 1 = ordinaire, 2 = deux fois plus loin. */
  outlier: Float64Array;
  /** Positions brutes (x, y par ligne), puis `place()` les ramène entre 0 et 1. */
  pos: Float64Array;
};

export type ClusterStage = { stage: "neighbors" | "groups" | "map"; progress: number };

/** Calcul par petites étapes ; `result` se remplit au fil de l'eau (la carte peut être montrée pendant qu'elle se forme). */
export class ClusterRun {
  readonly result: ClusterResult;
  stage: ClusterStage = { stage: "neighbors", progress: 0 };
  done = false;
  private readonly work: Generator<ClusterStage>;

  /** `known` : positions brutes déjà vues (NaN = nouvelle ligne) : la carte évolue au lieu d'être refaite. */
  constructor(private readonly data: ClusterData, private readonly o: ClusterOptions, private readonly known: Float64Array | null = null) {
    const { n, dim } = data;
    this.result = { group: new Int32Array(n), centers: new Float64Array(dim), k: n ? 1 : 0, quality: null, outlier: new Float64Array(n).fill(1), pos: new Float64Array(n * 2) };
    if (known) for (let i = 0; i < n * 2; i++) this.result.pos[i] = Number.isFinite(known[i]) ? known[i] : 0;
    this.work = this.steps();
  }

  step(): void {
    if (this.done) return;
    const r = this.work.next();
    if (r.done) { this.done = true; this.stage = { stage: "map", progress: 1 }; } else this.stage = r.value;
  }

  private *steps(): Generator<ClusterStage> {
    const { X, n, dim } = this.data, { result: res, o } = this, rng = new Rng(o.seed);
    if (n < 2) return;
    const k = Math.min(n - 1, Math.max(2, Math.round(o.neighbors)));
    const near: { i: number; d: number }[][] = [];
    for (let i = 0; i < n; i++) { near.push(nearestRows(X, n, dim, X, i * dim, k, i)); yield { stage: "neighbors", progress: i / n }; }
    localOutliers(near, res.outlier);
    yield* this.groups(rng.fork("groups"));
    yield* this.layout(near, rng.fork("map"));
  }

  private *groups(rng: Rng): Generator<ClusterStage> {
    const { X, n, dim } = this.data, { result: res, o } = this;
    const max = Math.min(8, Math.floor(n / 2)), tries = o.groups > 0 ? [Math.min(n, o.groups)] : Array.from({ length: Math.max(0, max - 1) }, (_, i) => i + 2);
    // 400 lignes tirées au hasard : un pas régulier manquerait des groupes dans des données périodiques.
    const sample = Array.from({ length: n }, (_, i) => i);
    for (let i = 0; i < n - 1 && n > 400 && i < 400; i++) { const j = i + Math.floor(rng.next() * (n - i)); [sample[i], sample[j]] = [sample[j], sample[i]]; }
    sample.length = Math.min(n, 400);
    let best: { group: Int32Array; centers: Float64Array; k: number; quality: number } | null = null;
    for (const [t, k] of tries.entries()) {
      let fit: ReturnType<typeof kMeans> | null = null;
      for (let r = 0; r < 4; r++) {
        const f = kMeans(X, n, dim, k, rng.fork(`${k}.${r}`));
        if (!fit || f.inertia < fit.inertia) fit = f;
        yield { stage: "groups", progress: (t + r / 4) / tries.length };
      }
      const quality = k > 1 ? silhouette(X, dim, fit!.group, k, sample) : 0;
      if (!best || quality > best.quality + 0.01) best = { ...fit!, k, quality };
      yield { stage: "groups", progress: (t + 1) / tries.length };
    }
    // Choix automatique sans groupes nets : un seul vaut mieux que des frontières inventées.
    if (!best || best.k === 1 || (o.groups <= 0 && best.quality < 0.1)) {
      for (let i = 0; i < n; i++) for (let d = 0; d < dim; d++) res.centers[d] += X[i * dim + d] / n;
      return;
    }
    const sizes = new Array(best.k).fill(0);
    for (const g of best.group) sizes[g]++;
    const order = sizes.map((s, g) => ({ s, g })).filter((v) => v.s).sort((a, b) => b.s - a.s || a.g - b.g).map((v) => v.g);
    res.group = best.group.map((g) => order.indexOf(g));
    res.centers = new Float64Array(order.length * dim);
    order.forEach((g, i) => res.centers.set(best!.centers.subarray(g * dim, (g + 1) * dim), i * dim));
    res.k = order.length;
    res.quality = best.quality;
  }

  private *layout(near: { i: number; d: number }[][], rng: Rng): Generator<ClusterStage> {
    const { X, n, dim } = this.data, { o, known } = this, pos = this.result.pos;
    const flat = pca(X, n, dim, rng.fork("pca"));
    if (o.map === "pca" || n < 4) { pos.set(flat); return; }
    const kept = known ? Array.from({ length: n }, (_, i) => Number.isFinite(known[i * 2]) && Number.isFinite(known[i * 2 + 1])) : [];
    const warm = kept.filter(Boolean).length >= Math.max(4, n * 0.3);
    if (warm) {
      for (let i = 0; i < n; i++) {
        if (kept[i]) continue;
        const from = near[i].find((v) => kept[v.i])?.i ?? kept.indexOf(true);
        for (let c = 0; c < 2; c++) pos[i * 2 + c] = known![from * 2 + c] + rng.range(-0.5, 0.5);
      }
    } else {
      let m = 1e-9;
      for (const v of flat) m = Math.max(m, Math.abs(v));
      for (let i = 0; i < n * 2; i++) pos[i] = (flat[i] / m) * 10 + rng.range(-0.01, 0.01);
    }
    const edges = fuzzyEdges(near), { a, b } = curve(o.spread);
    const epochs = n <= 600 ? 400 : 250, clip = (v: number) => Math.max(-4, Math.min(4, v));
    for (let e = 0; e < epochs; e++) {
      const alpha = (warm && !o.reshape ? 0.35 : 1) * (1 - e / epochs);
      for (const [i, j, w] of edges) {
        if (rng.next() > w) continue;
        const dx = pos[i * 2] - pos[j * 2], dy = pos[i * 2 + 1] - pos[j * 2 + 1], d2 = dx * dx + dy * dy;
        if (d2 > 0) {
          const g = (-2 * a * b * d2 ** (b - 1)) / (1 + a * d2 ** b), gx = clip(g * dx) * alpha, gy = clip(g * dy) * alpha;
          pos[i * 2] += gx; pos[i * 2 + 1] += gy; pos[j * 2] -= gx; pos[j * 2 + 1] -= gy;
        }
        for (let q = 0; q < 5; q++) {
          const c = q & 1 ? i : j, r = Math.floor(rng.next() * n);
          if (r === c) continue;
          const ex = pos[c * 2] - pos[r * 2], ey = pos[c * 2 + 1] - pos[r * 2 + 1], r2 = ex * ex + ey * ey;
          const g = (2 * b) / ((0.001 + r2) * (1 + a * r2 ** b));
          pos[c * 2] += clip(g * ex) * alpha; pos[c * 2 + 1] += clip(g * ey) * alpha;
        }
      }
      yield { stage: "map", progress: (e + 1) / epochs };
    }
  }
}

/** Positions ramenées entre 0 et 1 sur chaque axe. */
export function place(pos: Float64Array): { x: number; y: number }[] {
  const lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (let i = 0; i < pos.length; i++) { lo[i & 1] = Math.min(lo[i & 1], pos[i]); hi[i & 1] = Math.max(hi[i & 1], pos[i]); }
  const at = (i: number) => { const c = i & 1, span = hi[c] - lo[c]; return span > 1e-9 ? Math.round(((pos[i] - lo[c]) / span) * 1e4) / 1e4 : 0.5; };
  return Array.from({ length: pos.length / 2 }, (_, i) => ({ x: at(i * 2), y: at(i * 2 + 1) }));
}

function kMeans(X: Float64Array, n: number, dim: number, k: number, rng: Rng): { group: Int32Array; centers: Float64Array; inertia: number } {
  const centers = new Float64Array(k * dim), group = new Int32Array(n).fill(-1), d = new Float64Array(n).fill(Infinity);
  let pick = Math.floor(rng.next() * n);
  for (let c = 0; c < k; c++) { // k-means++ : départs éloignés les uns des autres
    centers.set(X.subarray(pick * dim, (pick + 1) * dim), c * dim);
    let sum = 0;
    for (let i = 0; i < n; i++) { d[i] = Math.min(d[i], dist2(X, i * dim, centers, c * dim, dim)); sum += d[i]; }
    let r = rng.next() * sum;
    pick = n - 1;
    for (let i = 0; i < n; i++) if ((r -= d[i]) <= 0) { pick = i; break; }
  }
  let inertia = 0;
  for (let it = 0; it < 50; it++) {
    let moved = false;
    inertia = 0;
    for (let i = 0; i < n; i++) {
      let g = 0, best = Infinity;
      for (let c = 0; c < k; c++) { const v = dist2(X, i * dim, centers, c * dim, dim); if (v < best) { best = v; g = c; } }
      if (group[i] !== g) { group[i] = g; moved = true; }
      inertia += best;
    }
    if (!moved) break;
    const count = new Float64Array(k), sum = new Float64Array(k * dim);
    for (let i = 0; i < n; i++) { count[group[i]]++; for (let c = 0; c < dim; c++) sum[group[i] * dim + c] += X[i * dim + c]; }
    for (let g = 0; g < k; g++) if (count[g]) for (let c = 0; c < dim; c++) centers[g * dim + c] = sum[g * dim + c] / count[g];
  }
  return { group, centers, inertia };
}

/** Silhouette moyenne sur les lignes `idx`. */
function silhouette(X: Float64Array, dim: number, group: Int32Array, k: number, idx: number[]): number {
  let total = 0;
  for (const i of idx) {
    const sum = new Float64Array(k), count = new Float64Array(k);
    for (const j of idx) if (j !== i) { sum[group[j]] += Math.sqrt(dist2(X, i * dim, X, j * dim, dim)); count[group[j]]++; }
    if (!count[group[i]]) continue;
    const a = sum[group[i]] / count[group[i]];
    let b = Infinity;
    for (let g = 0; g < k; g++) if (g !== group[i] && count[g]) b = Math.min(b, sum[g] / count[g]);
    if (b < Infinity && Math.max(a, b) > 0) total += (b - a) / Math.max(a, b);
  }
  return total / idx.length;
}

/** Facteur local d'isolement (LOF) : densité des voisins rapportée à la sienne. */
function localOutliers(near: { i: number; d: number }[][], out: Float64Array): void {
  const reach = near.map((v) => v[v.length - 1].d);
  const density = near.map((v) => v.length / Math.max(1e-9, v.reduce((s, q) => s + Math.max(reach[q.i], q.d), 0)));
  near.forEach((v, i) => { out[i] = Math.min(1000, v.reduce((s, q) => s + density[q.i], 0) / v.length / density[i]); });
}

/** Deux axes principaux (itérations de puissance), sans construire la matrice de covariance. */
function pca(X: Float64Array, n: number, dim: number, rng: Rng): Float64Array {
  const mean = new Float64Array(dim), out = new Float64Array(n * 2), axes: Float64Array[] = [];
  for (let i = 0; i < n; i++) for (let d = 0; d < dim; d++) mean[d] += X[i * dim + d] / n;
  for (let c = 0; c < Math.min(2, dim); c++) {
    let v = Float64Array.from({ length: dim }, () => rng.range(-1, 1));
    for (let it = 0; it < 30; it++) {
      for (const p of axes) { const s = v.reduce((t, x, d) => t + x * p[d], 0); v = v.map((x, d) => x - s * p[d]); }
      const len = Math.hypot(...v) || 1;
      v = v.map((x) => x / len);
      const next = new Float64Array(dim);
      for (let i = 0; i < n; i++) {
        let s = 0;
        for (let d = 0; d < dim; d++) s += (X[i * dim + d] - mean[d]) * v[d];
        out[i * 2 + c] = s;
        for (let d = 0; d < dim; d++) next[d] += s * (X[i * dim + d] - mean[d]);
      }
      if (it < 29) v = next;
    }
    axes.push(v);
  }
  return out;
}

/** Liens pondérés du graphe de voisinage UMAP, dans les deux sens réunis. */
function fuzzyEdges(near: { i: number; d: number }[][]): [number, number, number][] {
  const weights = new Map<number, number>(), n = near.length;
  near.forEach((v, i) => {
    const rho = v.find((q) => q.d > 0)?.d ?? 0, goal = Math.log2(v.length + 1);
    let lo = 0, hi = Infinity, sigma = 1;
    for (let it = 0; it < 48; it++) {
      const s = v.reduce((t, q) => t + Math.exp(-Math.max(0, q.d - rho) / sigma), 0);
      if (Math.abs(s - goal) < 1e-4) break;
      if (s > goal) { hi = sigma; sigma = (lo + hi) / 2; } else { lo = sigma; sigma = hi === Infinity ? sigma * 2 : (lo + hi) / 2; }
    }
    for (const q of v) {
      const w = Math.exp(-Math.max(0, q.d - rho) / Math.max(1e-6, sigma)), key = Math.min(i, q.i) * n + Math.max(i, q.i), other = weights.get(key);
      weights.set(key, other === undefined ? w : w + other - w * other);
    }
  });
  return [...weights].map(([key, w]) => [Math.floor(key / n), key % n, w]);
}

/** Courbe 1 / (1 + a·d^2b) la plus proche du profil voulu (plat jusqu'à `minDist`, puis exponentiel). */
function curve(minDist: number): { a: number; b: number } {
  let best = { a: 1.58, b: 0.9 }, err = Infinity;
  for (let b = 0.6; b <= 2; b += 0.05) for (let la = -3; la <= 1.5; la += 0.1) {
    const a = Math.exp(la);
    let e = 0;
    for (let d = 0.05; d < 3; d += 0.1) e += (1 / (1 + a * d ** (2 * b)) - (d <= minDist ? 1 : Math.exp(minDist - d))) ** 2;
    if (e < err) { err = e; best = { a, b }; }
  }
  return best;
}
