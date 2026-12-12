/**
 * Hachures : l'image rendue comme une gravure ou un dessin à la plume. Rien que des traits droits, nets et
 * parallèles, d'encre sur papier ; c'est leur densité qui fait la valeur :
 *
 * - la clarté de l'image (lissée à l'échelle de l'écart entre deux traits, niveaux étirés) donne un ton 0..1 ;
 * - trois couches de traits, chacune dans sa direction (la première, puis croisée à 90°, puis à 45°) ; une couche
 *   commence par un trait sur deux là où le ton passe son premier seuil, puis tous ses traits là où il passe le
 *   second : six paliers de valeur, du papier nu au noir croisé trois fois ;
 * - direction de la première couche : le long des formes (`hatchFollow`, défaut) — l'image est découpée en
 *   plages (grille irrégulière), chacune hachurée selon l'orientation de ses contours (tenseur de structure,
 *   angle arrondi au 15°) — ou fixe (`hatchAngle`, défaut 45°, partout) ;
 * - les traits d'une même direction sont posés sur un réseau de lignes commun à toute l'image : deux plages
 *   voisines de même direction se prolongent, leurs traits se rejoignent en un seul ;
 * - aspect fait main : longueur bornée (un trait long est coupé en gestes de plume), bouts qui dépassent ou
 *   s'arrêtent un peu court, léger décalage, très légère courbure et inclinaison, tirés de la graine.
 *
 * Encre sombre par défaut (`ink`, #rrggbb) ou couleur de l'image (`ink: "image"`, assombrie selon la couche) ;
 * papier `background` (défaut #f6f2e8). Sujet (masque) : `garder` hachure tout, un peu plus clair au fond ;
 * `simplifier` hachure le fond d'après sa version adoucie, en direction fixe et à densité moitié, sans troisième
 * couche ; `retirer` ne hachure que le sujet, sur une sous-couche de papier qui épouse la silhouette (le reste est
 * transparent).
 *
 * Chaque trait est un tracé plein (disque net, opaque, épaisseur constante, `flatten: false` : il reste un trait,
 * sans fusion dans les aplats) : quelques milliers de segments, exportés en SVG comme de simples tracés joints.
 * Algorithme propre au projet, déterministe (graine). Fonction pure, utilisable dans le navigateur et dans Node.
 */
import { prepareCost, prepareImage } from "./prefilter";
import { blurImg, finish, hex, PlanProgress, rng, toFloat, type Img, type PainterlyOptions, type PainterlyResult, type PaintHooks, type PaintSource } from "./painterly";
import { silhouette, simplifyBackground, subjectOf } from "./subject";

/** Encre et papier par défaut. */
export const HATCH_INK = "#1f1b24";
export const HATCH_PAPER = "#f6f2e8";

/** Pointe carrée (papier). */
const SQUARE = "M0,0 L100,0 L100,100 L0,100 Z";

/** Seuils de ton (0 papier .. 1 noir) de chaque couche : un trait sur deux, puis tous. */
const STEPS: readonly [number, number][] = [[0.12, 0.28], [0.45, 0.58], [0.74, 0.86]];
/** Décalage de direction de chaque couche, en pas de 15°. */
const LAYER_TURN = [0, 6, 3];
const ANGLES = 12;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

function parseHex(s: string | undefined): [number, number, number] | null {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s ?? "");
  return m ? [parseInt(m[1], 16) / 255, parseInt(m[2], 16) / 255, parseInt(m[3], 16) / 255] : null;
}

/** Flou gaussien d'un canal (bords répétés). */
function blurMono(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const im = blurImg({ w, h, r: src, g: src, b: src }, sigma);
  return im.r;
}

/**
 * Contours : arêtes nettes de la clarté (gradient de Sobel, maxima locaux, double seuil relatif aux arêtes de
 * l'image), chaînées de proche en proche puis simplifiées (Ramer–Douglas–Peucker) en lignes brisées. `keep(i)` :
 * pixels permis. Les chaînes plus courtes que `minLen` px sont ignorées.
 */
export function edgeChains(L: Float32Array, w: number, h: number, quantile: number, minLen: number, keep: ((i: number) => boolean) | null): number[][] {
  const N = w * h;
  const mag = new Float32Array(N), dir = new Uint8Array(N);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const g = (xx: number, yy: number) => L[yy * w + xx];
    const gx = g(x + 1, y - 1) + 2 * g(x + 1, y) + g(x + 1, y + 1) - g(x - 1, y - 1) - 2 * g(x - 1, y) - g(x - 1, y + 1);
    const gy = g(x - 1, y + 1) + 2 * g(x, y + 1) + g(x + 1, y + 1) - g(x - 1, y - 1) - 2 * g(x, y - 1) - g(x + 1, y - 1);
    const i = y * w + x;
    mag[i] = Math.hypot(gx, gy);
    // Direction du gradient en 4 secteurs : 0 horizontal, 1 diagonale descendante, 2 vertical, 3 diagonale montante.
    const a = ((Math.atan2(gy, gx) * 180) / Math.PI + 180) % 180;
    dir[i] = a < 22.5 || a >= 157.5 ? 0 : a < 67.5 ? 1 : a < 112.5 ? 2 : 3;
  }
  const off = [[1, 0], [1, 1], [0, 1], [-1, 1]];
  const nms = new Float32Array(N);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, m = mag[i];
    if (!m) continue;
    const [ox, oy] = off[dir[i]];
    if (m >= mag[i + oy * w + ox] && m > mag[i - oy * w - ox]) nms[i] = m;
  }
  // Seuils : quantile des maxima non nuls, avec un plancher (une image unie n'a pas de contour).
  const vals: number[] = [];
  for (let i = 0; i < N; i++) if (nms[i] > 0 && (!keep || keep(i))) vals.push(nms[i]);
  if (!vals.length) return [];
  vals.sort((a, b) => a - b);
  const hi = Math.max(0.35, vals[Math.min(vals.length - 1, Math.floor(quantile * vals.length))]), lo = hi * 0.45;
  const E = new Uint8Array(N);
  const stack: number[] = [];
  for (let i = 0; i < N; i++) if (nms[i] >= hi && (!keep || keep(i))) { E[i] = 2; stack.push(i); }
  while (stack.length) {
    const i = stack.pop()!, x = i % w, y = (i - x) / w;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const j = yy * w + xx;
      if (!E[j] && nms[j] >= lo && (!keep || keep(j))) { E[j] = 2; stack.push(j); }
    }
  }
  // Chaînage : on part des bouts (un seul voisin), puis de ce qui reste (boucles).
  const nb = (i: number) => {
    const x = i % w, y = (i - x) / w, out: number[] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && yy >= 0 && xx < w && yy < h && E[yy * w + xx] === 2) out.push(yy * w + xx);
    }
    return out;
  };
  const chains: number[][] = [];
  const walk = (start: number) => {
    const c = [start];
    E[start] = 1;
    let cur = start, px = 0, py = 0;
    for (;;) {
      const n = nb(cur);
      if (!n.length) break;
      // Voisin qui prolonge le mieux la direction en cours.
      const cx = cur % w, cy = (cur - cx) / w;
      let best = n[0], bs = -Infinity;
      for (const j of n) {
        const jx = j % w, jy = (j - jx) / w, vx = jx - cx, vy = jy - cy;
        const sc = (vx * px + vy * py) / Math.hypot(vx, vy) - 0.01 * Math.hypot(vx, vy);
        if (sc > bs) { bs = sc; best = j; }
      }
      const bx = best % w, by = (best - bx) / w;
      px = bx - cx; py = by - cy;
      E[best] = 1;
      c.push(best);
      cur = best;
    }
    if (c.length < 2) return;
    const pts: [number, number][] = c.map((i) => [i % w, Math.floor(i / w)]);
    let len = 0;
    for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    if (len < minLen) return;
    chains.push(rdp(pts, 0.75).flat());
  };
  for (let i = 0; i < N; i++) if (E[i] === 2 && nb(i).length <= 1) walk(i);
  for (let i = 0; i < N; i++) if (E[i] === 2) walk(i);
  return chains;
}

/** Ramer–Douglas–Peucker. */
function rdp(pts: [number, number][], eps: number): [number, number][] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const st: [number, number][] = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop()!;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const L = Math.hypot(bx - ax, by - ay) || 1;
    let dm = 0, im = -1;
    for (let k = a + 1; k < b; k++) {
      const d = Math.abs((bx - ax) * (ay - pts[k][1]) - (ax - pts[k][0]) * (by - ay)) / L;
      if (d > dm) { dm = d; im = k; }
    }
    if (dm > eps && im > 0) { keep[im] = 1; st.push([a, im], [im, b]); }
  }
  return pts.filter((_, k) => keep[k]);
}


/** Diamètre maximal d'une empreinte rejouée (réglage `size` du pinceau, borné par `sanitizeBrush`). */
export const MAX_STAMP_SIZE = 512;

/**
 * Tuiles de papier (pointe carrée, une empreinte chacune, coordonnées du cadre) qui couvrent un cadre de `w` × `h` px
 * d'analyse à l'échelle `scale` : assez de tuiles pour qu'aucune ne dépasse `MAX_STAMP_SIZE` (une empreinte plus
 * grande serait réduite et laisserait des trous), chacune écrasée au rapport de sa case (en largeur, angle 0, ou en
 * hauteur, angle 90), avec un léger recouvrement.
 */
export function paperTiles(w: number, h: number, scale: number): { x: number; y: number; size: number; roundness: number; angle: number }[] {
  const W = w * scale, H = h * scale, lim = MAX_STAMP_SIZE * 0.96;
  const nx = Math.max(1, Math.ceil(W / lim)), ny = Math.max(1, Math.ceil(H / lim));
  const tw = W / nx, th = H / ny;
  const big = Math.min(MAX_STAMP_SIZE, Math.max(tw, th) * 1.02), small = Math.min(tw, th) * 1.02;
  const out: { x: number; y: number; size: number; roundness: number; angle: number }[] = [];
  for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
    out.push({ x: Math.round((k + 0.5) * tw * 10) / 10, y: Math.round((j + 0.5) * th * 10) / 10, size: Math.round(big * 10) / 10, roundness: Math.round(Math.min(1, small / big) * 1000) / 1000, angle: tw <= th ? 0 : 90 });
  }
  return out;
}

type Seg = { layer: number; a: number; t0: number; t1: number; c: number };

export function hatchImage(src: PaintSource, opts: PainterlyOptions = {}, hooks: PaintHooks = {}): PainterlyResult {
  hooks.progress?.(0);
  const detail = clamp01(opts.detail ?? 0.6);
  const raw = toFloat(src, Math.max(48, Math.min(1200, opts.maxSide ?? 360)));
  const { w, h } = raw;
  const N = w * h;
  const side = Math.max(w, h);
  const scale = (opts.frame ?? 1000) / side;
  const rand = rng(opts.seed ?? 7);
  const maxStrokes = Math.max(1, Math.min(20000, opts.maxStrokes ?? 6000));
  const follow = opts.hatchFollow !== false;
  const baseAngle = Number.isFinite(opts.hatchAngle) ? Number(opts.hatchAngle) : 45;
  const baseIdx = ((Math.round(baseAngle / 15) % ANGLES) + ANGLES) % ANGLES;
  const inkImage = opts.ink === "image";
  const ink = parseHex(opts.ink) ?? parseHex(HATCH_INK)!;
  const paper = parseHex(opts.background) ?? parseHex(HATCH_PAPER)!;
  // Écart entre deux traits voisins d'une couche (px d'analyse) et épaisseur de l'encre.
  const s = side / (70 + 90 * detail);
  const lw = Math.max(0.45, s * 0.24);
  // Plages d'orientation : grille irrégulière.
  const P = side / (8 + 8 * detail);

  const blurC = (sigma: number) => N * (sigma < 0.3 ? 0.5 : 1.3 * (2 * Math.ceil(sigma * 2.5) + 1) + 1);
  const prog = new PlanProgress(hooks.progress, [prepareCost(w, h, opts), 3 * blurC(s * 0.5) + 10 * N, follow ? 3 * blurC(P * 0.5) + 30 * N : N, 40 * N, 40 * N, 40 * N, 40 * N, 25 * N, 20 * N]);

  // ---------------------------------------------------------------- image, sujet, ton
  prog.next();
  let im: Img = prepareImage(raw, opts, prog.f);
  const subj = subjectOf(opts, w, h);
  const retire = subj?.mode === "retirer";
  let bgOnly: Img | null = null;
  if (subj?.mode === "simplifier") ({ im, bg: bgOnly } = simplifyBackground(im, subj, side / 40));

  prog.next();
  /** Ton (0 papier .. 1 noir) : clarté lissée, niveaux étirés (2 % et 98 %) sur la zone hachurée. */
  const toneOf = (img: Img): Float32Array => {
    const L = new Float32Array(N);
    for (let i = 0; i < N; i++) L[i] = lum(img.r[i], img.g[i], img.b[i]);
    const Lb = blurMono(L, w, h, Math.max(0.5, s * 0.5));
    const hist = new Uint32Array(256);
    let n = 0;
    for (let i = 0; i < N; i++) {
      if (retire && !subj!.inside(i)) continue;
      hist[Math.min(255, Math.max(0, Math.round(Lb[i] * 255)))]++; n++;
    }
    const pct = (q: number) => { let acc = 0; for (let k = 0; k < 256; k++) { acc += hist[k]; if (acc >= q * n) return k / 255; } return 1; };
    let lo = pct(0.02), hi = pct(0.98);
    if (hi - lo < 0.2) { const m = (hi + lo) / 2; lo = Math.max(0, m - 0.1); hi = Math.min(1, m + 0.1); }
    const D = new Float32Array(N);
    for (let i = 0; i < N; i++) D[i] = Math.pow(1 - clamp01((Lb[i] - lo) / (hi - lo)), 1.6);
    return D;
  };
  const tone = toneOf(im);
  const toneBg = bgOnly ? toneOf(bgOnly) : null;

  // ---------------------------------------------------------------- contours
  prog.next();
  const inSubj = subj && subj.mode !== "garder" ? subj.inside : null;
  const Lc = new Float32Array(N);
  for (let i = 0; i < N; i++) Lc[i] = lum(im.r[i], im.g[i], im.b[i]);
  const minLen = Math.max(3, s * 1.2);
  const chains = edgeChains(blurMono(Lc, w, h, Math.max(0.7, s * 0.25)), w, h, 0.86 - 0.12 * detail, minLen, inSubj);
  // Sujet détouré ou fond simplifié : la silhouette est cernée.
  if (subj && subj.mode !== "garder") chains.unshift(...edgeChains(subj.m, w, h, 0.3, minLen, null));

  // ---------------------------------------------------------------- plages et orientation
  prog.next();
  type Patch = { a: number; x0: number; y0: number; x1: number; y1: number };
  const patches: Patch[] = [];
  const owner = new Int32Array(N).fill(-1);
  const BG = -2;
  if (follow) {
    // Tenseur de structure de la clarté, lissé à l'échelle des plages : direction des contours (isophotes).
    const L = new Float32Array(N);
    for (let i = 0; i < N; i++) L[i] = lum(im.r[i], im.g[i], im.b[i]);
    const Ls = blurMono(L, w, h, Math.max(0.7, s * 0.4));
    const jxx = new Float32Array(N), jxy = new Float32Array(N), jyy = new Float32Array(N);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const xm = Math.max(0, x - 1), xp = Math.min(w - 1, x + 1), ym = Math.max(0, y - 1), yp = Math.min(h - 1, y + 1);
      const gx = Ls[y * w + xp] - Ls[y * w + xm], gy = Ls[yp * w + x] - Ls[ym * w + x];
      const i = y * w + x;
      jxx[i] = gx * gx; jxy[i] = gx * gy; jyy[i] = gy * gy;
    }
    const sx = blurMono(jxx, w, h, P * 0.5), sxy = blurMono(jxy, w, h, P * 0.5), sy = blurMono(jyy, w, h, P * 0.5);
    let mean = 0;
    for (let i = 0; i < N; i++) mean += sx[i] + sy[i];
    mean /= N;
    // Germes : grille de pas P, décalés au hasard ; chaque pixel va au germe le plus proche (3 × 3 cellules).
    const gw = Math.ceil(w / P), gh = Math.ceil(h / P);
    const seeds: [number, number][] = [];
    for (let j = 0; j < gh; j++) for (let k = 0; k < gw; k++) {
      seeds.push([Math.min(w - 1, (k + 0.5 + (rand() - 0.5) * 0.7) * P), Math.min(h - 1, (j + 0.5 + (rand() - 0.5) * 0.7) * P)]);
    }
    for (const [x, y] of seeds) {
      const i = Math.round(y) * w + Math.round(x);
      const a = sx[i], b = sxy[i], c = sy[i];
      const tr = a + c, coh = Math.hypot(a - c, 2 * b) / (tr + 1e-9);
      let idx = baseIdx;
      if (tr > 0.3 * mean && coh > 0.35) {
        // Direction du gradient dominant, puis l'isophote (perpendiculaire), en degrés à l'écran (y vers le haut).
        const g = 0.5 * Math.atan2(2 * b, a - c);
        const iso = g + Math.PI / 2;
        const deg = (-iso * 180) / Math.PI;
        idx = ((Math.round(deg / 15) % ANGLES) + ANGLES) % ANGLES;
      }
      patches.push({ a: idx, x0: w, y0: h, x1: -1, y1: -1 });
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const gx = Math.floor(x / P), gy = Math.floor(y / P);
      let best = -1, bd = Infinity;
      for (let j = Math.max(0, gy - 1); j <= Math.min(gh - 1, gy + 1); j++) for (let k = Math.max(0, gx - 1); k <= Math.min(gw - 1, gx + 1); k++) {
        const q = j * gw + k, d = (seeds[q][0] - x) ** 2 + (seeds[q][1] - y) ** 2;
        if (d < bd) { bd = d; best = q; }
      }
      owner[y * w + x] = best;
    }
  } else {
    patches.push({ a: baseIdx, x0: w, y0: h, x1: -1, y1: -1 });
    owner.fill(0);
  }
  // Sujet : hors du sujet, rien (retirer) ou la plage du fond (simplifier : direction fixe).
  if (subj && subj.mode !== "garder") {
    for (let i = 0; i < N; i++) if (!subj.inside(i)) owner[i] = retire ? -1 : BG;
  }
  const bgPatch = patches.length;
  if (subj?.mode === "simplifier") patches.push({ a: baseIdx, x0: w, y0: h, x1: -1, y1: -1 });
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let o = owner[y * w + x];
    if (o === -1) continue;
    if (o === BG) o = bgPatch;
    const p = patches[o];
    if (x < p.x0) p.x0 = x; if (x > p.x1) p.x1 = x; if (y < p.y0) p.y0 = y; if (y > p.y1) p.y1 = y;
  }

  // ---------------------------------------------------------------- réseau de lignes, segments
  // Décalage du réseau de chaque couche et direction (tiré de la graine).
  const phase: number[][] = [];
  for (let l = 0; l < 3; l++) { phase.push([]); for (let a = 0; a < ANGLES; a++) phase[l].push(rand() * s); }
  const segs: Seg[] = [];
  const garderBg = subj?.mode === "garder";
  for (let layer = 0; layer < 3; layer++) {
    prog.next();
    // Runs par ligne du réseau : clé (direction, indice de ligne).
    const runs = new Map<number, [number, number][]>();
    patches.forEach((p, pi) => {
      if (p.x1 < p.x0) return;
      if (pi === bgPatch && layer === 2) return;
      const isBg = pi === bgPatch;
      const a = (p.a + LAYER_TURN[layer]) % ANGLES;
      const th = (a * 15 * Math.PI) / 180;
      const dx = Math.cos(th), dy = -Math.sin(th), nx = -dy, ny = dx;
      let cmin = Infinity, cmax = -Infinity, tmin = Infinity, tmax = -Infinity;
      for (const [x, y] of [[p.x0, p.y0], [p.x1 + 1, p.y0], [p.x0, p.y1 + 1], [p.x1 + 1, p.y1 + 1]]) {
        const c = x * nx + y * ny, t = x * dx + y * dy;
        cmin = Math.min(cmin, c); cmax = Math.max(cmax, c); tmin = Math.min(tmin, t); tmax = Math.max(tmax, t);
      }
      const ph = phase[layer][a];
      const T = isBg ? toneBg! : tone;
      for (let k = Math.ceil((cmin - ph) / s); k <= Math.floor((cmax - ph) / s); k++) {
        // Fond simplifié : une ligne sur deux seulement.
        if (isBg && k & 1) continue;
        const thr = STEPS[layer][k & 1];
        const c = k * s + ph;
        let on = false, t0 = 0;
        const key = a * 100000 + k + 50000;
        const list = runs.get(key) ?? [];
        for (let t = tmin; t <= tmax + 0.5; t += 0.75) {
          const x = c * nx + t * dx, y = c * ny + t * dy;
          const xi = Math.round(x), yi = Math.round(y);
          let ok = false;
          if (xi >= 0 && yi >= 0 && xi < w && yi < h) {
            const i = yi * w + xi;
            let o = owner[i];
            if (o === BG) o = bgPatch;
            if (o === pi) {
              const tr = thr + (garderBg && !subj!.inside(i) ? 0.05 : 0);
              ok = T[i] > (on ? tr - 0.04 : tr + 0.02);
            }
          }
          if (ok && !on) { on = true; t0 = t; }
          else if (!ok && on) { on = false; list.push([t0, t - 0.75]); }
        }
        if (on) list.push([t0, tmax]);
        if (list.length) runs.set(key, list);
      }
    });
    // Runs voisins d'une même ligne réunis (plages qui se suivent, petits trous), trop courts ignorés.
    for (const [key, list] of runs) {
      const a = Math.floor(key / 100000), k = key - a * 100000 - 50000;
      list.sort((u, v) => u[0] - v[0]);
      const merged: [number, number][] = [];
      for (const r of list) {
        const last = merged[merged.length - 1];
        if (last && r[0] - last[1] <= Math.max(1.6, s * 0.35)) last[1] = Math.max(last[1], r[1]);
        else merged.push([r[0], r[1]]);
      }
      for (const [t0, t1] of merged) if (t1 - t0 >= Math.max(1, s * 0.5)) segs.push({ layer, a, t0, t1, c: k * s + phase[layer][a] });
    }
  }

  // ---------------------------------------------------------------- gestes de plume
  prog.next();
  type Line = { layer: number; pts: number[]; mx: number; my: number };
  const lines: Line[] = [];
  const clampX = (v: number) => Math.min(w - 0.5, Math.max(0.5, v)), clampY = (v: number) => Math.min(h - 0.5, Math.max(0.5, v));
  const tight = !!subj && subj.mode !== "garder";
  for (const sg of segs) {
    const th = (sg.a * 15 * Math.PI) / 180;
    const dx = Math.cos(th), dy = -Math.sin(th), nx = -dy, ny = dx;
    // Trait long : coupé en gestes de plume de longueur bornée.
    const len = sg.t1 - sg.t0;
    const maxLen = side * (0.1 + 0.1 * rand());
    const parts = Math.max(1, Math.ceil(len / maxLen));
    for (let q = 0; q < parts; q++) {
      let t0 = sg.t0 + (len * q) / parts, t1 = sg.t0 + (len * (q + 1)) / parts;
      // Bouts : un peu plus court ou un peu plus long (jamais plus long en dehors d'un sujet détouré).
      const e0 = (rand() - (tight ? 1 : 0.45)) * s * 0.5, e1 = (rand() - (tight ? 1 : 0.45)) * s * 0.5;
      if (q > 0) t0 += Math.abs(e0) * 0.3; else t0 -= e0;
      if (q < parts - 1) t1 -= Math.abs(e1) * 0.3; else t1 += e1;
      if (t1 - t0 < 0.8) continue;
      const off = (rand() - 0.5) * s * 0.22;
      // Légère inclinaison (±1,2°) autour du milieu, légère courbure.
      const tilt = (rand() - 0.5) * 0.042;
      const tm = (t0 + t1) / 2, half = (t1 - t0) / 2;
      const P0 = { x: (sg.c + off) * nx + tm * dx, y: (sg.c + off) * ny + tm * dy };
      const ex = dx + nx * tilt, ey = dy + ny * tilt;
      const ax = clampX(P0.x - ex * half), ay = clampY(P0.y - ey * half), bx = clampX(P0.x + ex * half), by = clampY(P0.y + ey * half);
      const pts = [ax, ay, 1];
      if (t1 - t0 > 4 * s) {
        const bow = (rand() - 0.5) * s * 0.25;
        pts.push(clampX(P0.x + nx * bow), clampY(P0.y + ny * bow), 1);
      }
      pts.push(bx, by, 1);
      lines.push({ layer: sg.layer, pts, mx: P0.x, my: P0.y });
    }
  }
  // Contours (couche -1) : lignes brisées, coupées en gestes de longueur bornée.
  for (const ch of chains) {
    const cut = side * (0.18 + 0.1 * rand());
    let pts: number[] = [ch[0], ch[1], 1], acc = 0;
    for (let k = 2; k < ch.length; k += 2) {
      acc += Math.hypot(ch[k] - ch[k - 2], ch[k + 1] - ch[k - 1]);
      pts.push(ch[k], ch[k + 1], 1);
      if (acc >= cut && k < ch.length - 2) {
        lines.push({ layer: -1, pts, mx: pts[0], my: pts[1] });
        pts = [ch[k], ch[k + 1], 1]; acc = 0;
      }
    }
    if (pts.length >= 6) lines.push({ layer: -1, pts, mx: pts[0], my: pts[1] });
  }
  // Ordre de pose : contours, puis couche par couche, en bandes du haut vers le bas, comme on hachure une planche.
  const band = side / 7;
  lines.sort((u, v) => u.layer - v.layer || Math.floor(u.my / band) - Math.floor(v.my / band) || u.mx - v.mx);

  // ---------------------------------------------------------------- toile simulée et jeu de gestes
  prog.next();
  const cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N);
  cr.fill(paper[0]); cg.fill(paper[1]); cb.fill(paper[2]);
  const out: Record<string, unknown>[] = [];
  let held: Record<string, unknown> = {};
  const emit = (brush: Record<string, unknown>, pts: number[]) => {
    const st: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(brush)) if (held[k] !== v) st[k] = v;
    held = { ...held, ...brush };
    st.pts = pts;
    out.push(st);
  };
  const common = {
    reset: true, tool: "paint", blend: "normal", angle: 0, angleFollow: false, angleJitter: 0, scatter: 0, roundness: 1, spacing: 0.15,
    pressure: false, sizeJitter: 0, tremble: 0, flatten: false,
  };
  const layersInfo: { radius: number; strokes: number; name: string }[] = [];
  const P3 = (x: number, y: number) => [Math.round(x * scale * 10) / 10, Math.round(y * scale * 10) / 10, 1];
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
        cr[i] += (paper[0] - cr[i]) * a; cg[i] += (paper[1] - cg[i]) * a; cb[i] += (paper[2] - cb[i]) * a;
      }
      emit({ ...(n ? {} : common), tip: "", color: paperHex, size: Math.max(1, Math.round(2 * d.R * scale)), hardness: d.hard, opacity: 1 }, P3(d.x, d.y));
      n++;
    }
    layersInfo.push({ radius: Math.round((side / 22) * scale), strokes: n, name: "silhouette" });
  } else {
    // Papier : quelques tuiles jointives (pointe carrée, une empreinte chacune) qui couvrent le cadre.
    const tiles = paperTiles(w, h, scale);
    tiles.forEach((t, n) => emit({ ...(n ? {} : common), tip: SQUARE, color: paperHex, size: t.size, roundness: t.roundness, angle: t.angle, hardness: 1, opacity: 1 }, [t.x, t.y, 1]));
    layersInfo.push({ radius: Math.round(Math.max(...tiles.map((t) => t.size))), strokes: tiles.length, name: "papier" });
  }

  // Traits d'encre : couleur, épaisseur ; simulés sur la toile (disque net le long du segment, anticrénelé).
  const mark = new Int32Array(N).fill(-1), cov = new Float32Array(N);
  const lwc = lw * 1.15;
  const kept = lines.slice(0, Math.max(0, maxStrokes - out.length));
  let id = 0;
  const counts = [0, 0, 0, 0];
  const avgColor = (pts: number[]): [number, number, number] => {
    let r = 0, g = 0, b = 0, n = 0;
    for (let q = 0; q + 3 < pts.length; q += 3) for (const f of [0, 0.5, 1]) {
      const x = pts[q] + (pts[q + 3] - pts[q]) * f, y = pts[q + 1] + (pts[q + 4] - pts[q + 1]) * f;
      const i = Math.min(h - 1, Math.max(0, Math.round(y))) * w + Math.min(w - 1, Math.max(0, Math.round(x)));
      r += im.r[i]; g += im.g[i]; b += im.b[i]; n++;
    }
    return [r / n, g / n, b / n];
  };
  for (const ln of kept) {
    let col = ink;
    if (inkImage) {
      // Encre de couleur : la couleur de l'image sous le trait, plus sombre et plus saturée à chaque couche, en
      // 16 niveaux par canal (couleurs répétées : jeu de gestes et SVG plus légers).
      const [r, g, b] = avgColor(ln.pts);
      const m = (r + g + b) / 3, k = ln.layer < 0 ? 0.42 : 0.62 - 0.12 * ln.layer, sat = 1.25;
      const q = (v: number) => Math.round(clamp01((m + (v - m) * sat) * k) * 15) / 15;
      col = [q(r), q(g), q(b)];
    }
    // Simulation.
    id++;
    const rad = (ln.layer < 0 ? lwc : lw) / 2;
    for (let p = 0; p + 3 < ln.pts.length; p += 3) {
      const ax = ln.pts[p], ay = ln.pts[p + 1], bx = ln.pts[p + 3], by = ln.pts[p + 4];
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 0.5));
      for (let u = 0; u <= n; u++) {
        const x = ax + ((bx - ax) * u) / n, y = ay + ((by - ay) * u) / n;
        for (let yy = Math.max(0, Math.floor(y - rad - 1)); yy <= Math.min(h - 1, Math.ceil(y + rad + 1)); yy++) {
          for (let xx = Math.max(0, Math.floor(x - rad - 1)); xx <= Math.min(w - 1, Math.ceil(x + rad + 1)); xx++) {
            const a = clamp01(rad + 0.5 - Math.hypot(xx - x, yy - y));
            if (a <= 0) continue;
            const i = yy * w + xx;
            if (mark[i] !== id) { mark[i] = id; cov[i] = 0; }
            if (a <= cov[i]) continue;
            const k = (a - cov[i]) / (1 - cov[i] + 1e-6);
            cov[i] = a;
            if (cr[i] < 0) { cr[i] = col[0]; cg[i] = col[1]; cb[i] = col[2]; continue; }
            cr[i] += (col[0] - cr[i]) * k; cg[i] += (col[1] - cg[i]) * k; cb[i] += (col[2] - cb[i]) * k;
          }
        }
      }
    }
    const pts: number[] = [];
    for (let p = 0; p < ln.pts.length; p += 3) pts.push(...P3(ln.pts[p], ln.pts[p + 1]));
    emit({ tip: "", angle: 0, roundness: 1, color: hex(col[0], col[1], col[2]), size: Math.round((ln.layer < 0 ? lwc : lw) * scale * 100) / 100, hardness: 1, opacity: 1 }, pts);
    counts[ln.layer + 1]++;
  }
  ["contours", "hachures", "contre-hachures", "diagonales"].forEach((name, l) => layersInfo.push({ radius: Math.round((l ? lw : lwc) * scale * 100) / 100, strokes: counts[l], name }));
  hooks.progress?.(1);
  // Écart : toile et image vues à l'échelle des hachures (le ton, pas chaque trait) ; aperçu de la toile nette.
  const only = retire ? subj!.inside : null;
  const sig = Math.max(0.6, s * 0.7);
  const fix = (c: Float32Array) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) o[i] = c[i] < 0 ? paper[0] : c[i]; return o; };
  const cv = blurImg({ w, h, r: fix(cr), g: fix(cg), b: fix(cb) }, sig);
  const { error } = finish(blurImg(im, sig), cv.r, cv.g, cv.b, only, false);
  const { preview } = finish(im, cr, cg, cb, only, opts.preview);
  return { width: Math.round(w * scale), height: Math.round(h * scale), strokes: out, error, layers: layersInfo, preview, subject: subj?.coverage };
}
