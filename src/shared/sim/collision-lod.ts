/**
 * Collisions à niveaux de détail : chaque objet a trois modèles de collision, du moins cher au plus fidèle, et le
 * moteur (Rapier) ne garde que celui qu'exige la distance à l'action (corps qui bougent, personnages, objet saisi).
 *
 * - **Loin** (0) : une sphère ou un pavé droit selon le type d'objet (ballon, buisson, rocher, tonneau couché → sphère ;
 *   bâtiment, meuble, véhicule → pavé). Assez pour qu'un corps lointain ne traverse pas l'objet, presque rien à tester.
 * - **Moyen** (1) : quelques pavés tirés du maillage (voxels pleins fusionnés) : pieds et plateau d'une table, piliers
 *   et linteau d'une arche (on passe dessous), dossier et assise d'une chaise.
 * - **Contact** (2) : la forme réelle — décomposition convexe (corps qui bougent) ou maillage exact (décor).
 *
 * Changer de modèle se fait avec hystérésis (on ne redescend qu'au-delà d'une marge) pour qu'un objet au bord d'un seuil
 * ne bascule pas à chaque image. Ce fichier est pur (aucune dépendance au moteur) : testé seul.
 */
import type { ShapeDesc } from "./rigid-core";

export type V3 = [number, number, number];
export type LodLevel = 0 | 1 | 2;
export const LOD_NAMES = ["loin", "moyen", "contact"] as const;

const IDENT = { x: 0, y: 0, z: 0, w: 1 };

/** Forme générale d'un objet pour le niveau lointain : ronde (sphère) ou anguleuse (pavé), ou à deviner. */
export type FarHint = "round" | "box" | "auto";

/**
 * Niveau lointain : sphère (objet rond ou aussi épais dans tous les sens) ou pavé droit (boîte locale) ; la sphère
 * garde le bas de l'objet au même niveau (pas d'enfoncement dans le sol au changement de modèle).
 */
export function farShape(lo: V3, hi: V3, hint: FarHint = "auto"): ShapeDesc {
  const h: V3 = [Math.max(0.01, (hi[0] - lo[0]) / 2), Math.max(0.01, (hi[1] - lo[1]) / 2), Math.max(0.01, (hi[2] - lo[2]) / 2)];
  const c: V3 = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const mx = Math.max(...h), mn = Math.min(...h);
  const round = hint === "round" || (hint === "auto" && mx / mn < 1.3);
  if (!round) return { kind: "box", c, q: IDENT, h };
  const r = hint === "round" ? (h[0] + h[1] + h[2]) / 3 : mx;
  return { kind: "ball", c: [c[0], lo[1] + r, c[2]], q: IDENT, h: [r, r, r] };
}

/**
 * Niveau moyen : pavés qui épousent le volume de l'objet. Les triangles sont échantillonnés dans une grille de voxels
 * (taille par axe : fine dans la direction mince, `res` cases au plus dans la plus longue), l'intérieur fermé est
 * rempli (tout ce qui n'est pas joignable de l'extérieur), puis les voxels pleins sont fusionnés en pavés (glouton :
 * x, puis z, puis y). Au-delà de `maxBoxes`, la grille est grossie ; à la fin, un seul pavé.
 */
export function boxCompound(pos: ArrayLike<number>, idx: ArrayLike<number>, opts: { res?: number; maxBoxes?: number } = {}): ShapeDesc[] {
  const n = Math.floor(pos.length / 3);
  if (!n || idx.length < 3) return [];
  const lo: V3 = [Infinity, Infinity, Infinity], hi: V3 = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < n; i++)
    for (let a = 0; a < 3; a++) {
      const v = pos[i * 3 + a];
      if (v < lo[a]) lo[a] = v;
      if (v > hi[a]) hi[a] = v;
    }
  const ext: V3 = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
  const maxBoxes = opts.maxBoxes ?? 8;
  for (let res = opts.res ?? 8; res >= 2; res = Math.floor(res / 2)) {
    const boxes = voxelBoxes(pos, idx, lo, ext, res);
    if (boxes.length && boxes.length <= maxBoxes) return boxes;
  }
  const h: V3 = [Math.max(0.005, ext[0] / 2), Math.max(0.005, ext[1] / 2), Math.max(0.005, ext[2] / 2)];
  return [{ kind: "box", c: [lo[0] + ext[0] / 2, lo[1] + ext[1] / 2, lo[2] + ext[2] / 2], q: IDENT, h }];
}

function voxelBoxes(pos: ArrayLike<number>, idx: ArrayLike<number>, lo: V3, ext: V3, res: number): ShapeDesc[] {
  const big = Math.max(ext[0], ext[1], ext[2], 1e-4);
  const base = big / res;
  // cases par axe : un objet mince (planche, clôture) garde son épaisseur exacte (une case)
  const N: V3 = [0, 0, 0], cs: V3 = [0, 0, 0];
  for (let a = 0; a < 3; a++) {
    N[a] = Math.max(1, Math.min(res * 2, Math.ceil(ext[a] / base - 1e-6)));
    cs[a] = Math.max(1e-4, ext[a] / N[a]);
  }
  const [nx, ny, nz] = N;
  const at = (x: number, y: number, z: number) => (y * nz + z) * nx + x;
  const grid = new Uint8Array(nx * ny * nz);
  const cell = (v: number, a: number) => Math.min(N[a] - 1, Math.max(0, Math.floor((v - lo[a]) / cs[a])));
  // surface : points semés sur chaque triangle, assez serrés pour ne sauter aucune case
  const minCs = Math.min(cs[0], cs[1], cs[2]);
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const A: V3 = [pos[a], pos[a + 1], pos[a + 2]], B: V3 = [pos[b], pos[b + 1], pos[b + 2]], C: V3 = [pos[c], pos[c + 1], pos[c + 2]];
    const L = Math.max(Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2]), Math.hypot(C[0] - B[0], C[1] - B[1], C[2] - B[2]));
    // un point par demi-case le long du plus grand côté (16 au plus : un triangle plus grand que 8 cases est rare)
    const k = Math.min(16, Math.max(1, Math.ceil((L / minCs) * 2)));
    for (let i = 0; i <= k; i++)
      for (let j = 0; j <= k - i; j++) {
        const u = i / k, v = j / k, w = 1 - u - v;
        grid[at(cell(A[0] * w + B[0] * u + C[0] * v, 0), cell(A[1] * w + B[1] * u + C[1] * v, 1), cell(A[2] * w + B[2] * u + C[2] * v, 2))] = 1;
      }
  }
  // intérieur : tout ce que l'extérieur n'atteint pas (remplissage depuis les faces de la grille)
  const out = new Uint8Array(grid.length);
  const stack: number[] = [];
  const push = (x: number, y: number, z: number) => {
    if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) return;
    const i = at(x, y, z);
    if (grid[i] || out[i]) return;
    out[i] = 1;
    stack.push(i);
  };
  for (let y = 0; y < ny; y++)
    for (let z = 0; z < nz; z++)
      for (let x = 0; x < nx; x++) if (x === 0 || y === 0 || z === 0 || x === nx - 1 || y === ny - 1 || z === nz - 1) push(x, y, z);
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % nx, z = Math.floor(i / nx) % nz, y = Math.floor(i / (nx * nz));
    push(x + 1, y, z), push(x - 1, y, z), push(x, y + 1, z), push(x, y - 1, z), push(x, y, z + 1), push(x, y, z - 1);
  }
  for (let i = 0; i < grid.length; i++) if (!out[i]) grid[i] = 1;
  // fusion gloutonne en pavés
  const used = new Uint8Array(grid.length);
  const full = (x: number, y: number, z: number) => grid[at(x, y, z)] === 1 && !used[at(x, y, z)];
  const boxes: ShapeDesc[] = [];
  for (let y = 0; y < ny; y++)
    for (let z = 0; z < nz; z++)
      for (let x = 0; x < nx; x++) {
        if (!full(x, y, z)) continue;
        let x1 = x;
        while (x1 + 1 < nx && full(x1 + 1, y, z)) x1++;
        let z1 = z;
        grow: while (z1 + 1 < nz) {
          for (let xx = x; xx <= x1; xx++) if (!full(xx, y, z1 + 1)) break grow;
          z1++;
        }
        let y1 = y;
        growY: while (y1 + 1 < ny) {
          for (let zz = z; zz <= z1; zz++) for (let xx = x; xx <= x1; xx++) if (!full(xx, y1 + 1, zz)) break growY;
          y1++;
        }
        for (let yy = y; yy <= y1; yy++) for (let zz = z; zz <= z1; zz++) for (let xx = x; xx <= x1; xx++) used[at(xx, yy, zz)] = 1;
        const b0: V3 = [lo[0] + x * cs[0], lo[1] + y * cs[1], lo[2] + z * cs[2]];
        const b1: V3 = [lo[0] + (x1 + 1) * cs[0], lo[1] + (y1 + 1) * cs[1], lo[2] + (z1 + 1) * cs[2]];
        boxes.push({ kind: "box", c: [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2, (b0[2] + b1[2]) / 2], q: IDENT, h: [(b1[0] - b0[0]) / 2, (b1[1] - b0[1]) / 2, (b1[2] - b0[2]) / 2] });
        if (boxes.length > 64) return boxes;
      }
  return boxes;
}

/** Seuils de distance (m, du bord de l'objet au bord du corps actif le plus proche). */
export type LodPolicy = { contact: number; mid: number; hysteresis: number };
export const DEFAULT_LOD_POLICY: LodPolicy = { contact: 0.6, mid: 6, hysteresis: 1.4 };

/**
 * Niveau voulu pour une distance `d` (bord à bord) : contact sous `contact`, moyen sous `mid`, sinon loin. On ne
 * redescend qu'au-delà du seuil multiplié par `hysteresis` (plus 0,3 m) : pas de va-et-vient au bord.
 */
export function wantedLevel(d: number, cur: LodLevel, P: LodPolicy = DEFAULT_LOD_POLICY): LodLevel {
  const up: LodLevel = d < P.contact ? 2 : d < P.mid ? 1 : 0;
  if (up >= cur) return up;
  const keep2 = cur === 2 && d < P.contact * P.hysteresis + 0.3;
  if (keep2) return 2;
  const keep1 = cur >= 1 && d < P.mid * P.hysteresis + 0.3;
  return keep1 ? 1 : 0;
}

/** Grille de hachage plane (x, z) : objets voisins d'un point en temps proportionnel au voisinage. */
export class SpatialGrid<T> {
  private cells = new Map<number, { item: T; x: number; z: number; r: number }[]>();
  constructor(private cell = 4) {}
  private key(i: number, j: number) {
    return (i + 32768) * 65536 + (j + 32768);
  }
  insert(item: T, x: number, z: number, r: number) {
    const e = { item, x, z, r };
    const c = this.cell;
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++)
      for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
        const k = this.key(i, j);
        let l = this.cells.get(k);
        if (!l) this.cells.set(k, (l = []));
        l.push(e);
      }
  }
  /** Chaque objet dont le bord est à moins de `range` du point (x, z), une fois, avec cette distance (0 : dedans). */
  query(x: number, z: number, range: number, cb: (item: T, edgeDist: number) => void) {
    const c = this.cell;
    const seen = new Set<T>();
    for (let i = Math.floor((x - range) / c) - 1; i <= Math.floor((x + range) / c) + 1; i++)
      for (let j = Math.floor((z - range) / c) - 1; j <= Math.floor((z + range) / c) + 1; j++) {
        const l = this.cells.get(this.key(i, j));
        if (!l) continue;
        for (const e of l) {
          if (seen.has(e.item)) continue;
          seen.add(e.item);
          const d = Math.hypot(e.x - x, e.z - z) - e.r;
          if (d <= range) cb(e.item, Math.max(0, d));
        }
      }
  }
  get size() {
    let n = 0;
    for (const l of this.cells.values()) n += l.length;
    return n;
  }
}

/**
 * Contact (corps qui bouge) : décomposition convexe guidée par les pavés du niveau moyen — l'enveloppe convexe des
 * sommets du maillage qui tombent dans chaque pavé (un peu élargi) ; un pavé trop pauvre en sommets reste un pavé.
 * Rapide (aucune recherche de découpe), déterministe, et chaque partie colle au vrai volume (pieds ronds, assise
 * galbée, carrosserie).
 */
export function hullParts(pos: ArrayLike<number>, boxes: ShapeDesc[], maxPts = 48): ShapeDesc[] {
  const n = Math.floor(pos.length / 3);
  return boxes.map((b) => {
    const m = 1.12;
    const pts: number[] = [];
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (Math.abs(x - b.c[0]) <= b.h[0] * m + 1e-4 && Math.abs(y - b.c[1]) <= b.h[1] * m + 1e-4 && Math.abs(z - b.c[2]) <= b.h[2] * m + 1e-4) pts.push(x, y, z);
    }
    const k = pts.length / 3;
    if (k < 8) return b;
    // sommets répartis (au plus `maxPts`), plus ceux qui touchent les faces du pavé : l'enveloppe ne rétrécit pas
    const step = Math.max(1, Math.floor(k / maxPts));
    const keep: number[] = [];
    for (let i = 0; i < k; i += step) keep.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]);
    for (let a = 0; a < 3; a++)
      for (const sg of [-1, 1]) {
        let best = -1, bv = -Infinity;
        for (let i = 0; i < k; i++) {
          const v = sg * pts[i * 3 + a];
          if (v > bv) (bv = v), (best = i);
        }
        if (best >= 0) keep.push(pts[best * 3], pts[best * 3 + 1], pts[best * 3 + 2]);
      }
    return { kind: "hull" as const, c: [0, 0, 0] as V3, q: IDENT, h: b.h, pts: new Float32Array(keep) };
  });
}

/** Masse, centre et inerties principales d'un ensemble de formes (densité uniforme), pour une masse donnée. */
export function massOf(shapes: ShapeDesc[], mass: number): { mass: number; com: V3; inertia: V3 } {
  let vol = 0;
  const com: V3 = [0, 0, 0];
  const vols = shapes.map((s) => {
    const v = Math.max(1e-6, s.kind === "ball" ? (4 / 3) * Math.PI * s.h[0] ** 3 : s.kind === "cyl" ? Math.PI * s.h[0] * s.h[2] * 2 * s.h[1] : 8 * s.h[0] * s.h[1] * s.h[2] * (s.kind === "hull" ? 0.6 : 1));
    vol += v;
    const c = s.kind === "hull" && s.pts ? centroid(s.pts) : s.c;
    for (let a = 0; a < 3; a++) com[a] += c[a] * v;
    return { v, c };
  });
  for (let a = 0; a < 3; a++) com[a] /= vol;
  const inertia: V3 = [0, 0, 0];
  shapes.forEach((s, i) => {
    const m = (mass * vols[i].v) / vol;
    const [hx, hy, hz] = s.h;
    const own: V3 = s.kind === "ball" ? [0.4 * m * hx * hx, 0.4 * m * hx * hx, 0.4 * m * hx * hx] : [(m * (hy * hy + hz * hz)) / 3, (m * (hx * hx + hz * hz)) / 3, (m * (hx * hx + hy * hy)) / 3];
    const d = [vols[i].c[0] - com[0], vols[i].c[1] - com[1], vols[i].c[2] - com[2]];
    // axes parallèles (Huygens), produits d'inertie négligés
    inertia[0] += own[0] + m * (d[1] * d[1] + d[2] * d[2]);
    inertia[1] += own[1] + m * (d[0] * d[0] + d[2] * d[2]);
    inertia[2] += own[2] + m * (d[0] * d[0] + d[1] * d[1]);
  });
  return { mass, com, inertia: [Math.max(1e-6, inertia[0]), Math.max(1e-6, inertia[1]), Math.max(1e-6, inertia[2])] };
}

function centroid(p: Float32Array): V3 {
  const n = p.length / 3;
  const c: V3 = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) c[a] += p[i * 3 + a] / n;
  return c;
}
