import type { PainterlyOptions, PaintSource } from "./painterly";
import { runPainterly, type PainterlyOutput } from "./painterly-run";
import { PAINTERLY_WORKER_SOURCE } from "./painterly-worker-source";

type Reply = { id: number; progress?: number; result?: PainterlyOutput; error?: string };

/**
 * Calcule un jeu de gestes peint dans un Web Worker (script en blob:, compatible CSP des artefacts) : la page
 * reste fluide pendant les secondes de calcul, l'avancement arrive par `onProgress`. Un nouveau calcul ou
 * `cancel()` arrête le worker en cours (sa promesse est rejetée par `CancelledError`). Sans Worker (tests,
 * vieux navigateurs, CSP qui refuse blob:), repli sur le fil principal : même résultat, page figée le temps du calcul.
 */
export class PainterlyRunner {
  private worker: Worker | null = null;
  private url: string | null = null;
  private busy: { id: number; reject: (e: Error) => void } | null = null;
  private seq = 0;
  /** Moteur du dernier calcul. */
  engine: "worker" | "main" = "main";

  constructor(private useWorker = true) {}

  static supported(): boolean {
    return typeof Worker !== "undefined" && typeof Blob !== "undefined" && typeof URL?.createObjectURL === "function";
  }

  /** Vrai pendant un calcul dans le worker. */
  get running(): boolean { return !!this.busy; }

  run(img: PaintSource & { data: Uint8ClampedArray }, opts: PainterlyOptions, onProgress?: (p: number) => void): Promise<PainterlyOutput> {
    this.cancel();
    if (!this.useWorker || !PainterlyRunner.supported()) return this.main(img, opts, onProgress);
    let w: Worker;
    try {
      w = this.ensure();
    } catch {
      this.useWorker = false;
      return this.main(img, opts, onProgress);
    }
    const id = ++this.seq;
    const copy = new Uint8ClampedArray(img.data);
    // Le masque voyage à part, transféré comme l'image (pas de copie structurée d'un gros tableau dans les réglages).
    const { mask, ...rest } = opts;
    const mcopy = mask ? new Uint8ClampedArray(mask.data) : null;
    return new Promise<PainterlyOutput>((resolve, reject) => {
      this.busy = { id, reject };
      w.onmessage = (e: MessageEvent<Reply>) => {
        const m = e.data;
        if (m.id !== id || this.busy?.id !== id) return;
        if (typeof m.progress === "number") { onProgress?.(m.progress); return; }
        this.busy = null;
        this.engine = "worker";
        if (m.error) reject(new Error(m.error));
        else resolve(m.result!);
      };
      w.onerror = (e) => {
        e.preventDefault?.();
        if (this.busy?.id !== id) return;
        this.busy = null;
        this.stop();
        // Worker refusé (CSP…) ou planté : on bascule définitivement sur le fil principal.
        this.useWorker = false;
        this.main(img, opts, onProgress).then(resolve, reject);
      };
      const m = mask && mcopy ? { width: mask.width, height: mask.height, data: mcopy.buffer } : undefined;
      w.postMessage({ id, width: img.width, height: img.height, data: copy.buffer, opts: rest, mask: m }, mcopy ? [copy.buffer, mcopy.buffer] : [copy.buffer]);
    });
  }

  /** Arrête le calcul en cours (worker arrêté, promesse rejetée par `CancelledError`). Vrai s'il y en avait un. */
  cancel(): boolean {
    const b = this.busy;
    if (!b) return false;
    this.busy = null;
    this.stop();
    b.reject(new CancelledError());
    return true;
  }

  dispose(): void {
    this.cancel();
    this.stop();
  }

  private main(img: PaintSource, opts: PainterlyOptions, onProgress?: (p: number) => void): Promise<PainterlyOutput> {
    this.engine = "main";
    try {
      return Promise.resolve(runPainterly(img, opts, { progress: onProgress }));
    } catch (e) {
      return Promise.reject(e);
    }
  }

  private ensure(): Worker {
    if (this.worker) return this.worker;
    this.url = URL.createObjectURL(new Blob([PAINTERLY_WORKER_SOURCE], { type: "text/javascript" }));
    this.worker = new Worker(this.url, { name: "sonic-painterly" });
    return this.worker;
  }

  private stop(): void {
    this.worker?.terminate();
    this.worker = null;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
  }
}

/** Calcul arrêté (commande `cancel`, nouveau calcul, élément retiré). */
export class CancelledError extends Error {
  constructor() {
    super("calcul arrêté");
    this.name = "CancelledError";
  }
}
