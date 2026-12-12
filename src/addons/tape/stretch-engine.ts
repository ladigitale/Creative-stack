/**
 * Moteur Signalsmith Stretch (MIT, WASM dans un AudioWorklet) chargé à la demande.
 *
 * Le paquet charge son processeur depuis une URL `blob:` que les pages à CSP stricte
 * refusent (script-src) : on lui donne l'URL du même fichier servi comme ressource du
 * bundle (même origine), que le processeur exécute dans le contexte du worklet.
 */

/** Ce que l'on utilise du nœud renvoyé par Signalsmith Stretch. */
export type StretchNode = AudioNode & {
  inputTime: number;
  schedule(o: Record<string, unknown>): Promise<unknown>;
  addBuffers(channels: Float32Array[]): Promise<number>;
  dropBuffers(): Promise<unknown>;
  setUpdateInterval(seconds: number, cb?: (t: number) => void): Promise<unknown>;
  latency(): Promise<number>;
};

export type StretchFactory = (ac: BaseAudioContext, options?: AudioWorkletNodeOptions) => Promise<StretchNode>;

type Loader = () => Promise<StretchFactory>;

const defaultLoader: Loader = async () => {
  const [mod, url] = await Promise.all([
    import("signalsmith-stretch"),
    import("signalsmith-stretch?url").then((m: { default: string }) => m.default),
  ]);
  const create = ((mod as { default?: unknown }).default ?? mod) as StretchFactory & { moduleUrl?: string };
  if (typeof create !== "function") throw new Error("module Signalsmith Stretch inattendu");
  // URL de la ressource (même origine en build d'application) plutôt que blob:.
  if (url && !/^data:/i.test(url)) create.moduleUrl = new URL(url, import.meta.url).href;
  return create;
};

let loader: Loader = defaultLoader;
let pending: Promise<StretchFactory> | null = null;

/** Fabrique de nœuds, chargée une fois par page. */
export function loadStretch(): Promise<StretchFactory> {
  pending ??= loader().catch((e: unknown) => {
    pending = null;
    throw new Error(`moteur d'étirement indisponible : ${e instanceof Error ? e.message : String(e)}`);
  });
  return pending;
}

/** Tests : remplace le chargeur (null : chargeur réel). */
export function setStretchLoader(next: Loader | null): void {
  loader = next ?? defaultLoader;
  pending = null;
}
