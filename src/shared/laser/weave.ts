/**
 * Décors « tissus » en aplats deux tons (pied-de-poule, prince-de-Galles, vichy…) : une grille de fils, chaque case
 * foncée (gravée en surface) ou claire (bois laissé nu), tracée en contours fermés à remplir (règle pair-impair).
 *
 * Les armures sont celles du tissage : sergé 2/2 (pied-de-poule, prince-de-Galles, écossais, chevrons) ou toile
 * (vichy), avec une suite de fils foncés et clairs en chaîne comme en trame. Repère SVG, millimètres.
 */

export type Pt = [number, number];
export type Ring = Pt[];

type Weave = {
  /** Largeur du motif (raccord) en mm par défaut ; les cases sont carrées. */
  pas: number;
  /** Nombre de fils (cases) dans un raccord, en largeur et en hauteur. */
  tile: [number, number];
  /** Case (i, j) foncée ? (i vers la droite, j vers le bas, entiers ≥ 0). */
  dark: (i: number, j: number) => boolean;
};

const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Sergé 2/2 : le fil de chaîne passe dessus deux fois sur quatre, en diagonale. */
const twill = (i: number, j: number) => mod(i + j, 4) < 2;
/** Couleur d'une case d'un tissu sergé : fil de chaîne (colonne) s'il est dessus, sinon fil de trame (ligne). */
const woven = (warp: (k: number) => boolean, weft: (k: number) => boolean) => (i: number, j: number) => (twill(i, j) ? warp(i) : weft(j));
/** Suite de fils `[foncés, clairs, foncés, …]` répétée : le fil k est-il foncé ? */
const sett = (runs: number[]) => {
  const total = runs.reduce((s, n) => s + n, 0);
  const dark: boolean[] = [];
  runs.forEach((n, r) => {
    for (let k = 0; k < n; k++) dark.push(r % 2 === 0);
  });
  return (k: number) => dark[mod(k, total)];
};

/** Jacquard : bande de zigzag, cœurs, zigzag, étoiles (raccord de 8 mailles sur 23 rangs). */
const JACQUARD = [
  "#...#...",
  ".#.#.#.#",
  "..#...#.",
  "........",
  ".##.##..",
  "#######.",
  "#######.",
  ".#####..",
  "..###...",
  "...#....",
  "........",
  "..#...#.",
  ".#.#.#.#",
  "#...#...",
  "........",
  "...#....",
  ".#.#.#..",
  "..###...",
  "#######.",
  "..###...",
  ".#.#.#..",
  "...#....",
  "........",
];

const houndstooth = sett([4, 4]);
const glen = (k: number) => (mod(k, 32) < 16 ? mod(k, 8) < 4 : mod(k, 4) < 2);
const tartan = sett([10, 4, 2, 4]);
const gingham = (k: number) => mod(k, 12) < 6;

export const WEAVES: Record<string, Weave> = {
  "pied-de-poule": { pas: 8, tile: [8, 8], dark: woven(houndstooth, houndstooth) },
  "prince-de-galles": { pas: 24, tile: [32, 32], dark: woven(glen, glen) },
  vichy: {
    pas: 12,
    tile: [12, 12],
    // toile : là où chaîne et trame sont foncées, la case est pleine ; là où une seule l'est, un fil sur deux
    dark: (i, j) => (gingham(i) && gingham(j) ? true : gingham(i) ? mod(i, 2) === 0 : gingham(j) ? mod(j, 2) === 0 : false),
  },
  ecossais: { pas: 16, tile: [20, 20], dark: woven(tartan, tartan) },
  tweed: {
    pas: 9,
    tile: [12, 4],
    // sergé dont la diagonale s'inverse toutes les six colonnes : arêtes de poisson
    dark: (i, j) => (mod(Math.floor(i / 6), 2) ? mod(-i + j, 4) < 2 : mod(i + j, 4) < 2),
  },
  damier: { pas: 10, tile: [2, 2], dark: (i, j) => mod(i + j, 2) === 0 },
  jacquard: { pas: 12, tile: [8, 23], dark: (i, j) => JACQUARD[mod(j, 23)][mod(i, 8)] === "#" },
};

export const isWeave = (id: string) => Object.prototype.hasOwnProperty.call(WEAVES, id);

export type WeaveOptions = { pas?: number; inverse?: boolean };

/** Plus petite case de la grille fine (zones non rectangulaires) : 0,3 mm, sous le trait du laser à l'œil. */
const FINE = 0.3;
/** Cases au plus (grille fine) : au-delà, la grille fine est relâchée. */
const MAX_CELLS = 1_200_000;

/** Intervalles [x0, x1] d'une ligne horizontale y à l'intérieur d'un polygone (règle pair-impair). */
function spans(poly: Pt[], y: number): number[] {
  const xs: number[] = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
  }
  return xs.sort((a, b) => a - b);
}
const inSpans = (xs: number[], x: number) => {
  let inside = false;
  for (const v of xs) {
    if (v > x) break;
    inside = !inside;
  }
  return inside;
};

/** Polygone rectangle aligné sur les axes ? Renvoie [x0, y0, x1, y1]. */
function axisRect(poly: Pt[]): [number, number, number, number] | null {
  if (poly.length !== 4) return null;
  const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const ok = poly.every(([x, y]) => (Math.abs(x - x0) < 1e-6 || Math.abs(x - x1) < 1e-6) && (Math.abs(y - y0) < 1e-6 || Math.abs(y - y1) < 1e-6));
  return ok ? [x0, y0, x1, y1] : null;
}

/**
 * Contours des cases foncées d'une grille `nx` × `ny` (cases de `cw` × `ch` mm à partir de (x0, y0)), coordonnées
 * bornées à `clip`. Deux cases qui ne se touchent que par un coin restent séparées. Sommets alignés retirés.
 */
function trace(nx: number, ny: number, on: (i: number, j: number) => boolean, x0: number, y0: number, cw: number, ch: number, clip: [number, number, number, number]): Ring[] {
  const W = nx + 1;
  // arêtes orientées (case foncée à droite, sens horaire à l'écran) : deux au plus partent d'un sommet
  const out = new Map<number, number[]>();
  const add = (a: number, b: number) => {
    const l = out.get(a);
    if (l) l.push(b);
    else out.set(a, [b]);
  };
  const grid: Uint8Array = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) grid[j * nx + i] = on(i, j) ? 1 : 0;
  const g = (i: number, j: number) => i >= 0 && j >= 0 && i < nx && j < ny && grid[j * nx + i] === 1;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      if (!grid[j * nx + i]) continue;
      if (!g(i, j - 1)) add(j * W + i, j * W + i + 1);
      if (!g(i + 1, j)) add(j * W + i + 1, (j + 1) * W + i + 1);
      if (!g(i, j + 1)) add((j + 1) * W + i + 1, (j + 1) * W + i);
      if (!g(i - 1, j)) add((j + 1) * W + i, j * W + i);
    }
  const rings: Ring[] = [];
  const vx = (v: number) => v % W, vy = (v: number) => Math.floor(v / W);
  const [cx0, cy0, cx1, cy1] = clip;
  const X = (i: number) => Math.round(Math.min(cx1, Math.max(cx0, x0 + i * cw)) * 100) / 100;
  const Y = (j: number) => Math.round(Math.min(cy1, Math.max(cy0, y0 + j * ch)) * 100) / 100;
  for (const [start, list] of out) {
    while (list.length) {
      const verts: number[] = [start];
      let prev = start;
      let cur = list.pop()!;
      let guard = 0;
      while (cur !== start && guard++ < 4_000_000) {
        verts.push(cur);
        const next = out.get(cur);
        if (!next || !next.length) break;
        let k = 0;
        if (next.length > 1) {
          // sommet en selle : on tourne au plus serré (à droite), les cases en diagonale restent séparées
          const dx = vx(cur) - vx(prev), dy = vy(cur) - vy(prev);
          const right = next.findIndex((n) => vx(n) - vx(cur) === -dy && vy(n) - vy(cur) === dx);
          k = right >= 0 ? right : 0;
        }
        prev = cur;
        cur = next.splice(k, 1)[0];
      }
      // sommets alignés retirés
      const n = verts.length;
      const ring: Ring = [];
      for (let k = 0; k < n; k++) {
        const a = verts[(k + n - 1) % n], b = verts[k], c = verts[(k + 1) % n];
        const d1x = vx(b) - vx(a), d1y = vy(b) - vy(a), d2x = vx(c) - vx(b), d2y = vy(c) - vy(b);
        if (d1x * d2y - d1y * d2x !== 0) ring.push([X(vx(b)), Y(vy(b))]);
      }
      // bornées au cadre, des cases au bord peuvent s'aplatir : on les retire
      if (ring.length >= 3 && Math.abs(ringArea(ring)) > 1e-4) rings.push(ring);
    }
  }
  return rings;
}

function ringArea(r: Ring): number {
  let s = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
  return s / 2;
}

/**
 * Aplats d'un tissu dans un polygone `zone` (mm), hors des `reserves` (trous, médaillons) : contours fermés à remplir
 * en pair-impair. Le raccord part du coin haut gauche de la zone. Rectangle sans réserve : cases exactes, bornées au
 * cadre ; autre forme : grille fine (0,3 mm au plus), le bord de la zone suit le contour en marches fines.
 */
export function weaveRings(id: string, zone: Pt[], o: WeaveOptions = {}, reserves: Pt[][] = []): Ring[] {
  const wv = WEAVES[id];
  if (!wv || zone.length < 3) return [];
  const pas = Number.isFinite(o.pas) && (o.pas as number) > 0 ? Math.max(2, Math.min(120, o.pas as number)) : wv.pas;
  // cases carrées : un fil a la même largeur en chaîne et en trame
  const cw = pas / wv.tile[0], ch = cw;
  const xs = zone.map((p) => p[0]), ys = zone.map((p) => p[1]);
  const bx0 = Math.min(...xs), by0 = Math.min(...ys), bx1 = Math.max(...xs), by1 = Math.max(...ys);
  if (!(bx1 - bx0 > 0.5 && by1 - by0 > 0.5)) return [];
  const inv = !!o.inverse;
  const rect = reserves.length ? null : axisRect(zone);
  if (rect) {
    const nx = Math.ceil((bx1 - bx0) / cw - 1e-9), ny = Math.ceil((by1 - by0) / ch - 1e-9);
    return trace(nx, ny, (i, j) => wv.dark(i, j) !== inv, bx0, by0, cw, ch, [bx0, by0, bx1, by1]);
  }
  // grille fine : k sous-cases par fil, intérieur par balayage horizontal (zone moins réserves)
  let k = Math.max(1, Math.ceil(Math.max(cw, ch) / FINE));
  while (k > 1 && Math.ceil((bx1 - bx0) / (cw / k)) * Math.ceil((by1 - by0) / (ch / k)) > MAX_CELLS) k--;
  const fw = cw / k, fh = ch / k;
  const nx = Math.ceil((bx1 - bx0) / fw - 1e-9), ny = Math.ceil((by1 - by0) / fh - 1e-9);
  const rows: { z: number[]; r: number[][] }[] = [];
  for (let j = 0; j < ny; j++) {
    const y = by0 + (j + 0.5) * fh;
    rows.push({ z: spans(zone, y), r: reserves.map((r) => spans(r, y)) });
  }
  const on = (i: number, j: number) => {
    const x = bx0 + (i + 0.5) * fw;
    const row = rows[j];
    if (!inSpans(row.z, x)) return false;
    for (const r of row.r) if (inSpans(r, x)) return false;
    return wv.dark(Math.floor(i / k), Math.floor(j / k)) !== inv;
  };
  // miettes au bord de la zone (bouts de case coupés par le contour) : retirées
  const crumb = Math.min(0.25, cw * ch * 0.2);
  return trace(nx, ny, on, bx0, by0, fw, fh, [bx0, by0, bx1, by1]).filter((r) => Math.abs(ringArea(r)) >= crumb);
}

/** Surface couverte par des contours pair-impair (mm²) : pour estimer une durée de gravure. */
export function ringsArea(rings: Ring[]): number {
  // contours tracés : les trous tournent dans l'autre sens, la somme signée donne l'aire nette
  return Math.abs(rings.reduce((s, r) => s + ringArea(r), 0));
}

/** Hachures horizontales d'aplats pair-impair, écart `step` mm : segments [[x, y], [x, y]] (aperçu 3D, JSONata). */
export function hatchRings(rings: Ring[], step: number): Pt[][] {
  const out: Pt[][] = [];
  if (!(step > 0)) return out;
  let minY = Infinity, maxY = -Infinity;
  for (const r of rings) for (const p of r) {
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  if (!Number.isFinite(minY)) return out;
  for (let y = minY + step / 2; y < maxY; y += step) {
    const xs: number[] = [];
    for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
    }
    xs.sort((a, b) => a - b);
    const yy = Math.round(y * 100) / 100;
    for (let i = 0; i + 1 < xs.length; i += 2) if (xs[i + 1] - xs[i] > 0.05) out.push([[Math.round(xs[i] * 100) / 100, yy], [Math.round(xs[i + 1] * 100) / 100, yy]]);
  }
  return out;
}
