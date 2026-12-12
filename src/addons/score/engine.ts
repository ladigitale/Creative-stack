/**
 * Moteur de gravure de `sonic-score` : Verovio (LGPL-3.0), version exacte servie par jsDelivr, chargé au premier
 * usage (environ 2,5 Mo compressés, WebAssembly inclus dans le module) et partagé par la page. Il n'est pas
 * empaqueté dans creative-stack : la page le charge comme une bibliothèque séparée.
 */

export const VEROVIO_VERSION = "6.4.1";
const BASE = `https://cdn.jsdelivr.net/npm/verovio@${VEROVIO_VERSION}/dist/`;
export const VEROVIO_MODULE = `${BASE}verovio-module.mjs`;
export const VEROVIO_TOOLKIT = `${BASE}verovio.mjs`;

/** Une entrée de `renderToTimemap` : instant (ms), notes qui commencent (`on`) et finissent (`off`). */
export type TimemapEntry = { tstamp: number; qstamp?: number; tempo?: number; on?: string[]; off?: string[] };

/** Partie de l'API du toolkit Verovio utilisée par `sonic-score`. */
export type VerovioToolkit = {
  setOptions(options: Record<string, unknown>): void;
  loadData(data: string): boolean;
  getPageCount(): number;
  renderToSVG(page: number): string;
  renderToTimemap(options?: Record<string, unknown>): TimemapEntry[];
  getMIDIValuesForElement(id: string): { pitch: number; time: number; duration: number };
  getPageWithElement(id: string): number;
  redoLayout(options?: Record<string, unknown>): void;
  getLog(): string;
  getVersion(): string;
};

/** Ce que fournit un chargeur : une fabrique d'instances du module WebAssembly et la classe du toolkit. */
export type VerovioRuntime = {
  module: () => Promise<unknown>;
  Toolkit: new (module: unknown) => VerovioToolkit;
};
export type VerovioLoader = () => Promise<VerovioRuntime>;

/**
 * Altérations (dièses > 0, bémols < 0) d'un champ `K:` ABC, calculées comme le lecteur ABC de Verovio
 * (`ABCInput::ParseKey`). 0 aussi pour une tonalité sans tonique (`K:none`).
 */
export function abcKeyAccidentals(field: string): number {
  const m = /^\s*([A-G])([#b]?)\s*([A-Za-z]{0,3})/.exec(field);
  if (!m) return 0;
  let n = "FCGDAEB".indexOf(m[1]) - 1 + (m[2] === "#" ? 7 : m[2] === "b" ? -7 : 0);
  const mode = m[3].toLowerCase();
  if (mode === "min" || (mode[0] === "m" && !/[a-z]/.test(mode[1] ?? ""))) n -= 3;
  else if (mode === "dor") n -= 2;
  else if (mode === "phr") n -= 4;
  else if (mode === "lyd") n += 1;
  else if (mode === "mix") n -= 1;
  else if (mode === "aeo") n -= 3;
  else if (mode === "loc") n -= 5;
  return n;
}

/** Champs `K:` d'un texte ABC, en-têtes et changements en ligne `[K:…]`, dans l'ordre. */
export function abcKeys(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/^K:([^%\n]*)|\[K:([^\]%\n]*)\]/gm)) out.push(m[1] ?? m[2] ?? "");
  return out;
}

/**
 * Un module WebAssembly et l'état que le lecteur ABC de Verovio 6.4 y laisse : les altérations de la dernière
 * tonalité qui en avait restent appliquées aux pièces suivantes écrites en do majeur ou la mineur (variable
 * globale `keyPitchAlter`, remise à zéro seulement par une tonalité altérée).
 */
type Slot = { wasm: unknown; altered: boolean };

/** Toolkit lié à un module : `load` choisit un module sain pour un texte ABC sans altération à la clé. */
export class VerovioHandle {
  constructor(
    private engine: VerovioEngine,
    private slot: Slot,
    public tk: VerovioToolkit,
  ) {}

  /** Charge `text` (options déjà posées par `options`) et rend le toolkit utilisé. */
  async load(text: string, options: Record<string, unknown>): Promise<VerovioToolkit> {
    const keys = /^\s*X:/m.test(text) ? abcKeys(text) : null;
    if (keys && this.slot.altered && !abcKeyAccidentals(keys[0] ?? "")) {
      this.slot = await this.engine.cleanSlot();
      this.tk = new this.engine.runtime.Toolkit(this.slot.wasm);
    }
    this.tk.setOptions(options);
    const ok = this.tk.loadData(text);
    if (keys && keys.some((k) => abcKeyAccidentals(k) !== 0)) this.slot.altered = true;
    if (!ok) throw new Error("partition illisible (ABC, MusicXML, MEI, Humdrum ou PAE attendus)");
    return this.tk;
  }
}

/** Moteur partagé par la page : runtime Verovio et modules WebAssembly instanciés. */
export class VerovioEngine {
  private slots: Slot[] = [];
  private pending: Promise<Slot> | null = null;

  constructor(public runtime: VerovioRuntime) {}

  private async newSlot(): Promise<Slot> {
    const slot = { wasm: await this.runtime.module(), altered: false };
    this.slots.push(slot);
    return slot;
  }

  /** Premier module (partagé) ; un nouveau n'est instancié que pour l'ABC, quand tous sont marqués. */
  async cleanSlot(): Promise<Slot> {
    const free = this.slots.find((s) => !s.altered);
    if (free) return free;
    this.pending ??= this.newSlot().finally(() => (this.pending = null));
    return this.pending;
  }

  async handle(): Promise<VerovioHandle> {
    const slot = this.slots[0] ?? (await this.cleanSlot());
    return new VerovioHandle(this, slot, new this.runtime.Toolkit(slot.wasm));
  }

  /** Nombre de modules WebAssembly instanciés (tests). */
  get modules(): number {
    return this.slots.length;
  }
}

const cdnLoader: VerovioLoader = async () => {
  const [mod, kit] = await Promise.all([
    import(/* @vite-ignore */ VEROVIO_MODULE) as Promise<{ default: () => Promise<unknown> }>,
    import(/* @vite-ignore */ VEROVIO_TOOLKIT) as Promise<{ VerovioToolkit: new (m: unknown) => VerovioToolkit }>,
  ]);
  return { module: () => mod.default(), Toolkit: kit.VerovioToolkit };
};

let loader: VerovioLoader = cdnLoader;
let shared: Promise<VerovioEngine> | null = null;

/** Moteur Verovio de la page (chargé une fois, premier module instancié). */
export function loadVerovio(): Promise<VerovioEngine> {
  shared ??= loader()
    .then(async (rt) => {
      const engine = new VerovioEngine(rt);
      await engine.cleanSlot();
      return engine;
    })
    .catch((e) => {
      shared = null;
      throw new Error(`chargement du moteur de partition impossible (réseau ou CSP) : ${String((e as Error)?.message ?? e)}`);
    });
  return shared;
}

/** Remplace le chargeur (tests : module local). */
export function setVerovioLoader(l: VerovioLoader | null): void {
  loader = l ?? cdnLoader;
  shared = null;
}
