/** Logique pure des câbles (`sonic-cables` / `sonic-jack`) : liste des liaisons, boucles, tracé, prise visée. */

export type CableLink = { from: string; to: string; color?: string };
export type JackSide = "" | "left" | "right" | "up" | "down";
export type Point = { x: number; y: number };

/** Liaisons lues au plus dans le DataProvider (au-delà, ignorées). */
export const MAX_LINKS = 1000;
/** Distance (px) à laquelle le bout du câble s'accroche à une prise. */
export const SNAP_RADIUS = 34;

const SAFE_COLOR = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(rgb|hsl|oklch)a?\([\d\s.,%/deg+-]{3,60}\)|var\(--[\w-]{1,60}\))$/i;

export function safeColor(v: unknown): string {
  return typeof v === "string" && SAFE_COLOR.test(v.trim()) ? v.trim() : "";
}

const id = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" && Number.isFinite(v) ? String(v) : "");

/** Liaisons `[{from, to, color?}]` ; entrées incomplètes ou en double ignorées. */
export function readLinks(v: unknown): CableLink[] {
  const list = Array.isArray(v) ? v : v && typeof v === "object" ? [v] : [];
  const seen = new Set<string>();
  const out: CableLink[] = [];
  for (const raw of list) {
    if (out.length >= MAX_LINKS) break;
    const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const from = id(r.from);
    const to = id(r.to);
    const key = JSON.stringify([from, to]);
    if (!from || !to || seen.has(key)) continue;
    seen.add(key);
    const color = safeColor(r.color);
    out.push(color ? { from, to, color } : { from, to });
  }
  return out;
}

/** Module d'une prise : ce qui précède le premier point (`vcf.cutoff` → `vcf`). */
export function nodeOf(jackId: string): string {
  const i = jackId.indexOf(".");
  return i < 0 ? jackId : jackId.slice(0, i);
}

/** Vrai si relier `fromNode` → `toNode` ferme une boucle (`fromNode` dépend déjà de `toNode`). */
export function wouldLoop(links: readonly CableLink[], fromNode: string, toNode: string): boolean {
  if (fromNode === toNode) return true;
  const next = new Map<string, string[]>();
  for (const l of links) {
    const a = nodeOf(l.from);
    next.set(a, [...(next.get(a) ?? []), nodeOf(l.to)]);
  }
  const seen = new Set([toNode]);
  const stack = [toNode];
  while (stack.length) {
    for (const n of next.get(stack.pop()!) ?? []) {
      if (n === fromNode) return true;
      if (!seen.has(n)) {
        seen.add(n);
        stack.push(n);
      }
    }
  }
  return false;
}

/** Couleur stable d'un module sans couleur donnée (angle d'or, teintes voisines bien séparées). */
export function autoColor(jackId: string): string {
  const node = nodeOf(jackId);
  const n = Number(node);
  let h = Number.isFinite(n) && node !== "" ? n : 0;
  if (!Number.isFinite(n)) for (const c of node) h = (h * 31 + c.charCodeAt(0)) % 9973;
  return `hsl(${Math.round((((h * 137.508 + 15) % 360) + 360) % 360)} 85% 62%)`;
}

const VEC: Record<Exclude<JackSide, "">, Point> = { left: { x: -1, y: 0 }, right: { x: 1, y: 0 }, up: { x: 0, y: -1 }, down: { x: 0, y: 1 } };
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Tracé SVG : le câble sort de chaque prise du côté `side` ; sans côté, il pend comme un vrai câble. */
export function cablePath(a: Point, b: Point, sideA: JackSide = "", sideB: JackSide = ""): string {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const ctrl = (p: Point, side: JackSide): Point => {
    if (side) {
      const k = Math.min(140, 16 + d * 0.4);
      return { x: p.x + VEC[side].x * k, y: p.y + VEC[side].y * k };
    }
    const q = p === a ? b : a;
    return { x: p.x + (q.x - p.x) * 0.25, y: Math.max(a.y, b.y) + Math.min(90, 10 + d * 0.22) };
  };
  const c = ctrl(a, sideA);
  const e = ctrl(b, sideB);
  return `M${r1(a.x)} ${r1(a.y)}C${r1(c.x)} ${r1(c.y)} ${r1(e.x)} ${r1(e.y)} ${r1(b.x)} ${r1(b.y)}`;
}

/** Point le plus proche de (x, y), à `radius` px au plus. */
export function nearest<T extends Point>(points: readonly T[], x: number, y: number, radius = SNAP_RADIUS): T | null {
  let best: T | null = null;
  let bestD = radius;
  for (const p of points) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}
