/// <reference path="./jsonata-file.d.ts" />
/**
 * Remplaçant du module `jsonata` pour les applications qui veulent les fonctions
 * creative-stack dans **toutes** les expressions (dont `sonic-jsonata` de Concorde) :
 *
 * ```ts
 * // vite.config
 * resolve: { alias: [{ find: /^jsonata$/, replacement: "@supersoniks/creative-stack/jsonata" }] }
 * ```
 *
 * Importe la vraie lib par son fichier (`jsonata/jsonata.js`) pour ne pas boucler sur l'alias.
 * À retirer le jour où Concorde exposera un `registerJsonataFunction`.
 */
import realJsonata from "jsonata/jsonata.js";
import type { Expression } from "jsonata";
import { registerCreativeJsonataHelpers } from "./jsonata-helpers";
import { perfActive, perfMark } from "./perf";

type JsonataFactory = (source: string, options?: unknown) => Expression;

const factory = realJsonata as unknown as JsonataFactory;

function jsonata(source: string, options?: unknown): Expression {
  return timed(registerCreativeJsonataHelpers(factory(source, options)), `jx${source.length}`);
}

/** Durée de chaque évaluation, relevée pour `sonic-perf` sous `jx<longueur de la source>`. */
function timed(expr: Expression, name: string): Expression {
  const evaluate = expr.evaluate.bind(expr);
  expr.evaluate = ((...args: Parameters<Expression["evaluate"]>) => {
    if (!perfActive()) return evaluate(...args);
    const t0 = performance.now();
    const out = evaluate(...args);
    void Promise.resolve(out).then(
      () => perfMark(name, performance.now() - t0),
      () => perfMark(name, performance.now() - t0),
    );
    return out;
  }) as Expression["evaluate"];
  return expr;
}

export default jsonata as unknown as typeof realJsonata;
