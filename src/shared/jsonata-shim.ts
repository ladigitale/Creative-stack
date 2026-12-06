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
import syncJsonata, { SyncBail, type SyncExpression } from "./vendor/jsonata-sync.js";

type JsonataFactory = (source: string, options?: unknown) => Expression;

const factory = realJsonata as unknown as JsonataFactory;

function jsonata(source: string, options?: unknown): Expression {
  return timed(registerCreativeJsonataHelpers(dual(source, options)), `jx${source.length}`);
}

/*
 * jsonata 2.x évalue chaque nœud dans une fonction async : une promesse et un tour de
 * microtâche par nœud, environ 40 % du temps d'un gros réducteur, même quand aucune fonction
 * n'est asynchrone. On évalue d'abord avec une copie synchrone (`vendor/jsonata-sync.js`,
 * générée depuis la lib installée). Si une fonction rend une promesse, ou si la récursion
 * dépasse la pile JS (la voie async la vide à chaque `await`), l'expression passe pour de bon
 * à la vraie lib : cette évaluation est refaite, et la fonction asynchrone a pu être appelée
 * une fois de plus (sa première promesse est ignorée).
 */
function dual(source: string, options?: unknown): Expression {
  const sync: SyncExpression = syncJsonata(source, options);
  sync.registerFunction("substring", substring as never, "<s-nn?:s>");
  const setup: ((e: Expression) => void)[] = [];
  let real: Expression | null = null;
  let asyncOnly = false;
  const toReal = (): Expression => {
    if (!real) {
      real = fast(factory(source, options));
      for (const apply of setup) apply(real);
    }
    return real;
  };
  const both = (apply: (e: Expression) => void) => {
    setup.push(apply);
    if (real) apply(real);
  };
  const expr = {
    evaluate(input: unknown, bindings?: Record<string, unknown>, callback?: (err: unknown, resp: unknown) => void) {
      if (!asyncOnly) {
        try {
          return Promise.resolve(sync.evaluate(input, bindings, callback));
        } catch (err) {
          if (!(err instanceof SyncBail) && !isStackOverflow(err)) return Promise.reject(err);
          asyncOnly = true;
        }
      }
      return toReal().evaluate(input, bindings, callback as never);
    },
    assign(name: string, value: unknown) {
      sync.assign(name, value);
      both((e) => e.assign(name, value));
    },
    registerFunction(name: string, implementation: (...args: never[]) => unknown, signature?: string) {
      sync.registerFunction(name, implementation, signature);
      both((e) => e.registerFunction(name, implementation as never, signature));
    },
    ast: () => sync.ast(),
  };
  return expr as unknown as Expression;
}

function isStackOverflow(err: unknown): boolean {
  const e = err as { name?: string; message?: string } | null;
  return !!e && ((e.name === "RangeError" && /call stack/i.test(e.message ?? "")) || e.name === "InternalError");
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
