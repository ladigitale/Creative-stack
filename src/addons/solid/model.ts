/**
 * Format `solid` : un objet 3D décrit en JSON (primitives, extrusions, opérations booléennes, répétitions),
 * évalué par manifold-3d en solides étanches, prêts à imprimer. Aucune évaluation de code : seulement des clés
 * connues, des nombres et des chemins SVG.
 *
 * Unités : millimètres. Repère : Z vers le haut, comme une imprimante 3D (le plateau est le plan XY).
 */
import { flatten, parsePath } from "../vector/index";

/* ------------------------------------------------------------------ types manifold (sous-ensemble employé) */

type Vec2 = [number, number];
type Vec3 = [number, number, number];
export type Poly2 = Vec2[];

export interface CS {
  extrude(h: number, divisions?: number, twist?: number, scaleTop?: Vec2 | number, center?: boolean): Man;
  revolve(quality?: number, degrees?: number): Man;
  translate(v: Vec2): CS;
  rotate(deg: number): CS;
  scale(v: Vec2 | number): CS;
  mirror(n: Vec2): CS;
  offset(delta: number, join?: string, miterLimit?: number, quality?: number): CS;
  add(o: CS): CS;
  subtract(o: CS): CS;
  intersect(o: CS): CS;
  hull(): CS;
  area(): number;
  isEmpty(): boolean;
  toPolygons(): Poly2[];
  bounds(): { min: Vec2; max: Vec2 };
  delete(): void;
}
export interface Man {
  translate(v: Vec3): Man;
  rotate(v: Vec3): Man;
  scale(v: Vec3 | number): Man;
  mirror(n: Vec3): Man;
  add(o: Man): Man;
  subtract(o: Man): Man;
  intersect(o: Man): Man;
  hull(): Man;
  trimByPlane(n: Vec3, offset?: number): Man;
  slice(h?: number): CS;
  project(): CS;
  volume(): number;
  surfaceArea(): number;
  genus(): number;
  decompose(): Man[];
  numTri(): number;
  isEmpty(): boolean;
  status(): string;
  boundingBox(): { min: Vec3; max: Vec3 };
  getMesh(): { numProp: number; vertProperties: Float32Array; triVerts: Uint32Array };
  delete(): void;
}
export type ManifoldModule = {
  Manifold: {
    cube(size: Vec3 | number, center?: boolean): Man;
    sphere(r: number, quality?: number): Man;
    cylinder(h: number, r1: number, r2?: number, quality?: number, center?: boolean): Man;
    union(list: Man[]): Man;
    intersection(list: Man[]): Man;
    hull(list: Man[]): Man;
  };
  CrossSection: {
    /** Règle de remplissage « positive » : contours extérieurs dans le sens trigonométrique (voir `evenOdd`). */
    new (polys: Poly2[] | Poly2): CS;
    square(size: Vec2 | number, center?: boolean): CS;
    circle(r: number, quality?: number): CS;
    union(list: CS[]): CS;
    intersection(list: CS[]): CS;
    hull(list: CS[]): CS;
  };
};

/* ------------------------------------------------------------------ limites */

export const LIMITS = {
  nodes: 2000,
  depth: 40,
  repeat: 500,
  segments: [3, 256] as const,
  size: 100_000, // mm
  triangles: 3_000_000,
  points: 200_000,
  parts: 32,
};

export type SolidInputs = {
  /** Formes pleines du SVG de `svg-from` (en mm, Y vers le haut), par calque. */
  svg?: { layers: { color: string; rings: Poly2[] }[]; width: number; height: number } | null;
};

export type SolidPart = { name: string; color: string; shape: Man };
export type EvalResult = { parts: SolidPart[]; warnings: string[] };

class ModelError extends Error {
  constructor(at: string, msg: string) {
    super(at ? `${at} : ${msg}` : msg);
  }
}

const COLORS = ["#d9822b", "#4c8bf5", "#3fb37f", "#e5534b", "#a371f7", "#c9a227", "#2bb3c0", "#8c8c8c"];

/** Couleur CSS simple acceptée : #rgb, #rrggbb. */
export function cleanColor(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const s = v.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  return fallback;
}

/* ------------------------------------------------------------------ évaluation */

type Ctx = {
  m: ManifoldModule;
  arena: { delete(): void }[];
  defs: Record<string, unknown>;
  inputs: SolidInputs;
  nodes: number;
  segments: number;
  warnings: string[];
  using: string[];
};

/** Lit le JSON du modèle (texte ou objet). */
export function readModel(raw: unknown): { model: unknown } | { error: string } | null {
  if (raw == null || raw === "") return null;
  if (typeof raw === "string") {
    const s = raw.trim();
    if (!s) return null;
    try {
      return { model: JSON.parse(s) };
    } catch {
      return { error: "modèle : JSON invalide" };
    }
  }
  if (typeof raw === "object") return { model: raw };
  return { error: "modèle : objet JSON attendu" };
}

/**
 * Évalue un modèle : `{parts: [{name, color, shape}], defs, segments}` ou un nœud seul.
 * Les objets intermédiaires sont libérés ; les solides des pièces restent à libérer par l'appelant.
 */
export function evaluate(m: ManifoldModule, model: unknown, inputs: SolidInputs = {}): EvalResult {
  const ctx: Ctx = { m, arena: [], defs: {}, inputs, nodes: 0, segments: 48, warnings: [], using: [] };
  const parts: SolidPart[] = [];
  try {
    if (!model || typeof model !== "object" || Array.isArray(model)) throw new ModelError("", "objet attendu ({\"box\": [20, 20, 10]} ou {\"parts\": [...]})");
    const root = model as Record<string, unknown>;
    if (root.defs !== undefined) {
      if (!root.defs || typeof root.defs !== "object" || Array.isArray(root.defs)) throw new ModelError("defs", "objet {nom: nœud} attendu");
      ctx.defs = root.defs as Record<string, unknown>;
    }
    if (root.segments !== undefined) ctx.segments = segs(root.segments, "segments");
    const list: { name: string; color: string; shape: unknown; at: string; xf: Record<string, unknown> | null; xfAt: string }[] = [];
    if (Array.isArray(root.parts)) {
      if (root.parts.length > LIMITS.parts) throw new ModelError("parts", `${LIMITS.parts} pièces au plus`);
      root.parts.forEach((p, i) => {
        const at = `parts[${i}]`;
        if (!p || typeof p !== "object") throw new ModelError(at, "objet {name, color, shape} attendu");
        const o = p as Record<string, unknown>;
        if (o.shape === undefined) throw new ModelError(at, "shape manquant");
        list.push({ name: typeof o.name === "string" && o.name.trim() ? o.name.trim().slice(0, 60) : `piece${i + 1}`, color: cleanColor(o.color, COLORS[i % COLORS.length]), shape: o.shape, at: `${at}.shape`, xf: o, xfAt: at });
      });
      if (!list.length) throw new ModelError("parts", "aucune pièce");
    } else {
      list.push({ name: "piece1", color: cleanColor(root.color, COLORS[0]), shape: root, at: "", xf: null, xfAt: "" });
    }
    let tris = 0;
    for (const p of list) {
      let shape = node3(ctx, p.shape, p.at);
      // Transformations posées sur la pièce elle-même (`{"name", "shape", "at": [0, 60, 0]}`).
      if (p.xf) shape = transform3(ctx, shape, p.xf, p.xfAt);
      const st = shape.status();
      if (st && st !== "NoError") throw new ModelError(p.at, `opération impossible (${st})`);
      tris += shape.numTri();
      if (tris > LIMITS.triangles) throw new ModelError(p.at, `trop de triangles (${LIMITS.triangles} au plus) : baisser segments`);
      if (shape.isEmpty()) ctx.warnings.push(`${p.name} : pièce vide`);
      parts.push({ name: p.name, color: p.color, shape });
    }
  } catch (e) {
    for (const o of ctx.arena) safeDelete(o);
    throw e instanceof ModelError ? e : new ModelError("", String((e as Error)?.message ?? e));
  }
  const keep = new Set<unknown>(parts.map((p) => p.shape));
  for (const o of ctx.arena) if (!keep.has(o)) safeDelete(o);
  return { parts, warnings: ctx.warnings };
}

function safeDelete(o: { delete(): void }): void {
  try {
    o.delete();
  } catch { /* déjà libéré */ }
}

function track<T extends { delete(): void }>(ctx: Ctx, o: T): T {
  ctx.arena.push(o);
  return o;
}

function count(ctx: Ctx, at: string): void {
  if (++ctx.nodes > LIMITS.nodes) throw new ModelError(at, `modèle trop grand (${LIMITS.nodes} nœuds au plus)`);
}

function num(v: unknown, at: string, opts: { min?: number; max?: number; positive?: boolean } = {}): number {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  if (!Number.isFinite(n)) throw new ModelError(at, "nombre attendu");
  if (opts.positive && n <= 0) throw new ModelError(at, "doit être positif");
  const min = opts.min ?? -LIMITS.size, max = opts.max ?? LIMITS.size;
  if (n < min || n > max) throw new ModelError(at, `hors limites (${min} à ${max})`);
  return n;
}

function segs(v: unknown, at: string): number {
  return Math.round(num(v, at, { min: LIMITS.segments[0], max: LIMITS.segments[1] }));
}

function vec(v: unknown, n: 2 | 3, at: string, scalar = false): number[] {
  if (scalar && (typeof v === "number" || typeof v === "string")) {
    const x = num(v, at);
    return Array(n).fill(x);
  }
  if (!Array.isArray(v) || v.length !== n) throw new ModelError(at, `[${n === 2 ? "x, y" : "x, y, z"}] attendu`);
  return v.map((x, i) => num(x, `${at}[${i}]`));
}

const bool = (v: unknown): boolean => v === true || v === "true";

const OPS3 = ["union", "difference", "intersection", "hull"] as const;
const PRIMS3 = ["box", "cube", "sphere", "cylinder", "extrude", "revolve", "repeat", "use"] as const;

function keyOf(o: Record<string, unknown>, keys: readonly string[], at: string, what: string): string {
  const found = keys.filter((k) => o[k] !== undefined);
  if (found.length !== 1) throw new ModelError(at, found.length ? `une seule forme par nœud (${found.join(", ")})` : `${what} attendue : ${keys.join(", ")}`);
  return found[0];
}

function node3(ctx: Ctx, raw: unknown, at: string, depth = 0): Man {
  if (depth > LIMITS.depth) throw new ModelError(at, "imbrication trop profonde");
  count(ctx, at);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ModelError(at, "nœud attendu ({\"box\": …}, {\"union\": [...]}…)");
  const o = raw as Record<string, unknown>;
  const k = keyOf(o, [...PRIMS3, ...OPS3], at, "forme 3D");
  const here = at ? `${at}.${k}` : k;
  const q = o.segments !== undefined ? segs(o.segments, `${at}.segments`) : ctx.segments;
  let s: Man;
  switch (k) {
    case "box":
    case "cube": {
      const size = vec(o[k], 3, here, true);
      if (size.some((x) => x <= 0)) throw new ModelError(here, "dimensions positives attendues");
      s = track(ctx, ctx.m.Manifold.cube(size as Vec3, bool(o.center)));
      break;
    }
    case "sphere": {
      const v = o.sphere;
      const r = typeof v === "object" && v ? sphereR(v as Record<string, unknown>, here) : num(v, here, { positive: true });
      s = track(ctx, ctx.m.Manifold.sphere(r, q));
      break;
    }
    case "cylinder": {
      const c = o.cylinder as Record<string, unknown>;
      if (!c || typeof c !== "object") throw new ModelError(here, "{h, r} attendu");
      const h = num(c.h, `${here}.h`, { positive: true });
      const r = c.r !== undefined ? num(c.r, `${here}.r`, { positive: true }) : c.d !== undefined ? num(c.d, `${here}.d`, { positive: true }) / 2 : undefined;
      const r1 = c.r1 !== undefined ? num(c.r1, `${here}.r1`, { min: 0 }) : c.d1 !== undefined ? num(c.d1, `${here}.d1`, { min: 0 }) / 2 : r;
      const r2 = c.r2 !== undefined ? num(c.r2, `${here}.r2`, { min: 0 }) : c.d2 !== undefined ? num(c.d2, `${here}.d2`, { min: 0 }) / 2 : r1;
      if (r1 === undefined || r2 === undefined) throw new ModelError(here, "r (ou d, r1 / r2) manquant");
      if (r1 <= 0 && r2 <= 0) throw new ModelError(here, "un rayon doit être positif");
      // Manifold demande un rayon bas positif : un cône pointe en bas est retourné.
      if (r1 <= 0) {
        s = track(ctx, ctx.m.Manifold.cylinder(h, r2, 0, q, bool(c.center)));
        s = track(ctx, s.mirror([0, 0, 1]));
        if (!bool(c.center)) s = track(ctx, s.translate([0, 0, h]));
      } else s = track(ctx, ctx.m.Manifold.cylinder(h, r1, r2, q, bool(c.center)));
      break;
    }
    case "extrude": {
      const e = o.extrude as Record<string, unknown>;
      if (!e || typeof e !== "object") throw new ModelError(here, "{shape, h} attendu");
      const cs = shape2(ctx, e.shape, `${here}.shape`, depth + 1);
      const h = num(e.h, `${here}.h`, { positive: true });
      const twist = e.twist !== undefined ? num(e.twist, `${here}.twist`, { min: -3600, max: 3600 }) : 0;
      const top = e.scaleTop !== undefined ? vec(e.scaleTop, 2, `${here}.scaleTop`, true) : [1, 1];
      if (top.some((x) => x < 0 || x > 1000)) throw new ModelError(`${here}.scaleTop`, "0 à 1000");
      const div = e.divisions !== undefined ? Math.round(num(e.divisions, `${here}.divisions`, { min: 0, max: 512 })) : twist ? Math.min(256, Math.max(8, Math.ceil(Math.abs(twist) / 5))) : 0;
      s = track(ctx, cs.extrude(h, div, twist, top as Vec2, bool(e.center)));
      break;
    }
    case "revolve": {
      const r = o.revolve as Record<string, unknown>;
      if (!r || typeof r !== "object") throw new ModelError(here, "{shape, degrees} attendu");
      const cs = shape2(ctx, r.shape, `${here}.shape`, depth + 1);
      const b = cs.bounds();
      if (b.min[0] < -1e-9) throw new ModelError(`${here}.shape`, "le profil doit rester du côté x ≥ 0 (x = rayon, y = hauteur)");
      const deg = r.degrees !== undefined ? num(r.degrees, `${here}.degrees`, { min: -360, max: 360 }) : 360;
      if (deg === 0) throw new ModelError(`${here}.degrees`, "angle nul");
      s = track(ctx, cs.revolve(q, deg));
      break;
    }
    case "repeat": {
      const r = o.repeat as Record<string, unknown>;
      if (!r || typeof r !== "object") throw new ModelError(here, "{node, count, step, rotate} attendu");
      const n = Math.round(num(r.count, `${here}.count`, { min: 1, max: LIMITS.repeat }));
      const step = r.step !== undefined ? vec(r.step, 3, `${here}.step`) : [0, 0, 0];
      const rot = r.rotate !== undefined ? vec(r.rotate, 3, `${here}.rotate`) : [0, 0, 0];
      const base = node3(ctx, r.node, `${here}.node`, depth + 1);
      const copies: Man[] = [];
      for (let i = 0; i < n; i++) {
        let c = base;
        if (rot.some(Boolean)) c = track(ctx, c.rotate([rot[0] * i, rot[1] * i, rot[2] * i]));
        if (step.some(Boolean)) c = track(ctx, c.translate([step[0] * i, step[1] * i, step[2] * i]));
        copies.push(c);
      }
      s = copies.length === 1 ? copies[0] : track(ctx, ctx.m.Manifold.union(copies));
      break;
    }
    case "use": {
      s = node3(ctx, useDef(ctx, o.use, here), `defs.${String(o.use)}`, depth + 1);
      ctx.using.pop();
      break;
    }
    default: {
      const list = o[k];
      if (!Array.isArray(list) || !list.length) throw new ModelError(here, "liste de nœuds attendue");
      const kids = list.map((c, i) => node3(ctx, c, `${here}[${i}]`, depth + 1));
      if (kids.length === 1 && k !== "hull") s = kids[0];
      else if (k === "union") s = track(ctx, ctx.m.Manifold.union(kids));
      else if (k === "intersection") s = track(ctx, ctx.m.Manifold.intersection(kids));
      else if (k === "hull") s = track(ctx, ctx.m.Manifold.hull(kids));
      else {
        const rest = kids.length > 2 ? track(ctx, ctx.m.Manifold.union(kids.slice(1))) : kids[1];
        s = track(ctx, kids[0].subtract(rest));
      }
    }
  }
  return transform3(ctx, s, o, at);
}

function sphereR(o: Record<string, unknown>, at: string): number {
  if (o.r !== undefined) return num(o.r, `${at}.r`, { positive: true });
  if (o.d !== undefined) return num(o.d, `${at}.d`, { positive: true }) / 2;
  throw new ModelError(at, "r ou d attendu");
}

function useDef(ctx: Ctx, name: unknown, at: string): unknown {
  if (typeof name !== "string" || !Object.prototype.hasOwnProperty.call(ctx.defs, name)) throw new ModelError(at, `définition inconnue « ${String(name)} »`);
  if (ctx.using.includes(name)) throw new ModelError(at, `définition « ${name} » qui s'utilise elle-même`);
  ctx.using.push(name);
  return ctx.defs[name];
}

/** Transformations d'un nœud 3D, dans l'ordre : scale, mirror, rotate, at. */
function transform3(ctx: Ctx, s: Man, o: Record<string, unknown>, at: string): Man {
  let r = s;
  if (o.scale !== undefined) {
    const v = vec(o.scale, 3, `${at}.scale`, true);
    if (v.some((x) => x === 0)) throw new ModelError(`${at}.scale`, "échelle nulle");
    r = track(ctx, r.scale(v as Vec3));
  }
  if (o.mirror !== undefined) {
    const v = vec(o.mirror, 3, `${at}.mirror`);
    if (!v.some(Boolean)) throw new ModelError(`${at}.mirror`, "normale nulle");
    r = track(ctx, r.mirror(v as Vec3));
  }
  if (o.rotate !== undefined) r = track(ctx, r.rotate(vec(o.rotate, 3, `${at}.rotate`) as Vec3));
  if (o.at !== undefined) r = track(ctx, r.translate(vec(o.at, 3, `${at}.at`) as Vec3));
  return r;
}

/* ------------------------------------------------------------------ formes 2D */

const OPS2 = ["union", "difference", "intersection", "hull"] as const;
const PRIMS2 = ["rect", "square", "circle", "polygon", "path", "svg", "use", "slice", "project"] as const;

function shape2(ctx: Ctx, raw: unknown, at: string, depth: number): CS {
  if (depth > LIMITS.depth) throw new ModelError(at, "imbrication trop profonde");
  count(ctx, at);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ModelError(at, "forme 2D attendue ({\"rect\": …}, {\"circle\": …}, {\"path\": \"M…\"}…)");
  const o = raw as Record<string, unknown>;
  const k = keyOf(o, [...PRIMS2, ...OPS2], at, "forme 2D");
  const here = `${at}.${k}`;
  const q = o.segments !== undefined ? segs(o.segments, `${at}.segments`) : ctx.segments;
  let c: CS;
  switch (k) {
    case "rect":
    case "square": {
      const size = vec(o[k], 2, here, true);
      if (size.some((x) => x <= 0)) throw new ModelError(here, "dimensions positives attendues");
      c = track(ctx, ctx.m.CrossSection.square(size as Vec2, bool(o.center)));
      break;
    }
    case "circle": {
      const v = o.circle;
      const r = typeof v === "object" && v ? sphereR(v as Record<string, unknown>, here) : num(v, here, { positive: true });
      c = track(ctx, ctx.m.CrossSection.circle(r, q));
      break;
    }
    case "polygon": {
      const polys = readPolygons(o.polygon, here);
      c = track(ctx, new ctx.m.CrossSection(evenOdd(polys)));
      break;
    }
    case "path": {
      const d = o.path;
      if (typeof d !== "string" || !d.trim()) throw new ModelError(here, "chemin SVG attendu (\"M0 0 L10 0 …\")");
      const segsP = parsePath(d);
      if (!segsP) throw new ModelError(here, "chemin SVG illisible");
      const tol = o.tolerance !== undefined ? num(o.tolerance, `${at}.tolerance`, { min: 0.001, max: 10 }) : 0.05;
      // Y du SVG vers le bas → retourné, pour que le dessin vu de dessus reste à l'endroit.
      const rings = flatten(segsP, tol).filter((r) => r.ring.length >= 3).map((r) => r.ring.map(([x, y]) => [x, -y] as Vec2));
      if (!rings.length) throw new ModelError(here, "aucun contour fermé");
      c = track(ctx, new ctx.m.CrossSection(evenOdd(capPoints(rings, here))));
      break;
    }
    case "svg": {
      const svg = ctx.inputs.svg;
      if (!svg || !svg.layers.length) throw new ModelError(here, "aucun SVG : brancher svg-from (dessin, fichier ouvert, texte SVG)");
      const opt = o.svg && typeof o.svg === "object" ? (o.svg as Record<string, unknown>) : {};
      const colors = Array.isArray(opt.colors) ? opt.colors.map((x) => cleanColor(x, "")).filter(Boolean) : null;
      const layers = svg.layers.filter((l) => !colors || colors.includes(l.color));
      if (!layers.length) throw new ModelError(here, "aucun calque de ces couleurs dans le SVG");
      const list = layers.map((l) => track(ctx, new ctx.m.CrossSection(evenOdd(capPoints(l.rings, here)))));
      c = list.length === 1 ? list[0] : track(ctx, ctx.m.CrossSection.union(list));
      if (opt.fit !== undefined) {
        const fit = vec(opt.fit, 2, `${here}.fit`, true);
        const b = c.bounds();
        const w = b.max[0] - b.min[0], h = b.max[1] - b.min[1];
        if (w > 0 && h > 0) {
          const k2 = Math.min(fit[0] / w, fit[1] / h);
          c = track(ctx, c.scale(k2));
        }
      }
      break;
    }
    case "slice":
    case "project": {
      const v = o[k] as Record<string, unknown>;
      if (!v || typeof v !== "object") throw new ModelError(here, k === "slice" ? "{node, z} attendu" : "{node} attendu");
      const s = node3(ctx, v.node, `${here}.node`, depth + 1);
      c = track(ctx, k === "slice" ? s.slice(v.z !== undefined ? num(v.z, `${here}.z`) : 0) : s.project());
      break;
    }
    case "use": {
      c = shape2(ctx, useDef(ctx, o.use, here), `defs.${String(o.use)}`, depth + 1);
      ctx.using.pop();
      break;
    }
    default: {
      const list = o[k];
      if (!Array.isArray(list) || !list.length) throw new ModelError(here, "liste de formes attendue");
      const kids = list.map((x, i) => shape2(ctx, x, `${here}[${i}]`, depth + 1));
      if (kids.length === 1 && k !== "hull") c = kids[0];
      else if (k === "union") c = track(ctx, ctx.m.CrossSection.union(kids));
      else if (k === "intersection") c = track(ctx, ctx.m.CrossSection.intersection(kids));
      else if (k === "hull") c = track(ctx, ctx.m.CrossSection.hull(kids));
      else {
        const rest = kids.length > 2 ? track(ctx, ctx.m.CrossSection.union(kids.slice(1))) : kids[1];
        c = track(ctx, kids[0].subtract(rest));
      }
    }
  }
  // Centrage (chemins et SVG dessinés n'importe où).
  if (bool(o.center) && (k === "path" || k === "svg" || k === "polygon")) {
    const b = c.bounds();
    c = track(ctx, c.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2]));
  }
  return transform2(ctx, c, o, at);
}

function readPolygons(v: unknown, at: string): Poly2[] {
  if (!Array.isArray(v) || !v.length) throw new ModelError(at, "liste de points [[x, y], …] attendue");
  const nested = Array.isArray(v[0]) && Array.isArray((v[0] as unknown[])[0]);
  const rings = (nested ? v : [v]) as unknown[];
  const out = rings.map((r, i) => {
    if (!Array.isArray(r) || r.length < 3) throw new ModelError(`${at}[${i}]`, "3 points au moins");
    return r.map((p, j) => vec(p, 2, `${at}[${i}][${j}]`) as Vec2);
  });
  return capPoints(out, at);
}

function area2(r: Poly2): number {
  let a = 0;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] - r[i][0]) * (r[j][1] + r[i][1]);
  return a / 2;
}

function inside(p: Vec2, r: Poly2): boolean {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i], [xj, yj] = r[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/**
 * Règle pair-impair → règle « positive » de manifold : un contour contenu dans un nombre pair d'autres est un
 * extérieur (sens trigonométrique), dans un nombre impair un trou (sens horaire). Le point testé est le milieu
 * du premier côté, pour ne pas tomber sur un sommet partagé.
 */
export function evenOdd(rings: Poly2[]): Poly2[] {
  const list = rings.filter((r) => r.length >= 3);
  return list.map((r, i) => {
    const probe: Vec2 = [(r[0][0] + r[1][0]) / 2, (r[0][1] + r[1][1]) / 2];
    let depth = 0;
    for (let j = 0; j < list.length; j++) if (j !== i && inside(probe, list[j])) depth++;
    const ccw = area2(r) > 0;
    return ccw === (depth % 2 === 0) ? r : [...r].reverse();
  });
}

function capPoints(rings: Poly2[], at: string): Poly2[] {
  const n = rings.reduce((s, r) => s + r.length, 0);
  if (n > LIMITS.points) throw new ModelError(at, `trop de points (${LIMITS.points} au plus)`);
  return rings;
}

const JOINS: Record<string, string> = { round: "Round", square: "Square", miter: "Miter", bevel: "Bevel" };

/** Transformations d'une forme 2D, dans l'ordre : offset, scale, mirror, rotate, at. */
function transform2(ctx: Ctx, c: CS, o: Record<string, unknown>, at: string): CS {
  let r = c;
  if (o.offset !== undefined) {
    const d = num(o.offset, `${at}.offset`, { min: -10_000, max: 10_000 });
    const join = typeof o.join === "string" ? JOINS[o.join.toLowerCase()] : undefined;
    if (o.join !== undefined && !join) throw new ModelError(`${at}.join`, "round, square, miter ou bevel");
    r = track(ctx, r.offset(d, join ?? "Round", 2, ctx.segments));
  }
  if (o.scale !== undefined) {
    const v = vec(o.scale, 2, `${at}.scale`, true);
    if (v.some((x) => x === 0)) throw new ModelError(`${at}.scale`, "échelle nulle");
    r = track(ctx, r.scale(v as Vec2));
  }
  if (o.mirror !== undefined) {
    const v = vec(o.mirror, 2, `${at}.mirror`);
    if (!v.some(Boolean)) throw new ModelError(`${at}.mirror`, "normale nulle");
    r = track(ctx, r.mirror(v as Vec2));
  }
  if (o.rotate !== undefined) r = track(ctx, r.rotate(num(o.rotate, `${at}.rotate`, { min: -36_000, max: 36_000 })));
  if (o.at !== undefined) r = track(ctx, r.translate(vec(o.at, 2, `${at}.at`) as Vec2));
  return r;
}
