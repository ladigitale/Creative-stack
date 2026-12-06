// Types de la copie synchrone générée par scripts/build-jsonata-sync.mjs.
import type { ExprNode } from "jsonata";

/** Levée quand une fonction rend une promesse : l'évaluation doit passer par la vraie lib (async). */
export class SyncBail extends Error {}

export interface SyncExpression {
  /** Résultat direct (pas de promesse) ; lève les erreurs jsonata telles quelles. */
  evaluate(input: unknown, bindings?: Record<string, unknown>, callback?: (err: unknown, resp: unknown) => void): unknown;
  assign(name: string | symbol, value: unknown): void;
  registerFunction(name: string, implementation: (...args: never[]) => unknown, signature?: string): void;
  ast(): ExprNode;
}

/** Version de jsonata dont cette copie est dérivée. */
export const version: string;

declare function jsonata(source: string, options?: unknown): SyncExpression;
export default jsonata;
