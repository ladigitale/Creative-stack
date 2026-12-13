/**
 * Fonctions JSONata des décors laser (doc agent : `src/addons/grbl/grbl.md`, section Décors) :
 * - `$laserDecors()` : liste `[{id, label, family, description}]` ;
 * - `$laserDecor(id, largeur, hauteur, options?)` : polylignes `[[[x, y], …], …]` (mm, y vers le bas) qui remplissent le
 *   rectangle [0, largeur] × [0, hauteur], découpées au cadre ; `options` : `{seed, pas}` ;
 * - `$laserDecorIn(id, contour, options?)` : idem dans un polygone `[[x, y], …]` (plaque arrondie, disque).
 */
import type { Expression } from "jsonata";
import { DECORS, decorFill, decorInPolygon, type DecorOptions, type Polyline } from "./decor";

const MAX_SIDE = 2000;

function readOptions(o: unknown): DecorOptions {
  const r = o && typeof o === "object" ? (o as Record<string, unknown>) : {};
  const n = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v));
  return { seed: n(r.seed), pas: n(r.pas) };
}

const side = (v: unknown, what: string) => {
  const x = Number(v);
  if (!Number.isFinite(x) || x <= 0) throw new Error(`$laserDecor : ${what} positive attendue (mm)`);
  return Math.min(MAX_SIDE, x);
};

export function registerLaserHelpers(expression: Expression): Expression {
  expression.registerFunction("laserDecors", () => DECORS.map((d) => ({ ...d })));
  expression.registerFunction("laserDecor", (id: unknown, w: unknown, h: unknown, o?: unknown): Polyline[] =>
    decorFill(String(id ?? ""), side(w, "largeur"), side(h, "hauteur"), readOptions(o)),
  );
  expression.registerFunction("laserDecorIn", (id: unknown, poly: unknown, o?: unknown): Polyline[] => {
    const pts = (Array.isArray(poly) ? poly : []).filter((q): q is number[] => Array.isArray(q) && q.length >= 2 && Number.isFinite(Number(q[0])) && Number.isFinite(Number(q[1])))
      .slice(0, 2000).map((q) => [Number(q[0]), Number(q[1])] as [number, number]);
    if (pts.length < 3) throw new Error("$laserDecorIn : contour d'au moins 3 points [x, y] attendu");
    return decorInPolygon(String(id ?? ""), pts, readOptions(o));
  });
  return expression;
}
