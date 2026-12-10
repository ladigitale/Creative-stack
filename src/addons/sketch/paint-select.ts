/**
 * Sélection et recoloration d'un dessin **peint** (traits en empreintes, non aplatis) : un clic choisit la couleur
 * vue sous le point, puis les traits de couleur proche (écart OKLCH, voir `paintDistance`) ; `select` ne garde que
 * ceux qui se touchent de proche en proche depuis le point, `select-color` tous ceux du dessin. La recoloration
 * est relative : la couleur dominante de la sélection devient la couleur choisie et chaque trait garde son écart
 * de clarté, de chroma et de teinte (OKLCH), d'où un modelé (lumières, ombres, texture) conservé. La couverture
 * visible (qui est dessus, case par case) donne l'aire réelle de chaque couleur et le contour de la sélection.
 * Fonctions pures.
 */
import { contours } from "../../shared/algo/contours";
import type { Grid } from "../../shared/algo/grid";
import type { BBox } from "../vector";
import { fromOklab } from "./colormap";
import { parseColor, quantize, toCss, type Rgba } from "./flat-color";
import { strokeHit, strokePath, type Stroke } from "./model";
import { colorDistance, oklab } from "./select";

/**
 * Écart de base entre les touches d'un même ton peint (voir `paintDistance`) : un pinceau « peintre » varie la
 * couleur de chaque touche. La `tolerance` de la sélection s'y ajoute ; les aplats gardent la tolérance seule.
 */
export const PAINT_TOLERANCE = 8;
/** Écart au papier (fond) sous lequel une couleur compte comme le papier (traits de nettoyage, jours). */
export const PAPER_TOLERANCE = 4;

/** Trait peint : en empreintes (ni aplats, ni masque, ni gomme). */
export const isPainted = (s: Stroke): boolean => !s.flat && !s.mask && !s.erase && s.pts.length >= 3;

const colorCache = new WeakMap<object, Rgba | null>();
/** Couleur d'un trait peint (opaque : l'opacité du pinceau est à part). */
export function strokeColor(s: Stroke): Rgba | null {
  let c = colorCache.get(s.brush);
  if (c === undefined) {
    const p = parseColor(s.brush.color);
    c = p ? [p[0], p[1], p[2], 1] : null;
    colorCache.set(s.brush, c);
  }
  return c;
}

const rgb = (c: Rgba): Rgba => [c[0], c[1], c[2], 1];

/**
 * Écart entre deux tons peints (×100, comme `colorDistance`) : en OKLCH, la clarté compte moitié (le modelé
 * d'une même couleur, ses lumières et ses ombres, va du clair au sombre) et la teinte une fois et demie (une
 * corne beige posée contre une collerette saumon diffère surtout par la teinte).
 */
export function paintDistance(p: Rgba, q: Rgba): number {
  const [L1, a1, b1] = oklab(p), [L2, a2, b2] = oklab(q);
  const dC = Math.hypot(a1, b1) - Math.hypot(a2, b2);
  const dH2 = Math.max(0, (a1 - a2) ** 2 + (b1 - b2) ** 2 - dC * dC);
  return 100 * Math.sqrt((0.5 * (L1 - L2)) ** 2 + dC * dC + 2.25 * dH2);
}
/** Couleur du papier (à `PAPER_TOLERANCE` près). */
export const isPaper = (c: Rgba, paper: Rgba | null | undefined): boolean => !!paper && paper[3] > 0 && colorDistance(rgb(c), rgb(paper)) <= PAPER_TOLERANCE;

/** Rayon visible d'un trait (monde) : un bord doux s'efface avant le bord de l'empreinte. */
export const visibleRadius = (s: Stroke): number => (s.brush.size / 2) * (0.4 + 0.5 * Math.max(0, Math.min(1, s.brush.hardness)));

/** Traits peints sous le point (monde, `r` : marge), du dessus vers le dessous ; au plus `limit`. */
export function paintedAt(strokes: Stroke[], x: number, y: number, r: number, limit = 24): Stroke[] {
  const out: Stroke[] = [];
  for (let i = strokes.length - 1; i >= 0 && out.length < limit; i--) {
    const s = strokes[i];
    if (isPainted(s) && strokeHit(s, x, y, r - s.brush.size / 2 + visibleRadius(s))) out.push(s);
  }
  return out;
}

/**
 * Trait de référence d'un clic : parmi les traits sous le point, celui dont la couleur est la plus proche de la
 * couleur vue (`seen`, lue à l'écran : une touche translucide ou un trait recouvert ne l'emportent pas) ; sans
 * couleur vue, le plus haut qui couvre vraiment (opacité ≥ 0,5).
 */
export function referenceStroke(hits: Stroke[], seen?: Rgba | null): Stroke | null {
  if (!hits.length) return null;
  if (!seen) return hits.find((s) => s.brush.opacity >= 0.5) ?? hits[0];
  let best = hits[0], bd = Infinity;
  for (const s of hits.slice(0, 16)) {
    const c = strokeColor(s);
    if (!c) continue;
    const d = colorDistance(c, rgb(seen));
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}

export type PaintSelectOptions = {
  /** Écart ajouté à `PAINT_TOLERANCE` (la `tolerance` de la sélection). */
  tolerance: number;
  /** Seulement les traits reliés au point de départ (ils se chevauchent ou se touchent, de proche en proche). */
  contiguous: boolean;
  /** Couleur du papier : ses traits ne sont pris que si la référence est elle-même le papier. */
  paper?: Rgba | null;
  /** Écart (monde) sous lequel deux traits se touchent encore. */
  gap?: number;
};

/** Deux traits peints se touchent : leurs tracés passent à moins de leurs rayons visibles (+ `gap`). */
export function strokesTouch(a: Stroke, b: Stroke, gap: number): boolean {
  const ra = visibleRadius(a), rb = visibleRadius(b);
  const A = a.bbox, B = b.bbox;
  if (A.x > B.x + B.w + gap || B.x > A.x + A.w + gap || A.y > B.y + B.h + gap || B.y > A.y + A.h + gap) return false;
  const lim = ra + rb + gap;
  const pa = strokePath(a), pb = strokePath(b);
  return pathNear(pa, pb, lim) || pathNear(pb, pa, lim);
}

/** Un point de `p` est à moins de `lim` du tracé `q` (segments). */
function pathNear(p: number[], q: number[], lim: number): boolean {
  const l2 = lim * lim;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1];
    if (q.length < 6) { if ((x - q[0]) ** 2 + (y - q[1]) ** 2 <= l2) return true; continue; }
    for (let j = 0; j + 5 < q.length; j += 3) if (segDist2(x, y, q[j], q[j + 1], q[j + 3], q[j + 4]) <= l2) return true;
  }
  return false;
}

function segDist2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
  const t = l > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0;
  return (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2;
}

/**
 * Traits peints de couleur proche de `ref` (`paintDistance` ≤ `PAINT_TOLERANCE` + `tolerance`), hors papier. `contiguous` :
 * seulement ceux reliés aux traits de départ `seeds` (ceux sous le point), de proche en proche.
 */
export function similarStrokes(strokes: Stroke[], ref: Rgba, seeds: Stroke[], opts: PaintSelectOptions): Stroke[] {
  const tol = PAINT_TOLERANCE + Math.max(0, opts.tolerance || 0);
  const paperRef = isPaper(ref, opts.paper);
  const ok = (s: Stroke) => {
    if (!isPainted(s)) return false;
    const c = strokeColor(s);
    return !!c && paintDistance(c, rgb(ref)) <= tol && (paperRef || !isPaper(c, opts.paper));
  };
  const cand = strokes.filter(ok);
  if (!opts.contiguous) return cand;
  const gap = Math.max(0, opts.gap ?? 0);
  const start = seeds.filter(ok);
  if (!start.length) return [];
  // Grille des boîtes (voisins sans tout comparer à tout).
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of cand) { x0 = Math.min(x0, s.bbox.x); y0 = Math.min(y0, s.bbox.y); x1 = Math.max(x1, s.bbox.x + s.bbox.w); y1 = Math.max(y1, s.bbox.y + s.bbox.h); }
  const N = 64, cw = Math.max((x1 - x0) / N, 1e-300), ch = Math.max((y1 - y0) / N, 1e-300);
  const cell = (v: number, o: number, k: number) => Math.max(0, Math.min(N - 1, Math.floor((v - o) / k)));
  const buckets: Stroke[][] = Array.from({ length: N * N }, () => []);
  const span = (b: BBox, e: number) => [cell(b.x - e, x0, cw), cell(b.y - e, y0, ch), cell(b.x + b.w + e, x0, cw), cell(b.y + b.h + e, y0, ch)];
  for (const s of cand) {
    const [a, b, c, d] = span(s.bbox, 0);
    for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) buckets[j * N + i].push(s);
  }
  const seen = new Set<Stroke>(start);
  const out = [...start];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    const [a, b, c, d] = span(cur.bbox, gap);
    for (let j = b; j <= d; j++) for (let i = a; i <= c; i++) {
      for (const s of buckets[j * N + i]) {
        if (seen.has(s) || !strokesTouch(cur, s, gap)) continue;
        seen.add(s);
        out.push(s);
      }
    }
  }
  const order = new Map(strokes.map((s, i) => [s, i]));
  return out.sort((p, q) => order.get(p)! - order.get(q)!);
}

/* ------------------------------------------------------------ couverture visible */

/**
 * Qui est visible, case par case : pour chaque case d'une grille posée sur `box`, l'indice (dans `strokes`) du
 * trait peint le plus haut qui la couvre de son rayon visible, -1 si aucun. Les traits translucides
 * (opacité < 0,5) ne cachent rien et ne comptent pas ; une gomme opaque cache ce qui est dessous (-2).
 * Les aplats et les masques ne sont pas rasterisés (approximation documentée).
 */
export type Coverage = { x: number; y: number; cell: number; w: number; h: number; owner: Int32Array };

export function coverage(strokes: Stroke[], box: BBox, maxCells = 256): Coverage {
  const side = Math.max(box.w, box.h, 1e-300);
  const cell = side / Math.max(8, Math.min(1024, Math.round(maxCells)));
  const W = Math.max(1, Math.ceil(box.w / cell)), H = Math.max(1, Math.ceil(box.h / cell));
  const owner = new Int32Array(W * H).fill(-1);
  // Prochaine case libre de chaque ligne (cases déjà prises sautées : chaque case n'est écrite qu'une fois).
  const nxt = new Int32Array((W + 1) * H);
  for (let y = 0; y < H; y++) for (let x = 0; x <= W; x++) nxt[y * (W + 1) + x] = x;
  const find = (row: number, x: number): number => {
    const base = row * (W + 1);
    let r = x;
    while (nxt[base + r] !== r) r = nxt[base + r];
    while (nxt[base + x] !== r) { const n = nxt[base + x]; nxt[base + x] = r; x = n; }
    return r;
  };
  let free = W * H;
  const claim = (row: number, xa: number, xb: number, id: number): number => {
    let n = 0;
    if (xa > W - 1 || xb < 0) return 0;
    for (let x = find(row, Math.max(0, xa)); x <= Math.min(W - 1, xb); x = find(row, x)) {
      owner[row * W + x] = id;
      nxt[row * (W + 1) + x] = x + 1;
      n++;
    }
    return n;
  };
  const bx = box.x, by = box.y;
  for (let i = strokes.length - 1; i >= 0 && free > 0; i--) {
    const s = strokes[i];
    if (s.flat || s.mask || s.pts.length < 3 || s.brush.opacity < 0.5) continue;
    const b = s.bbox;
    if (b.x > bx + box.w || b.y > by + box.h || b.x + b.w < bx || b.y + b.h < by) continue;
    const id = s.erase ? -2 : i;
    const r = (s.erase ? s.brush.size / 2 : visibleRadius(s)) / cell;
    const p = strokePath(s);
    let got = 0;
    const seg = (ax: number, ay: number, cx: number, cy: number) => {
      // Capsule (segment + rayon) en cases ; une ligne de cases = un intervalle (forme convexe).
      const ya = Math.max(0, Math.ceil(Math.min(ay, cy) - r - 0.5)), yb = Math.min(H - 1, Math.floor(Math.max(ay, cy) + r - 0.5));
      const dx = cx - ax, dy = cy - ay, l2 = dx * dx + dy * dy, l = Math.sqrt(l2);
      for (let row = ya; row <= yb; row++) {
        const yc = row + 0.5;
        let lo = Infinity, hi = -Infinity;
        for (const [ex, ey] of [[ax, ay], [cx, cy]]) {
          const h2 = r * r - (yc - ey) ** 2;
          if (h2 >= 0) { const h = Math.sqrt(h2); lo = Math.min(lo, ex - h); hi = Math.max(hi, ex + h); }
        }
        if (l > 1e-9) {
          // Bande : |((x − ax)·dy − (yc − ay)·dx)| ≤ r·l et 0 ≤ (x − ax)·dx + (yc − ay)·dy ≤ l².
          let a = -Infinity, c = Infinity;
          const lim = (k: number, m: number, vlo: number, vhi: number) => {
            // vlo ≤ k·x + m ≤ vhi
            if (Math.abs(k) < 1e-12) { if (m < vlo || m > vhi) { a = Infinity; c = -Infinity; } return; }
            const u = (vlo - m) / k, v = (vhi - m) / k;
            a = Math.max(a, Math.min(u, v)); c = Math.min(c, Math.max(u, v));
          };
          lim(dy, -ax * dy - (yc - ay) * dx, -r * l, r * l);
          lim(dx, -ax * dx + (yc - ay) * dy, 0, l2);
          if (a <= c) { lo = Math.min(lo, a); hi = Math.max(hi, c); }
        }
        if (lo > hi) continue;
        const n = claim(row, Math.ceil(lo - 0.5), Math.floor(hi - 0.5), id);
        got += n;
        free -= n;
      }
    };
    const X = (v: number) => (v - bx) / cell, Y = (v: number) => (v - by) / cell;
    if (p.length < 6) seg(X(p[0]), Y(p[1]), X(p[0]), Y(p[1]));
    else for (let j = 0; j + 5 < p.length; j += 3) seg(X(p[j]), Y(p[j + 1]), X(p[j + 3]), Y(p[j + 4]));
    // Trait plus petit qu'une case : il prend au moins la case de son premier point, si elle est libre.
    if (!got) {
      const cx = Math.floor(X(p[0])), cy = Math.floor(Y(p[1]));
      if (cx >= 0 && cy >= 0 && cx < W && cy < H && owner[cy * W + cx] === -1) { owner[cy * W + cx] = id; nxt[cy * (W + 1) + cx] = find(cy, cx + 1); free--; }
    }
  }
  return { x: bx, y: by, cell, w: W, h: H, owner };
}

/** Nombre de cases visibles de chaque trait (indice dans la liste). */
export function visibleCells(cov: Coverage): Map<number, number> {
  const m = new Map<number, number>();
  for (const o of cov.owner) if (o >= 0) m.set(o, (m.get(o) ?? 0) + 1);
  return m;
}

/**
 * Contour (monde) de la partie visible d'un ensemble de traits : boucles fermées autour des cases dont le trait
 * visible est dans `inside` (indices), lissées. Les petites taches de moins de `minCells` cases sont ignorées.
 */
export function coverageOutline(cov: Coverage, inside: (index: number) => boolean, minCells = 2): [number, number][][] {
  const grid = { w: cov.w, h: cov.h } as unknown as Grid;
  const loops = contours(grid, (k) => cov.owner[k] >= 0 && inside(cov.owner[k]), { smooth: 2, minArea: minCells, max: 600 });
  return loops.map((c) => c.points.map(([x, y]) => [cov.x + x * cov.cell, cov.y + y * cov.cell] as [number, number]));
}

/* ------------------------------------------------------------ recoloration relative */

type Lch = [number, number, number];
const toLch = (c: Rgba): Lch => { const [L, a, b] = oklab(c); return [L, Math.hypot(a, b), Math.atan2(b, a)]; };

/** OKLCH → sRGB : la chroma est réduite (teinte et clarté gardées) jusqu'à tenir dans l'espace sRGB. */
function fromLch([L, C, h]: Lch, alpha: number): Rgba {
  const lab = (c: number): [number, number, number] => [L, c * Math.cos(h), c * Math.sin(h)];
  const inGamut = (c: number) => {
    const [l, a, b] = lab(c);
    const lin = [
      (l + 0.3963377774 * a + 0.2158037573 * b) ** 3, (l - 0.1055613458 * a - 0.0638541728 * b) ** 3, (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
    ];
    const r = 4.0767416621 * lin[0] - 3.3077115913 * lin[1] + 0.2309699292 * lin[2];
    const g = -1.2684380046 * lin[0] + 2.6097574011 * lin[1] - 0.3413193965 * lin[2];
    const bb = -0.0041960863 * lin[0] - 0.7034186147 * lin[1] + 1.707614701 * lin[2];
    const e = 1e-4;
    return r >= -e && r <= 1 + e && g >= -e && g <= 1 + e && bb >= -e && bb <= 1 + e;
  };
  let c = Math.max(0, C);
  if (!inGamut(c)) {
    let lo = 0, hi = c;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (inGamut(m)) lo = m; else hi = m; }
    c = lo;
  }
  return quantize(fromOklab(lab(c), alpha));
}

/** Couleur dominante d'un ensemble pondéré (moyenne OKLab). */
export function dominantColor(entries: { rgba: Rgba; weight: number }[]): Rgba | null {
  let L = 0, A = 0, B = 0, W = 0;
  for (const { rgba, weight } of entries) {
    if (!(weight > 0)) continue;
    const [l, a, b] = oklab(rgba);
    L += l * weight; A += a * weight; B += b * weight; W += weight;
  }
  return W > 0 ? fromOklab([L / W, A / W, B / W], 1) : null;
}

/** Sous cette chroma (OKLCH), une couleur est neutre : sa teinte ne veut rien dire. */
const NEUTRAL = 0.02;

/**
 * Recoloration relative : `ref` (la couleur dominante) devient `target`, et toute couleur garde son écart à
 * `ref` : même décalage de clarté, chroma à la même échelle, même rotation de teinte (OKLCH). Depuis une
 * référence neutre (gris), la teinte cible est posée et la chroma décalée.
 */
export function relativeColor(c: Rgba, ref: Rgba, target: Rgba): Rgba {
  const [Lr, Cr, hr] = toLch(ref), [Lt, Ct, ht] = toLch(target), [L, C, h] = toLch(c);
  const L2 = Math.max(0, Math.min(1, L + (Lt - Lr)));
  if (Cr < NEUTRAL) return fromLch([L2, Math.max(0, C - Cr + Ct), ht], c[3]);
  return fromLch([L2, C * (Ct / Cr), h + (ht - hr)], c[3]);
}

/** Poids d'un trait (encre posée, à peu près) quand la couverture visible n'est pas connue. */
export const inkWeight = (s: Stroke): number => {
  const p = strokePath(s);
  let len = 0;
  for (let i = 3; i < p.length; i += 3) len += Math.hypot(p[i] - p[i - 3], p[i + 1] - p[i - 2]);
  return (len * s.brush.size + s.brush.size * s.brush.size) * s.brush.opacity;
};

/**
 * Recolore les traits `ids` de la liste (nouveaux objets, mêmes identifiants, points et graines : seule la
 * couleur change) relativement à `ref` (défaut : leur couleur dominante, pondérée par `weights` ou l'encre).
 * Retourne la nouvelle liste (les autres traits sont les mêmes objets) et le nombre de traits changés.
 */
export function recolorStrokes(strokes: Stroke[], ids: Set<number>, target: Rgba, opts: { ref?: Rgba | null; weights?: Map<number, number> } = {}): { strokes: Stroke[]; changed: Stroke[]; ref: Rgba | null } {
  const sel = strokes.filter((s) => ids.has(s.id) && isPainted(s));
  const ref = opts.ref ?? dominantColor(sel.map((s) => ({ rgba: strokeColor(s) ?? [0, 0, 0, 1], weight: opts.weights?.get(s.id) ?? inkWeight(s) })));
  if (!ref || !sel.length) return { strokes, changed: [], ref };
  const memo = new Map<string, string>();
  const changed: Stroke[] = [];
  const out = strokes.map((s) => {
    if (!ids.has(s.id) || !isPainted(s)) return s;
    const c = strokeColor(s);
    if (!c) return s;
    const key = s.brush.color;
    let css = memo.get(key);
    if (css === undefined) { css = toCss(relativeColor(c, ref, rgb(target))); memo.set(key, css); }
    if (css === s.brush.color) return s;
    const t: Stroke = { ...s, brush: { ...s.brush, color: css } };
    changed.push(t);
    return t;
  });
  return { strokes: out, changed, ref };
}
