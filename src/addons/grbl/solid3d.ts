/**
 * Aperçu 3D d'un plan de découpe laser : SVG en millimètres (rouge = découpe, bleu = marquage, autre = gravure) →
 * document `monde` de `sonic-3d`.
 *
 * - « à plat » : chaque contour découpé devient une plaque de l'épaisseur de la matière, posée sur la table comme
 *   sur la planche ; les contours intérieurs sont des trous (pastilles sombres), les traits gravés ou marqués des
 *   sillons, les aplats gravés des décalques sombres ;
 * - « monté » : les pièces d'un modèle qui sait s'assembler (`AssemblyItem` : où va chaque pièce) sont placées en
 *   volume, face gravée vers l'extérieur.
 *
 * Fonction pure (le SVG est lu par `DOMParser`, sans l'insérer dans la page).
 */
import { hatch, readSvgShapes } from "./toolpath";

type Pt = [number, number];
type V3 = [number, number, number];

/** Axe du monde (y vers le haut). */
export type Axis = "+x" | "-x" | "+y" | "-y" | "+z" | "-z";

/**
 * Place d'une pièce montée : `o` = point de la pièce (mm, depuis le coin haut-gauche de son emplacement sur la planche)
 * qui va en `at` (mm, monde, y vers le haut) ; `right` / `up` = où vont la droite et le haut du dessin. La face gravée
 * (celle qu'on voit sur la planche) regarde vers `right × up`.
 */
export type Placement = { o: Pt; at: V3; right: Axis; up: Axis };
/** Emplacement d'une pièce sur la planche (mm) et sa place montée (null : pas montée). */
export type AssemblyItem = { x: number; y: number; w: number; h: number; place: Placement | null };

export type SolidOptions = {
  /** Épaisseur de la matière (mm), défaut 3. */
  t?: number;
  /** `monte` : pièces assemblées (si `assembly` les place), sinon à plat. */
  mode?: "plat" | "monte";
  assembly?: AssemblyItem[] | null;
  /** Couleur de la matière (défaut bois clair) et texture `bois` ou aucune. */
  color?: string;
  wood?: boolean;
};

export type SolidResult = { monde: Record<string, unknown>; pieces: number; assembled: boolean; notes: string[] };

const AXES: Record<Axis, V3> = { "+x": [1, 0, 0], "-x": [-1, 0, 0], "+y": [0, 1, 0], "-y": [0, -1, 0], "+z": [0, 0, 1], "-z": [0, 0, -1] };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Angles d'Euler XYZ (degrés, convention de `monde` et de three.js) de la base (droite, haut, normale). */
export function eulerOf(right: Axis, up: Axis): V3 {
  const ex = AXES[right], ey = AXES[up], ez = cross(ex, ey);
  if (Math.abs(ez[0]) + Math.abs(ez[1]) + Math.abs(ez[2]) < 0.5) throw new Error(`axes parallèles : ${right}, ${up}`);
  const m11 = ex[0], m12 = ey[0], m13 = ez[0], m22 = ey[1], m23 = ez[1], m32 = ey[2], m33 = ez[2];
  const y = Math.asin(Math.max(-1, Math.min(1, m13)));
  let x: number, z: number;
  if (Math.abs(m13) < 0.9999999) {
    x = Math.atan2(-m23, m33);
    z = Math.atan2(-m12, m11);
  } else {
    x = Math.atan2(m32, m22);
    z = 0;
  }
  const deg = (r: number) => Math.round((r * 180) / Math.PI * 1000) / 1000 + 0;
  return [deg(x), deg(y), deg(z)];
}

/** Point local (x vers la droite, y vers le haut, z vers la face) → monde, pour une base (droite, haut). */
export function placePoint(p: Placement, x: number, y: number, z: number): V3 {
  const ex = AXES[p.right], ey = AXES[p.up], ez = cross(ex, ey);
  return [p.at[0] + ex[0] * x + ey[0] * y + ez[0] * z, p.at[1] + ex[1] * x + ey[1] * y + ez[1] * z, p.at[2] + ex[2] * x + ey[2] * y + ez[2] * z];
}

type Kind = "cut" | "mark" | "engrave";
function kindOf(color: string | null): Kind {
  const c = (color ?? "").trim().toLowerCase();
  const m = /^#([0-9a-f]{6})$/.exec(c) ?? /^#([0-9a-f]{3})$/.exec(c);
  if (!m) return c === "red" ? "cut" : c === "blue" ? "mark" : "engrave";
  const h = m[1].length === 3 ? m[1].split("").map((d) => d + d).join("") : m[1];
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  if (r > 150 && g < 110 && b < 140 && r > b + 40) return "cut";
  if (b > 140 && r < 110 && b > r + 40) return "mark";
  return "engrave";
}

function area(ring: Pt[]): number {
  let s = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  return s / 2;
}

function inRing(p: Pt, ring: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Points espacés d'au moins `tol` (le dernier gardé), au plus `max` (décimation régulière au-delà). */
function thin(pts: Pt[], tol: number, max: number): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (!l || Math.hypot(p[0] - l[0], p[1] - l[1]) >= tol) out.push(p);
  }
  const last = pts[pts.length - 1];
  if (out.length > 1 && last && out[out.length - 1] !== last) out[out.length - 1] = last;
  if (out.length <= max) return out;
  const k = out.length / max;
  return Array.from({ length: max }, (_, i) => out[Math.min(out.length - 1, Math.round(i * k))]);
}

function closedRing(pts: Pt[]): Pt[] {
  const r = thin(pts, 0.05, 1000);
  if (r.length > 2 && Math.hypot(r[0][0] - r[r.length - 1][0], r[0][1] - r[r.length - 1][1]) < 0.05) r.pop();
  return r;
}

/** `decals` : aplats gravés, par forme (ses contours, remplis en pair-impair : un trou reste nu). */
type Piece = { ring: Pt[]; holes: Pt[][]; cuts: Pt[][]; lines: { pts: Pt[]; kind: Kind }[]; decals: Pt[][][]; cx: number; cy: number };

/** Points gravés montrés en tout, et par faisceau (une pièce `tube.lines` du monde). */
const MAX_POINTS = 150000;
const BUNDLE_POINTS = 12000;
const BUNDLE_LINES = 4000;
const PER_MODEL = 150;
/** Aplats montés en plaques fines tant qu'ils sont peu nombreux ; au-delà, en hachures (écart, rayon des sillons, mm). */
const DECAL_SOLIDS = 60;
const HATCH_STEP = 0.55;
const HATCH_R = 0.3;
const r2 = (v: number) => Math.round(v * 100) / 100;

/** SVG de découpe → monde 3D (null si rien de lisible). */
export function svgToMonde(svg: string, o: SolidOptions = {}): SolidResult | null {
  const t = Number.isFinite(o.t) && (o.t as number) > 0 ? Math.min(30, o.t as number) : 3;
  const doc = readSvgShapes(svg);
  const u = doc.unitMm;
  const closedCuts: Pt[][] = [];
  const openCuts: Pt[][] = [];
  const strokes: { pts: Pt[]; kind: Kind }[] = [];
  const fills: Pt[][][] = [];
  for (const s of doc.shapes) {
    const group: Pt[][] = [];
    const stroke = s.stroke && s.stroke !== "none" ? kindOf(s.stroke) : null;
    const fill = s.fill && s.fill !== "none" ? kindOf(s.fill) : null;
    for (const l of s.lines) {
      const pts = l.ring.map(([x, y]) => [x * u, y * u] as Pt);
      if (pts.length < 2) continue;
      if (stroke === "cut") {
        const closed = l.closed || (pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.05);
        if (closed && pts.length > 2) closedCuts.push(closedRing(pts));
        else openCuts.push(pts);
      } else if (stroke) strokes.push({ pts, kind: stroke });
      if (fill && fill !== "cut" && l.closed && pts.length > 2) group.push(closedRing(pts));
    }
    if (group.length) fills.push(group);
  }
  const W = doc.width * u, H = doc.height * u;
  // pièces : contours de profondeur paire (0 = extérieur), trous : profondeur impaire
  const rings = closedCuts.filter((r) => r.length > 2).map((ring) => ({ ring, a: Math.abs(area(ring)) })).sort((a, b) => b.a - a.a);
  const depth = rings.map((r, i) => rings.slice(0, i).filter((q) => q.a > r.a && inRing(r.ring[0], q.ring)).length);
  const pieces: Piece[] = [];
  const ownerOf: number[] = [];
  rings.forEach((r, i) => {
    if (depth[i] % 2 === 0) {
      const xs = r.ring.map((p) => p[0]), ys = r.ring.map((p) => p[1]);
      ownerOf[i] = pieces.length;
      pieces.push({ ring: r.ring, holes: [], cuts: [], lines: [], decals: [], cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2 });
    }
  });
  rings.forEach((r, i) => {
    if (depth[i] % 2 === 1) {
      // trou : dans la plus petite pièce qui le contient
      for (let k = i - 1; k >= 0; k--) {
        if (depth[k] % 2 === 0 && inRing(r.ring[0], rings[k].ring)) {
          pieces[ownerOf[k]].holes.push(r.ring);
          break;
        }
      }
    }
  });
  const notes: string[] = [];
  // aucun contour découpé (motif seul) : une planche de la taille du dessin
  if (!pieces.length) {
    if (!(W > 0 && H > 0) || (!strokes.length && !fills.length)) return null;
    pieces.push({ ring: [[0, 0], [W, 0], [W, H], [0, H]], holes: [], cuts: [], lines: [], decals: [], cx: W / 2, cy: H / 2 });
    notes.push("Aucun contour découpé : le motif est montré sur une planche de la taille du dessin.");
  }
  const owner = (p: Pt): Piece | null => {
    let best: Piece | null = null, bestA = Infinity;
    pieces.forEach((pc) => {
      if (inRing(p, pc.ring)) {
        const a = Math.abs(area(pc.ring));
        if (a < bestA) { bestA = a; best = pc; }
      }
    });
    return best;
  };
  const mid = (pts: Pt[]): Pt => pts[Math.floor(pts.length / 2)];
  for (const c of openCuts) owner(mid(c))?.cuts.push(c);
  for (const s of strokes) owner(mid(s.pts))?.lines.push(s);
  // aplats : chaque contour va à sa pièce, les contours d'une même forme et d'une même pièce restent ensemble
  for (const f of fills) {
    const by = new Map<Piece, Pt[][]>();
    for (const r of f) {
      const pc = owner(r[0]);
      if (pc) by.set(pc, [...(by.get(pc) ?? []), r]);
    }
    for (const [pc, rings] of by) pc.decals.push(rings);
  }
  const decalRings = pieces.reduce((n, pc) => n + pc.decals.reduce((m, g) => m + g.length, 0), 0);

  // place de chaque pièce
  const assembled = o.mode === "monte" && !!o.assembly?.some((a) => a.place);
  const placeOf = (pc: Piece): Placement | null => {
    if (!assembled) return { o: [0, 0], at: [-W / 2, t / 2, -H / 2], right: "+x", up: "-z" };
    const it = o.assembly!.find((a) => pc.cx >= a.x && pc.cx <= a.x + a.w && pc.cy >= a.y && pc.cy <= a.y + a.h);
    if (!it?.place) return null;
    return { ...it.place, o: [it.x + it.place.o[0], it.y + it.place.o[1]] };
  };

  const wood = o.wood !== false;
  const color = typeof o.color === "string" && /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : "#dcb98c";
  const solids: Record<string, unknown>[] = [];
  const details: Record<string, unknown>[] = [];
  let shown = 0;
  let dropped = 0;
  let used = 0;
  pieces.forEach((pc, i) => {
    const pl = placeOf(pc);
    if (!pl) return;
    shown++;
    const rot = eulerOf(pl.right, pl.up);
    const loc = (p: Pt): Pt => [r2(p[0] - pl.o[0]), r2(pl.o[1] - p[1])];
    const base = { at: pl.at.map(r2), rot };
    solids.push({ name: `piece${i}`, extrude: { pts: thin(pc.ring, 0.05, 1000).map(loc), depth: t }, ...base, color, ...(wood ? { tex: "bois" } : {}) });
    for (const h of pc.holes) details.push({ extrude: { pts: thin(h, 0.05, 1000).map(loc), depth: t + 0.3 }, ...base, color: "#2b1d14" });
    // quelques aplats simples : plaques fines ; sinon (tissus, aplats troués) : hachures serrées en faisceau
    const hatched: Pt[][][] = [];
    for (const g of pc.decals) {
      if (decalRings <= DECAL_SOLIDS && g.length === 1) details.push({ extrude: { pts: thin(g[0], 0.05, 1000).map(loc), depth: 0.14 }, off: [0, 0, t / 2 + 0.07], ...base, color: "#4a2f1d" });
      else hatched.push(g);
    }
    // sillons d'une même sorte regroupés en faisceaux : quelques maillages par pièce, pas un par trait
    const bundles = new Map<string, { r: number; col: string; lines: number[][][]; n: number }>();
    const flush = (k: string) => {
      const b = bundles.get(k);
      if (b?.lines.length) details.push({ tube: { lines: b.lines, r: b.r }, ...base, color: b.col });
      bundles.delete(k);
    };
    const tube = (pts: Pt[], r: number, col: string) => {
      const q = thin(pts, 0.25, BUNDLE_POINTS).map(loc);
      if (q.length < 2) return;
      if (used + q.length > MAX_POINTS) {
        dropped++;
        return;
      }
      used += q.length;
      const k = `${r}|${col}`;
      let b = bundles.get(k);
      if (b && (b.n + q.length > BUNDLE_POINTS || b.lines.length >= BUNDLE_LINES)) {
        flush(k);
        b = undefined;
      }
      if (!b) bundles.set(k, (b = { r, col, lines: [], n: 0 }));
      b.lines.push(q.map(([x, y]) => [x, y, r2(t / 2 + r * 0.4)]));
      b.n += q.length;
    };
    for (const l of pc.lines) tube(l.pts, l.kind === "mark" ? 0.22 : 0.3, l.kind === "mark" ? "#7c5a3c" : "#4a2f1d");
    for (const c of pc.cuts) tube(c, 0.2, "#2b1d14");
    for (const g of hatched) for (const [a, b] of hatch(g, HATCH_STEP)) tube([a, b], HATCH_R, "#4a2f1d");
    for (const k of [...bundles.keys()]) flush(k);
  });
  if (!shown) return null;
  if (dropped) notes.push(`Aperçu 3D allégé : ${dropped} traits gravés ne sont pas montrés.`);

  // modèles de 150 pièces au plus ; un plateau sous l'ensemble
  const models: Record<string, unknown> = {};
  const place: Record<string, unknown>[] = [];
  const chunks = (list: Record<string, unknown>[], prefix: string) => {
    for (let k = 0; k * PER_MODEL < list.length; k++) {
      models[`${prefix}${k}`] = { parts: list.slice(k * PER_MODEL, (k + 1) * PER_MODEL) };
      place.push({ model: `${prefix}${k}`, at: [0, 0, 0] });
    }
  };
  chunks(solids, "p");
  chunks(details, "d");
  const ext = extent(solids, t);
  // Monté : de la place pour l'ombre portée ; à plat : un plateau serré, pour que le cadrage reste sur les pièces.
  const pad = assembled ? Math.max(30, Math.max(ext.w, ext.d) * 0.25) : Math.max(8, Math.max(ext.w, ext.d) * 0.05);
  models.sol = { parts: [{ name: "plateau", box: [r2(ext.w + 2 * pad), 2, r2(ext.d + 2 * pad)], at: [r2(ext.cx), -1, r2(ext.cz)], color: "#fbf3e6" }] };
  place.push({ model: "sol", at: [0, ext.y0, 0] });
  return {
    monde: { unite: "mm", look: "doux", shadows: "portees", lumiere: { azimut: -40, hauteur: 42 }, ciel: "#f6efe3", detail: "high", models, place },
    pieces: shown,
    assembled,
    notes,
  };
}

/** Emprise au sol (mm) des pièces placées, et le bas de l'ensemble. */
function extent(solids: Record<string, unknown>[], t: number): { w: number; d: number; cx: number; cz: number; y0: number } {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y0 = Infinity;
  for (const s of solids) {
    const e = s.extrude as { pts: Pt[] };
    const rot = s.rot as V3, at = s.at as V3;
    for (const [x, y] of e.pts) for (const z of [-t / 2, t / 2]) {
      const p = rotate(rot, [x, y, z]);
      const wx = p[0] + at[0], wy = p[1] + at[1], wz = p[2] + at[2];
      x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz); y0 = Math.min(y0, wy);
    }
  }
  if (!Number.isFinite(x0)) return { w: 100, d: 100, cx: 0, cz: 0, y0: 0 };
  return { w: x1 - x0, d: z1 - z0, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, y0: Math.abs(y0) < 1e-6 ? 0 : y0 };
}

/** Rotation XYZ (degrés) d'un vecteur, comme `m4Compose` de monde. */
export function rotate(rot: V3, v: V3): V3 {
  const [rx, ry, rz] = rot.map((d) => (d * Math.PI) / 180);
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  const ae = a * e, af = a * f, be = b * e, bf = b * f;
  const m = [c * e, af + be * d, bf - ae * d, -c * f, ae - bf * d, be + af * d, d, -b * c, a * c];
  return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
}
