/**
 * Fonctions JSONata ajoutées par la creative-stack (portées de Concorde visual-stack) :
 * `$cosine(a, b)`, `$rankBySimilarity(items, vectors, query, topN?, minScore?)`, `$mediaUrl(ref)`,
 * `$contrastColor(fond, candidates?, min?)`, `$contrastRatio(a, b)`, décors laser `$laserDecor`, `$laserDecorIn`, `$laserDecors`.
 *
 * Concorde 5.x n'offre pas de point d'extension pour les fonctions de `sonic-jsonata`.
 * Deux usages :
 *  - `registerCreativeJsonataHelpers(expr)` sur une expression qu'on compile soi-même ;
 *  - l'alias de build `jsonata` → `@supersoniks/creative-stack/jsonata` (voir `jsonata-shim.ts`),
 *    qui les ajoute à toutes les expressions, y compris celles de `sonic-jsonata`.
 */
import type { Expression } from "jsonata";
import { toMediaUrl } from "./mediaRef";
import { cosine, rankBySimilarity } from "./similarity";
import { registerAlgoHelpers } from "./algo/jsonata";
import { contrastColor, contrastRatio } from "./contrast";
import { registerLaserHelpers } from "./laser/jsonata";

export function registerCreativeJsonataHelpers(expression: Expression): Expression {
  expression.registerFunction("cosine", (a: unknown, b: unknown) => cosine(a, b));
  expression.registerFunction(
    "rankBySimilarity",
    (items: unknown, vectors: unknown, query: unknown, topN: unknown = 10, minScore: unknown = -1) =>
      rankBySimilarity(
        items as unknown[],
        vectors as number[][],
        query as number[],
        Number(topN),
        Number(minScore),
      ),
  );
  expression.registerFunction("mediaUrl", (value: unknown) => toMediaUrl(value));
  // texte lisible sur un fond (WCAG), comme CSS contrast-color() : src/addons/color/color.md
  expression.registerFunction("contrastColor", (bg: unknown, candidates?: unknown, min?: unknown) =>
    contrastColor(String(bg ?? ""), candidates as string[] | string | null, Number.isFinite(Number(min)) && min !== undefined && min !== null ? Number(min) : 4.5),
  );
  expression.registerFunction("contrastRatio", (a: unknown, b: unknown) => Math.round(contrastRatio(String(a ?? ""), String(b ?? "")) * 100) / 100);
  // algorithmes de jeu ($gridPath, $genMaze, $roll…) : src/addons/interactive/algo.md
  registerAlgoHelpers(expression);
  // décors gravés laser ($laserDecor, $laserDecorIn, $laserDecors) : src/addons/grbl/grbl.md
  registerLaserHelpers(expression);
  return expression;
}
