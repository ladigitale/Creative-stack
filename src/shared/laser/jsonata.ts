/**
 * Fonctions JSONata des décors laser (doc agent : `src/addons/grbl/grbl.md`, section Décors) :
 * - `$laserDecors()` : liste `[{id, label, family, description, aplats?}]` ;
 * - `$laserDecor(id, largeur, hauteur, options?)` : polylignes `[[[x, y], …], …]` (mm, y vers le bas) qui remplissent le
 *   rectangle [0, largeur] × [0, hauteur], découpées au cadre ; `options` : `{seed, pas, inverse}` ; un tissu (aplats)
 *   n'a pas de traits : `[]` ;
 * - `$laserDecorIn(id, contour, options?)` : idem dans un polygone `[[x, y], …]` (plaque arrondie, disque) ;
 * - `$laserDecorSurfaces(id, largeur, hauteur, options?)` : aplats d'un tissu, contours fermés `[[[x, y], …], …]` à
 *   remplir en pair-impair (`fill-rule="evenodd"`) ; décor au trait : `[]` ;
 * - `$laserDecorSurfacesIn(id, contour, options?, reserves?)` : idem dans un polygone, hors des polygones `reserves` ;
 * - `$laserHatch(contours, ecart)` : hachures horizontales de ces aplats, segments `[[x, y], [x, y]]` (aperçu 3D) ;
 * - `$laserOutline(contours, marge)` : zone à moins de `marge` mm d'une forme pleine (motif, texte), trous comblés,
 *   en polygones : la réserve qui arrête un décor au plus près de la forme ;
 * - `$laserClipOut(polylignes, polygones)` : polylignes privées de l'intérieur de ces polygones.
 */
import type { Expression } from "jsonata";
import { DECORS, clipOutsidePolygon, decorFill, decorInPolygon, decorSurfaces, decorSurfacesIn, surfaceHatch, type DecorOptions, type Polyline } from "./decor";
import { outlineAround } from "./outline";

const MAX_SIDE = 2000;

function readOptions(o: unknown): DecorOptions {
  const r = o && typeof o === "object" ? (o as Record<string, unknown>) : {};
  const n = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v));
  return { seed: n(r.seed), pas: n(r.pas), inverse: r.inverse === true || r.inverse === "oui" || r.inverse === 1 };
}

const side = (v: unknown, what: string) => {
  const x = Number(v);
  if (!Number.isFinite(x) || x <= 0) throw new Error(`$laserDecor : ${what} positive attendue (mm)`);
  return Math.min(MAX_SIDE, x);
};

/** Polygone `[[x, y], …]` lu d'une valeur JSONata (2000 points au plus), ou null. */
function readPoly(poly: unknown): Polyline | null {
  const pts = (Array.isArray(poly) ? poly : []).filter((q): q is number[] => Array.isArray(q) && q.length >= 2 && Number.isFinite(Number(q[0])) && Number.isFinite(Number(q[1])))
    .slice(0, 2000).map((q) => [Number(q[0]), Number(q[1])] as [number, number]);
  return pts.length >= 3 ? pts : null;
}

/** Contours d'aplats lus d'une valeur JSONata : 20 000 contours et 400 000 points au plus. */
function readRings(v: unknown): Polyline[] {
  const out: Polyline[] = [];
  let n = 0;
  for (const r of Array.isArray(v) ? v.slice(0, 20000) : []) {
    const p = readPoly(r);
    if (!p) continue;
    n += p.length;
    if (n > 400000) break;
    out.push(p);
  }
  return out;
}

export function registerLaserHelpers(expression: Expression): Expression {
  expression.registerFunction("laserDecors", () => DECORS.map((d) => ({ ...d })));
  expression.registerFunction("laserDecor", (id: unknown, w: unknown, h: unknown, o?: unknown): Polyline[] =>
    decorFill(String(id ?? ""), side(w, "largeur"), side(h, "hauteur"), readOptions(o)),
  );
  expression.registerFunction("laserDecorIn", (id: unknown, poly: unknown, o?: unknown): Polyline[] => {
    const pts = readPoly(poly);
    if (!pts) throw new Error("$laserDecorIn : contour d'au moins 3 points [x, y] attendu");
    return decorInPolygon(String(id ?? ""), pts, readOptions(o));
  });
  expression.registerFunction("laserDecorSurfaces", (id: unknown, w: unknown, h: unknown, o?: unknown): Polyline[] =>
    decorSurfaces(String(id ?? ""), side(w, "largeur"), side(h, "hauteur"), readOptions(o)),
  );
  expression.registerFunction("laserDecorSurfacesIn", (id: unknown, poly: unknown, o?: unknown, reserves?: unknown): Polyline[] => {
    const pts = readPoly(poly);
    if (!pts) throw new Error("$laserDecorSurfacesIn : contour d'au moins 3 points [x, y] attendu");
    const res = (Array.isArray(reserves) ? reserves.slice(0, 64) : []).map(readPoly).filter((r): r is Polyline => !!r);
    return decorSurfacesIn(String(id ?? ""), pts, readOptions(o), res);
  });
  expression.registerFunction("laserHatch", (rings: unknown, step: unknown): Polyline[] => {
    const e = Number(step);
    if (!Number.isFinite(e) || e < 0.1) throw new Error("$laserHatch : écart d'au moins 0,1 mm attendu");
    return surfaceHatch(readRings(rings), e);
  });
  expression.registerFunction("laserOutline", (rings: unknown, marge: unknown): Polyline[] => {
    const m = Number(marge ?? 0);
    if (!Number.isFinite(m) || m < 0 || m > 50) throw new Error("$laserOutline : marge de 0 à 50 mm attendue");
    let n = 0;
    const rs = readRings(rings).filter((r) => (n += r.length) <= 40000);
    return outlineAround(rs, m);
  });
  expression.registerFunction("laserClipOut", (lines: unknown, polys: unknown): Polyline[] => {
    let out = (Array.isArray(lines) ? lines.slice(0, 50000) : [])
      .map((l) => (Array.isArray(l) ? l.filter((q): q is number[] => Array.isArray(q) && q.length >= 2).map((q) => [Number(q[0]), Number(q[1])] as [number, number]) : []))
      .filter((l) => l.length >= 2 && l.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))) as Polyline[];
    for (const p of (Array.isArray(polys) ? polys.slice(0, 64) : []).map(readPoly)) if (p) out = clipOutsidePolygon(out, p);
    return out;
  });
  return expression;
}
