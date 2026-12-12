/**
 * Sujet de l'image pour le peintre (`paintImage`, `illustrateImage`) : un masque (blanc / opaque = sujet) dit où
 * est le sujet principal, `backgroundMode` ce que devient le fond.
 *
 * - `garder` (défaut) : le fond reste peint, mais le budget de traits et le détail vont au sujet (au-delà des
 *   premières couches qui posent la structure, au plus un trait de fond pour trois traits du sujet, soit ~75 %).
 * - `simplifier` : le fond est peint d'après une version très adoucie de l'image (flou qui ne mélange pas les
 *   couleurs du sujet au fond : pas de halo), en grosses touches douces sans détail ; les touches du sujet ne
 *   débordent pas sur le fond (au-delà du fondu du bord).
 * - `retirer` : seul le sujet est peint, sans fond ni papier : une sous-couche opaque épouse la silhouette, puis
 *   les couches habituelles, toutes tenues dans le masque. Le dessin exporté en PNG transparent est détouré.
 *
 * Le masque est lu dans l'alpha s'il en a un (masque `alpha` de `sonic-segment-anything`), sinon dans la clarté
 * (masque `gray`), remis à la taille d'analyse et adouci sur `feather` px (bord sans crénelage). Calcul déterministe.
 */

export type BackgroundMode = "garder" | "simplifier" | "retirer";
export const BACKGROUND_MODES: readonly BackgroundMode[] = ["garder", "simplifier", "retirer"];

/** Masque RGBA (ImageData ou équivalent) : il couvre le même cadre que l'image, à n'importe quelle taille. */
export type MaskSource = { width: number; height: number; data: ArrayLike<number> };

export type SubjectOptions = {
  /** Masque du sujet (même cadre que l'image). Sans masque, ou masque vide : peinture inchangée. */
  mask?: MaskSource;
  /** Ce que devient le fond : `garder` (défaut), `simplifier`, `retirer`. */
  backgroundMode?: BackgroundMode;
  /** Fondu du bord du masque, en px d'analyse (0..8, défaut 1.5). */
  feather?: number;
};

/** Part de traits de fond tolérée, au-delà des couches de structure (mode `garder`) : 1 pour 3 traits du sujet. */
export const BACKGROUND_RATIO = 1 / 3;

export type Subject = {
  mode: BackgroundMode;
  w: number;
  h: number;
  /** Masque adouci (0..1) à la taille d'analyse. */
  m: Float32Array;
  /** Distance (px d'analyse) au fond le plus proche ; 0 dans le fond. */
  din: Float32Array;
  feather: number;
  /** Part de l'image couverte par le sujet (0..1). */
  coverage: number;
  /** Le pixel `i` est dans le sujet. */
  inside(i: number): boolean;
  /** Le point (x, y) est dans le sujet. */
  at(x: number, y: number): boolean;
  /**
   * Tient un trait dans le sujet : `pts` [x, y, pression…] en px d'analyse, `reach` = rayon à pleine pression. Le
   * rayon d'une empreinte vaut `reach × (0,2 + 0,8 × pression)` : la pression baisse là où le bord approche ; on
   * garde la plus longue suite de points qui tiennent. Une touche unique rétrécit (`scale` < 1). Null : rien ne tient.
   */
  fit(pts: number[], reach: number): { pts: number[]; scale: number } | null;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Valeur (0..1) du masque : alpha s'il en a un, sinon clarté. */
export function maskValues(mask: MaskSource): Float32Array {
  const n = mask.width * mask.height, d = mask.data;
  let alpha = false;
  for (let i = 0; i < n; i++) if ((d[i * 4 + 3] ?? 255) < 250) { alpha = true; break; }
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = alpha ? (d[i * 4 + 3] ?? 255) / 255 : (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
  }
  return out;
}

/** Flou gaussien d'une carte (bords répétés). */
export function blurMap(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  if (sigma < 0.3) return src.slice();
  const rad = Math.ceil(sigma * 2.5);
  const k: number[] = [];
  let sum = 0;
  for (let i = -rad; i <= rad; i++) { const v = Math.exp(-(i * i) / (2 * sigma * sigma)); k.push(v); sum += v; }
  for (let i = 0; i < k.length; i++) k[i] /= sum;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -rad; i <= rad; i++) s += src[y * w + Math.min(w - 1, Math.max(0, x + i))] * k[i + rad];
    tmp[y * w + x] = s;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (let i = -rad; i <= rad; i++) s += tmp[Math.min(h - 1, Math.max(0, y + i)) * w + x] * k[i + rad];
    out[y * w + x] = s;
  }
  return out;
}

/** Masque remis à la taille d'analyse (4 échantillons bilinéaires par pixel). */
function resample(v: Float32Array, mw: number, mh: number, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  const sample = (fx: number, fy: number) => {
    const x = Math.min(mw - 1, Math.max(0, fx * mw - 0.5)), y = Math.min(mh - 1, Math.max(0, fy * mh - 0.5));
    const x0 = Math.floor(x), y0 = Math.floor(y), x1 = Math.min(mw - 1, x0 + 1), y1 = Math.min(mh - 1, y0 + 1);
    const tx = x - x0, ty = y - y0;
    const a = v[y0 * mw + x0] * (1 - tx) + v[y0 * mw + x1] * tx, b = v[y1 * mw + x0] * (1 - tx) + v[y1 * mw + x1] * tx;
    return a * (1 - ty) + b * ty;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0;
    for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) s += sample((x + ox) / w, (y + oy) / h);
    out[y * w + x] = s / 4;
  }
  return out;
}

/**
 * Distance (chanfrein) de chaque pixel du sujet au fond le plus proche (`outside` : de chaque pixel du fond au sujet) ;
 * le cadre ne compte pas.
 */
function insideDistance(m: Float32Array, w: number, h: number, outside = false): Float32Array {
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = (m[i] >= 0.5) !== outside ? 1e6 : 0;
  const D1 = 1, D2 = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!d[i]) continue;
    if (x > 0) d[i] = Math.min(d[i], d[i - 1] + D1);
    if (y > 0) {
      d[i] = Math.min(d[i], d[i - w] + D1);
      if (x > 0) d[i] = Math.min(d[i], d[i - w - 1] + D2);
      if (x < w - 1) d[i] = Math.min(d[i], d[i - w + 1] + D2);
    }
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + D1);
    if (y < h - 1) {
      d[i] = Math.min(d[i], d[i + w] + D1);
      if (x < w - 1) d[i] = Math.min(d[i], d[i + w + 1] + D2);
      if (x > 0) d[i] = Math.min(d[i], d[i + w - 1] + D2);
    }
  }
  // Bord du sujet à mi-chemin entre le dernier pixel dedans et le premier dehors.
  for (let i = 0; i < w * h; i++) if (d[i]) d[i] = Math.min(d[i], 1e5) - 0.5;
  return d;
}

/** Sujet à la taille d'analyse `w` × `h`, ou null (pas de masque, masque vide). */
export function subjectOf(opts: SubjectOptions, w: number, h: number): Subject | null {
  const mask = opts.mask;
  if (!mask || !(mask.width > 0) || !(mask.height > 0) || !mask.data || mask.data.length < mask.width * mask.height * 4) return null;
  const mode: BackgroundMode = opts.backgroundMode && BACKGROUND_MODES.includes(opts.backgroundMode) ? opts.backgroundMode : "garder";
  const feather = Math.max(0, Math.min(8, Number.isFinite(opts.feather) ? Number(opts.feather) : 1.5));
  const m = blurMap(resample(maskValues(mask), mask.width, mask.height, w, h), w, h, feather * 0.6);
  let n = 0;
  for (let i = 0; i < w * h; i++) if (m[i] >= 0.5) n++;
  if (!n) return null;
  const din = insideDistance(m, w, h);
  const idx = (x: number, y: number) => Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)));
  /** Rayon permis autour d'un point : jusqu'au bord, plus le fondu. */
  const room = (x: number, y: number) => din[idx(x, y)] + 0.5 + feather * 0.5;
  const fit: Subject["fit"] = (pts, reach) => {
    if (reach <= 0) return null;
    if (pts.length === 3) {
      if (!(din[idx(pts[0], pts[1])] > 0)) return null;
      const r = reach * (0.2 + 0.8 * pts[2]);
      const a = room(pts[0], pts[1]);
      if (a >= r) return { pts, scale: 1 };
      // Touche rétrécie ; trop petite (moins d'un demi-pixel) : rien.
      return a < 0.5 ? null : { pts, scale: a / r };
    }
    // Plus longue suite de points qui tiennent ; pression bornée par la place disponible.
    let best: [number, number] = [0, -1], start = -1;
    const ok: number[] = [];
    const n3 = pts.length / 3;
    for (let k = 0; k <= n3; k++) {
      let pMax = -1;
      if (k < n3 && din[idx(pts[k * 3], pts[k * 3 + 1])] > 0) pMax = (room(pts[k * 3], pts[k * 3 + 1]) / reach - 0.2) / 0.8;
      ok[k] = pMax;
      if (pMax >= 0.05) { if (start < 0) start = k; continue; }
      if (start >= 0 && k - start > best[1] - best[0] + 1) best = [start, k - 1];
      start = -1;
    }
    if (best[1] < best[0]) {
      // Aucun point n'a la place d'une empreinte : touche unique rétrécie au milieu du trait.
      const mid = Math.floor(n3 / 2);
      return fit([pts[mid * 3], pts[mid * 3 + 1], 1], reach);
    }
    const out: number[] = [];
    for (let k = best[0]; k <= best[1]; k++) out.push(pts[k * 3], pts[k * 3 + 1], Math.round(Math.min(pts[k * 3 + 2], clamp01(ok[k])) * 100) / 100);
    return { pts: out, scale: 1 };
  };
  return {
    mode, w, h, m, din, feather, coverage: n / (w * h), fit,
    inside: (i) => m[i] >= 0.5,
    at: (x, y) => m[idx(x, y)] >= 0.5,
  };
}

/**
 * Image de référence du mode `simplifier` : le sujet tel quel, le fond remplacé par un flou de `sigma` px qui
 * ne prend que les couleurs du fond, à distance du sujet : pas de halo du sujet sur le fond. Le
 * passage de l'un à l'autre se fait dans le sujet (masque de 0,5 à 0,9). `bg` : le fond seul, partout (couleur des touches
 * du fond : la référence floutée de chaque couche mêlerait le sujet au fond près du bord).
 */
export function simplifyBackground<T extends { w: number; h: number; r: Float32Array; g: Float32Array; b: Float32Array }>(im: T, s: Subject, sigma: number): { im: T; bg: T } {
  const { w, h } = im, N = w * h;
  // Couleurs du fond prises à quelques px du sujet : un masque un peu juste laisse au fond le liseré du sujet, que le
  // flou étalerait en halo.
  const dout = insideDistance(s.m, w, h, true);
  const gap = 1.5 + s.feather;
  const bgW = new Float32Array(N);
  for (let i = 0; i < N; i++) bgW[i] = clamp01((dout[i] - gap) / 2);
  const den = blurMap(bgW, w, h, sigma);
  const ch = (c: Float32Array): [Float32Array, Float32Array] => {
    const p = new Float32Array(N);
    for (let i = 0; i < N; i++) p[i] = c[i] * bgW[i];
    const num = blurMap(p, w, h, sigma);
    const out = new Float32Array(N), bg = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      bg[i] = den[i] > 1e-3 ? num[i] / den[i] : c[i];
      // Fond pur dès que le masque passe sous 0,5 : une touche du fond, même posée au bord, n'a pas la couleur du sujet.
      const t = clamp01((s.m[i] - 0.5) / 0.4), k = t * t * (3 - 2 * t);
      out[i] = k * c[i] + (1 - k) * bg[i];
    }
    return [out, bg];
  };
  const [r, rb] = ch(im.r), [g, gb] = ch(im.g), [b, bb] = ch(im.b);
  return { im: { ...im, r, g, b }, bg: { ...im, r: rb, g: gb, b: bb } };
}

/**
 * Garde les candidats (indices de pixels, déjà dans l'ordre de passage) selon le sujet : `garder`, au plus un trait de
 * fond pour trois du sujet ; `simplifier`, de même, et aucun trait de fond pour une passe fine (`fine`) ; `retirer`,
 * aucun trait de fond. `structure` : couche qui pose toute la toile, gardée telle quelle (sauf `retirer`). `priority` :
 * liste dans un ordre quelconque, les traits de fond gardés sont ceux de plus forte priorité (ordre conservé).
 */
export function subjectFirst<T>(s: Subject, list: T[], pixel: (c: T) => number, structure: boolean, fine: boolean, priority?: (c: T) => number): T[] {
  if (s.mode === "retirer") return list.filter((c) => s.inside(pixel(c)));
  if (structure) return list;
  if (s.mode === "simplifier" && fine) return list.filter((c) => s.inside(pixel(c)));
  if (priority) {
    // Liste sans ordre de besoin (touches mélangées) : les traits de fond gardés sont ceux où l'écart est le plus fort.
    const subj = list.filter((c) => s.inside(pixel(c))).length;
    const bg = list.filter((c) => !s.inside(pixel(c))).sort((a, b) => priority(b) - priority(a));
    const keep = new Set(bg.slice(0, Math.floor(BACKGROUND_RATIO * subj) + 2));
    return list.filter((c) => s.inside(pixel(c)) || keep.has(c));
  }
  const out: T[] = [];
  let subj = 0, bg = 0;
  for (const c of list) {
    if (s.inside(pixel(c))) { subj++; out.push(c); continue; }
    if (bg + 1 > BACKGROUND_RATIO * subj + 2) continue;
    bg++;
    out.push(c);
  }
  return out;
}

/**
 * Sous-couche du mode `retirer` : touches rondes opaques qui remplissent la silhouette, des grosses aux fines, là où
 * le sujet n'est pas encore couvert, sans déborder (rayon tenu par la distance au bord). `color(i, R)` donne la
 * couleur au pixel `i` pour une touche de rayon `R`. Déterministe.
 */
export function silhouette(s: Subject, side: number, color: (i: number, R: number) => [number, number, number]): { x: number; y: number; R: number; hard: number; color: [number, number, number] }[] {
  const { w, h, din } = s, N = w * h;
  const cov = new Float32Array(N);
  const out: { x: number; y: number; R: number; hard: number; color: [number, number, number] }[] = [];
  const hard = 0.7;
  const radii = [side / 22, side / 44, side / 90, Math.max(0.9, side / 220)];
  for (const R0 of radii) {
    const step = Math.max(1, Math.round(R0 * 0.9));
    for (let gy = 0; gy < h; gy += step) for (let gx = 0; gx < w; gx += step) {
      // Pixel du sujet le moins couvert de la cellule (au plus profond à égalité).
      let wi = -1;
      for (let y = gy; y < Math.min(h, gy + step); y++) for (let x = gx; x < Math.min(w, gx + step); x++) {
        const i = y * w + x;
        if (!(din[i] > 0) || cov[i] >= 0.92) continue;
        if (wi < 0 || cov[i] < cov[wi] - 1e-6 || (Math.abs(cov[i] - cov[wi]) <= 1e-6 && din[i] > din[wi])) wi = i;
      }
      if (wi < 0) continue;
      // Centre : au milieu de la cellule s'il est dans le sujet (touches régulières), sinon le pixel trouvé.
      let cx = gx + (Math.min(w, gx + step) - gx - 1) / 2, cy = gy + (Math.min(h, gy + step) - gy - 1) / 2;
      const ci = Math.round(cy) * w + Math.round(cx);
      if (!(din[ci] > 0) || cov[ci] >= 0.92) { cx = wi % w; cy = Math.floor(wi / w); }
      const f = s.fit([cx, cy, 1], R0);
      if (!f) continue;
      const R = R0 * f.scale;
      if (R < 0.6) continue;
      const i0 = Math.round(cy) * w + Math.round(cx);
      out.push({ x: cx, y: cy, R, hard, color: color(i0, R) });
      const X0 = Math.max(0, Math.floor(cx - R)), X1 = Math.min(w - 1, Math.ceil(cx + R)), Y0 = Math.max(0, Math.floor(cy - R)), Y1 = Math.min(h - 1, Math.ceil(cy + R));
      for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
        const d = Math.hypot(x - cx, y - cy) / R;
        const a = d <= hard ? 1 : d >= 1 ? 0 : (1 - d) / (1 - hard);
        const i = y * w + x;
        cov[i] = cov[i] + (1 - cov[i]) * a;
      }
    }
  }
  return out;
}
