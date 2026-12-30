/**
 * Réducteur calculé dans un Worker : une action qui prend des centaines de millisecondes ne fige plus la page.
 * Le script vient d'un blob: (autorisé par la CSP des artefacts) et n'est chargé qu'au premier besoin.
 */
export class ReducerWorker {
  private worker: Promise<Worker | null> | null = null;
  private waiting = new Map<number, { done: (v: unknown) => void; fail: (e: Error) => void }>();
  private next = 0;
  private closed = false;

  constructor(private readonly src: string) {}

  static available(): boolean {
    return typeof Worker === "function" && typeof Blob === "function" && typeof URL.createObjectURL === "function";
  }

  private start(): Promise<Worker | null> {
    return (this.worker ??= (async () => {
      try {
        const { STORE_WORKER_SOURCE } = await import("./store-worker-source");
        if (this.closed) return null;
        const url = URL.createObjectURL(new Blob([STORE_WORKER_SOURCE], { type: "text/javascript" }));
        const w = new Worker(url, { name: "sonic-store" });
        w.onmessage = (e) => {
          const { id, json, error } = e.data as { id?: number; json?: string; error?: string };
          const p = id === undefined ? undefined : this.waiting.get(id);
          if (!p) return;
          this.waiting.delete(id!);
          if (error !== undefined) p.fail(new Error(error));
          else p.done(json === undefined ? undefined : JSON.parse(json));
        };
        w.onerror = () => this.drop();
        w.postMessage({ src: this.src });
        return w;
      } catch {
        return null;
      }
    })());
  }

  /** `null` : pas de Worker ici, à calculer dans la page. */
  async run(state: unknown, bindings: Record<string, unknown>): Promise<{ result: unknown } | null> {
    const w = await this.start();
    if (!w || this.closed) return null;
    const id = this.next++;
    try {
      const result = await new Promise<unknown>((done, fail) => {
        this.waiting.set(id, { done, fail });
        w.postMessage({ id, state, bindings });
      });
      return { result };
    } catch (e) {
      if (e instanceof Lost) return null;
      throw e;
    }
  }

  /** Worker perdu : ce qui attendait est refait dans la page. */
  private drop(): void {
    void this.worker?.then((w) => w?.terminate());
    this.worker = Promise.resolve(null);
    for (const p of this.waiting.values()) p.fail(new Lost());
    this.waiting.clear();
  }

  close(): void {
    this.closed = true;
    this.drop();
  }
}

class Lost extends Error {}

/**
 * Résultat d'un calcul fait ailleurs : les branches inchangées reprennent leur référence (personne n'est notifié pour
 * rien), et ce qu'un formulaire a écrit pendant le calcul est gardé.
 */
export function merge(result: unknown, before: unknown, now: unknown): unknown {
  const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
  if (!obj(result) || !obj(before)) return result;
  const out = { ...result };
  for (const k of Object.keys(out)) if (out[k] && typeof out[k] === "object" && before[k] && JSON.stringify(out[k]) === JSON.stringify(before[k])) out[k] = before[k];
  if (obj(now)) for (const k of Object.keys(now)) if (now[k] !== before[k] && out[k] === before[k]) out[k] = now[k];
  return out;
}
