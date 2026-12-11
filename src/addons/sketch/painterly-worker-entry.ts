/**
 * Point d'entrée du Web Worker du peintre (empaqueté par scripts/build-painterly-worker.mjs dans
 * painterly-worker-source.ts). Reçoit {id, width, height, data (ArrayBuffer RGBA), opts} ; envoie
 * {id, progress} pendant le calcul (au plus toutes les ~80 ms), puis {id, result} ou {id, error}.
 * L'annulation se fait en arrêtant le worker (terminate).
 */
import { runPainterly } from "./painterly-run";
import type { PainterlyOptions } from "./painterly";

export type PainterlyJob = { id: number; width: number; height: number; data: ArrayBuffer; opts: PainterlyOptions };

const scope = self as unknown as { onmessage: ((e: MessageEvent<PainterlyJob>) => void) | null; postMessage: (m: unknown) => void };
scope.onmessage = (e) => {
  const { id, width, height, data, opts } = e.data;
  let last = 0;
  const progress = (p: number) => {
    const now = Date.now();
    if (now - last < 80) return;
    last = now;
    scope.postMessage({ id, progress: Math.max(0, Math.min(1, p)) });
  };
  try {
    const result = runPainterly({ width, height, data: new Uint8ClampedArray(data) }, opts, { progress });
    scope.postMessage({ id, result });
  } catch (err) {
    scope.postMessage({ id, error: err instanceof Error ? err.message : String(err) });
  }
};
