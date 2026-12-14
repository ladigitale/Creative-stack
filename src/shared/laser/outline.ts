/**
 * Contour d'épargne autour d'une forme pleine (motif gravé, texte) : la zone à moins de `marge` mm de la forme,
 * trous comblés, rendue en polygones fermés lissés. Sert à arrêter un décor au plus près d'un motif, sans cercle.
 *
 * Calcul sur grille : distance signée aux bords de la forme (règle pair-impair), seuil à la marge, puis isocontour
 * par carrés marchants avec interpolation linéaire. Repère SVG, millimètres.
 */

export type Pt = [number, number];
export type Ring = Pt[];

/** Pas de grille : au plus ~240 cases sur le grand côté, entre 0,06 et 0,5 mm. */
const MAX_CELLS = 240;

/** Abscisses où une horizontale coupe les anneaux (triées) : intérieur entre les paires (pair-impair). */
function crossings(rings: Ring[], y: number): number[] {
  const xs: number[] = [];
  for (const r of rings) {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
    }
  }
  return xs.sort((a, b) => a - b);
}

/** Distance d'un point au segment ab, au carré. */
function seg2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax, dy = by - ay;
  const l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + t * dx - px, y = ay + t * dy - py;
  return x * x + y * y;
}

/** Douglas-Peucker sur un anneau fermé (tolérance `eps`). */
function simplify(r: Ring, eps: number): Ring {
  if (r.length < 8) return r;
  const keep = new Uint8Array(r.length);
  keep[0] = 1;
  // point le plus loin du premier : coupe l'anneau en deux chaînes
  let far = 0, best = -1;
  for (let i = 1; i < r.length; i++) {
    const d = (r[i][0] - r[0][0]) ** 2 + (r[i][1] - r[0][1]) ** 2;
    if (d > best) best = d, far = i;
  }
  keep[far] = 1;
  const stack: [number, number][] = [[0, far], [far, r.length]];
  const e2 = eps * eps;
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const pa = r[a], pb = r[b % r.length];
    let idx = -1, dmax = e2;
    for (let i = a + 1; i < b; i++) {
      const d = seg2(r[i][0], r[i][1], pa[0], pa[1], pb[0], pb[1]);
      if (d > dmax) dmax = d, idx = i;
    }
    if (idx >= 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return r.filter((_, i) => keep[i]);
}

/**
 * Polygones de la zone à moins de `marge` mm des anneaux `rings` (forme remplie en pair-impair), trous comblés.
 * Marge nulle : la forme elle-même, sans ses trous.
 */
export function outlineAround(rings: Ring[], marge: number, res?: number): Ring[] {
  const rs = rings.filter((r) => r.length >= 3);
  if (!rs.length) return [];
  const m = Math.max(0, marge);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rs) for (const [x, y] of r) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const span = Math.max(x1 - x0, y1 - y0) + 2 * m;
  const h = res && res > 0 ? res : Math.min(0.5, Math.max(0.06, span / MAX_CELLS));
  const pad = m + 2 * h;
  const gx = x0 - pad, gy = y0 - pad;
  const nx = Math.ceil((x1 - x0 + 2 * pad) / h) + 1, ny = Math.ceil((y1 - y0 + 2 * pad) / h) + 1;
  // segments de la forme rangés par paquets carrés (côté ≥ marge) : chaque point ne regarde que les 3 × 3 voisins
  const B = Math.max(m + h, 4 * h);
  const bx = Math.ceil((nx * h) / B) + 1, by = Math.ceil((ny * h) / B) + 1;
  const bins: number[][] = Array.from({ length: bx * by }, () => []);
  const segs: number[] = [];
  for (const r of rs) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const s = segs.length;
    segs.push(r[j][0], r[j][1], r[i][0], r[i][1]);
    const i0 = Math.floor((Math.min(r[j][0], r[i][0]) - gx) / B), i1 = Math.floor((Math.max(r[j][0], r[i][0]) - gx) / B);
    const j0 = Math.floor((Math.min(r[j][1], r[i][1]) - gy) / B), j1 = Math.floor((Math.max(r[j][1], r[i][1]) - gy) / B);
    for (let b = j0; b <= j1; b++) for (let a = i0; a <= i1; a++) bins[b * bx + a].push(s);
  }
  const reach = (m + 2 * h) ** 2;
  // v < 0 : dans la zone épargnée
  const v = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j++) {
    const y = gy + j * h;
    const xs = crossings(rs, y);
    const cb = Math.floor((y - gy) / B);
    let k = 0, inside = false;
    for (let i = 0; i < nx; i++) {
      const x = gx + i * h;
      while (k < xs.length && xs[k] <= x) inside = !inside, k++;
      if (inside) {
        v[j * nx + i] = -1;
        continue;
      }
      const ca = Math.floor((x - gx) / B);
      let d2 = Infinity;
      for (let b = Math.max(0, cb - 1); b <= Math.min(by - 1, cb + 1); b++) {
        for (let a = Math.max(0, ca - 1); a <= Math.min(bx - 1, ca + 1); a++) {
          for (const s of bins[b * bx + a]) {
            const d = seg2(x, y, segs[s], segs[s + 1], segs[s + 2], segs[s + 3]);
            if (d < d2) d2 = d;
          }
        }
      }
      v[j * nx + i] = d2 > reach ? h : Math.sqrt(d2) - m;
    }
  }
  // trous comblés : tout point hors zone non relié au bord de la grille passe dedans
  const out = new Uint8Array(nx * ny);
  const stack: number[] = [0];
  out[0] = 1;
  while (stack.length) {
    const p = stack.pop()!;
    const i = p % nx, j = (p - i) / nx;
    const nb = [i > 0 ? p - 1 : -1, i < nx - 1 ? p + 1 : -1, j > 0 ? p - nx : -1, j < ny - 1 ? p + nx : -1];
    for (const q of nb) if (q >= 0 && !out[q] && v[q] >= 0) out[q] = 1, stack.push(q);
  }
  for (let p = 0; p < v.length; p++) if (!out[p] && v[p] >= 0) v[p] = -1e-6;
  // carrés marchants : segments entre identifiants d'arêtes de la grille
  const H = (i: number, j: number) => 2 * (j * nx + i); // arête (i,j)-(i+1,j)
  const V = (i: number, j: number) => 2 * (j * nx + i) + 1; // arête (i,j)-(i,j+1)
  const pts = new Map<number, Pt>();
  const at = (id: number): Pt => {
    let p = pts.get(id);
    if (p) return p;
    const c = id >> 1, i = c % nx, j = (c - i) / nx;
    const a = v[c], b = id & 1 ? v[c + nx] : v[c + 1];
    const t = a === b ? 0.5 : a / (a - b);
    const x = gx + (i + (id & 1 ? 0 : t)) * h, y = gy + (j + (id & 1 ? t : 0)) * h;
    p = [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
    pts.set(id, p);
    return p;
  };
  const next = new Map<number, number>();
  const link = (a: number, b: number) => next.set(a, b);
  for (let j = 0; j < ny - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = v[j * nx + i] < 0, b = v[j * nx + i + 1] < 0, c = v[(j + 1) * nx + i + 1] < 0, d = v[(j + 1) * nx + i] < 0;
      const code = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (code === 0 || code === 15) continue;
      const top = H(i, j), right = V(i + 1, j), bottom = H(i, j + 1), left = V(i, j);
      // sens : la zone épargnée à gauche (repère y vers le bas) ; on va d'une arête à l'autre
      switch (code) {
        case 1: link(left, top); break;
        case 2: link(top, right); break;
        case 3: link(left, right); break;
        case 4: link(right, bottom); break;
        case 6: link(top, bottom); break;
        case 7: link(left, bottom); break;
        case 8: link(bottom, left); break;
        case 9: link(bottom, top); break;
        case 11: link(bottom, right); break;
        case 12: link(right, left); break;
        case 13: link(right, top); break;
        case 14: link(top, left); break;
        case 5: {
          const mid = (v[j * nx + i] + v[j * nx + i + 1] + v[(j + 1) * nx + i + 1] + v[(j + 1) * nx + i]) / 4 < 0;
          if (mid) link(left, bottom), link(right, top);
          else link(left, top), link(right, bottom);
          break;
        }
        case 10: {
          const mid = (v[j * nx + i] + v[j * nx + i + 1] + v[(j + 1) * nx + i + 1] + v[(j + 1) * nx + i]) / 4 < 0;
          if (mid) link(top, left), link(bottom, right);
          else link(top, right), link(bottom, left);
          break;
        }
      }
    }
  }
  const rings2: Ring[] = [];
  for (const start of [...next.keys()]) {
    if (!next.has(start)) continue;
    const ring: Ring = [];
    let e = start;
    while (next.has(e)) {
      ring.push(at(e));
      const n = next.get(e)!;
      next.delete(e);
      e = n;
    }
    if (ring.length >= 3) rings2.push(simplify(ring, h * 0.25));
  }
  return rings2;
}

/** Disque (polygone à `n` côtés) qui englobe les anneaux depuis (cx, cy), agrandi de `marge`. */
export function circleAround(rings: Ring[], cx: number, cy: number, marge: number, n = 72): Ring {
  let r = 0;
  for (const ring of rings) for (const [x, y] of ring) r = Math.max(r, Math.hypot(x - cx, y - cy));
  r += Math.max(0, marge);
  return Array.from({ length: n }, (_, i) => [cx + r * Math.cos((2 * Math.PI * i) / n), cy + r * Math.sin((2 * Math.PI * i) / n)] as Pt);
}
