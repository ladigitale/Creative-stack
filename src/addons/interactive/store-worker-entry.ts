/** Calcul d'un réducteur long hors de la page. Reçoit `{src}` une fois, puis `{id, state, bindings}` ; répond `{id, result}` ou `{id, error}`. */
import type jsonata from "jsonata";
import { compileReducer } from "./reducer";

const port = self as unknown as { onmessage: ((e: MessageEvent) => void) | null; postMessage: (m: unknown) => void };
let expr: ReturnType<typeof jsonata> | null = null;

port.onmessage = async (e) => {
  const { src, id, state, bindings } = e.data as { src?: string; id?: number; state?: unknown; bindings?: Record<string, unknown> };
  try {
    if (src !== undefined) expr = compileReducer(src);
    if (id === undefined) return;
    const result = await expr!.evaluate(state, { ...bindings, state });
    // mêmes règles qu'une valeur d'état : passe par JSON, qui retire aussi les marques internes de JSONata
    port.postMessage({ id, json: result === undefined ? undefined : JSON.stringify(result) });
  } catch (err) {
    port.postMessage({ id, error: err instanceof Error ? err.message : JSON.stringify(err) });
  }
};
