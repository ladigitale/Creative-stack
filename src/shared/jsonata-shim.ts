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
  return timed(registerCreativeJsonataHelpers(fast(factory(source, options))), `jx${source.length}`);
}

/*
 * Deux coûts de jsonata 2.x sans effet sur le résultat :
 * - à chaque nœud évalué et à chaque portée créée, il cherche des crochets de débogage
 *   (`Symbol.for("jsonata.__evaluate_entry")`…) en remontant toute la chaîne des portées ;
 *   on les lie (à `undefined`) dans chaque portée pour que la recherche s'arrête tout de suite ;
 * - `$substring` découpe toute la chaîne en caractères à chaque appel ; sans paire de
 *   substitution (UTF-16), `String.slice` donne le même résultat.
 * Environ un quart du temps d'un gros réducteur.
 */
const ENTRY = Symbol.for("jsonata.__evaluate_entry");
const EXIT = Symbol.for("jsonata.__evaluate_exit");
const PUSH = Symbol.for("jsonata.__createFrame_push");
type Frame = { bind(name: string | symbol, value: unknown): void };

function onFrame(_parent: Frame, frame: Frame): void {
  frame.bind(ENTRY, undefined);
  frame.bind(EXIT, undefined);
  frame.bind(PUSH, onFrame);
}

const SURROGATE = /[\uD800-\uDFFF]/;

/** `$substring` de jsonata (positions en points de code), sans découper les chaînes simples. */
export function substring(str: string | undefined, start: number, length?: number): string | undefined {
  if (typeof str === "undefined") return undefined;
  const chars: string | string[] = SURROGATE.test(str) ? Array.from(str) : str;
  const n = chars.length;
  if (n + start < 0) start = 0;
  let out: string | string[];
  if (typeof length !== "undefined") {
    if (length <= 0) return "";
    out = chars.slice(start, start >= 0 ? start + length : n + start + length);
  } else out = chars.slice(start);
  return typeof out === "string" ? out : out.join("");
}

function fast(expr: Expression): Expression {
  const e = expr as unknown as { assign(name: string | symbol, value: unknown): void };
  e.assign(ENTRY, undefined);
  e.assign(EXIT, undefined);
  e.assign(PUSH, onFrame);
  expr.registerFunction("substring", substring as never, "<s-nn?:s>");
  return expr;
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
