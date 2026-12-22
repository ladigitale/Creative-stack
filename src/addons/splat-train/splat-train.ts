import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { loadBrush, type BrushLoader, type BrushModule, type BrushAppLike, type TrainingLike, type BrushMessageLike } from "./brush";

export type SplatTrainStatus = "idle" | "unsupported" | "loading" | "training" | "paused" | "done" | "stopped" | "error";

export type SplatTrainState = {
  status: SplatTrainStatus;
  /** Étape de chargement : moteur (téléchargement de Brush), donnees (jeu COLMAP), entrainement. */
  phase: "moteur" | "donnees" | "entrainement" | null;
  error: string | null;
  /** Téléchargement du moteur 0..1. */
  engine: number;
  iter: number;
  total: number;
  progress: number;
  splats: number;
  psnr: number | null;
  ssim: number | null;
  views: number | null;
  elapsedMs: number;
  stepsPerSecond: number | null;
  previews: number;
  /** Splats courants pour sonic-3d (dataProvider) : {kind: splat, format: ply, url blob:, name}. */
  asset: { kind: "splat"; format: "ply"; url: string; name: string; flip?: boolean } | null;
  /** Même fichier pour sonic-media-download : {url, name, mime}. */
  ply: { url: string; name: string; mime: string } | null;
  bytes: number | null;
};

export const DEFAULTS = { iterations: 3000, maxResolution: 640, shDegree: 1, maxSplats: 300_000, previewEvery: 500 };
const LIMITS = {
  iterations: [100, 30000],
  maxResolution: [128, 1920],
  shDegree: [0, 3],
  maxSplats: [1000, 3_000_000],
  previewEvery: [0, 30000],
} as const;
const BATCH = 10;
const PUBLISH_MS = 250;
/** Délai sans réponse du moteur au-delà duquel l'entraînement est déclaré bloqué (chargement compris). */
export const STALL_MS = 180_000;
const CRASH = "le moteur Brush s’est arrêté : carte graphique ou navigateur incompatible (essayez Chrome ou Edge à jour sur ordinateur)";

/**
 * Tampons de stockage par étage de calcul que demande Brush : le noyau `project_forward` en lie 11, plus le
 * tampon de métadonnées de CubeCL. En dessous (WebGPU logiciel, certains GPU mobiles), le moteur plante à la
 * première itération, après avoir téléchargé ses 8 Mo.
 */
export const BRUSH_STORAGE_BUFFERS = 12;

type GpuLike = { requestAdapter?: () => Promise<{ limits?: { maxStorageBuffersPerShaderStage?: number } } | null> };

/** Vérifie que le GPU peut faire tourner Brush ; renvoie la raison du refus, ou null. */
export async function gpuProblem(gpu: unknown): Promise<string | null> {
  const g = gpu as GpuLike | undefined | null;
  if (!g) return "WebGPU indisponible : Chrome ou Edge récent sur ordinateur, ou Chrome Android";
  if (typeof g.requestAdapter !== "function") return null;
  let adapter: Awaited<ReturnType<NonNullable<GpuLike["requestAdapter"]>>>;
  try { adapter = await g.requestAdapter(); } catch { adapter = null; }
  if (!adapter) return "aucune carte graphique WebGPU utilisable : mettez à jour le navigateur ou les pilotes, ou essayez sur un autre appareil";
  const buffers = Number(adapter.limits?.maxStorageBuffersPerShaderStage);
  if (Number.isFinite(buffers) && buffers < BRUSH_STORAGE_BUFFERS) {
    return `carte graphique trop limitée pour l’entraînement (${buffers} tampons de calcul sur ${BRUSH_STORAGE_BUFFERS} requis) : essayez sur un ordinateur avec Chrome ou Edge à jour`;
  }
  return null;
}

function clampInt(v: unknown, [min, max]: readonly [number, number], fallback: number): number {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

export function emptyTrainState(): SplatTrainState {
  return {
    status: "idle", phase: null, error: null, engine: 0, iter: 0, total: 0, progress: 0, splats: 0, psnr: null, ssim: null,
    views: null, elapsedMs: 0, stepsPerSecond: null, previews: 0, asset: null, ply: null, bytes: null,
  };
}

/** Réglages Brush (clés de TrainStreamConfig) dérivés des attributs. */
export function brushConfig(initial: Record<string, unknown>, o: { iterations: number; maxResolution: number; shDegree: number; maxSplats: number }): Record<string, unknown> {
  return {
    ...initial,
    "total-train-iters": o.iterations,
    "max-resolution": o.maxResolution,
    "sh-degree": o.shDegree,
    "max-splats": o.maxSplats,
    // la densification s'arrête à mi-parcours, comme les 15 000 / 30 000 itérations par défaut
    "growth-stop-iter": Math.max(1, Math.round(o.iterations / 2)),
    "eval-every": Math.max(100, Math.round(o.iterations / 5)),
  };
}

/** Une URL de jeu acceptée : https, ou produite dans la page (blob:). */
export function datasetUrl(v: unknown): string {
  const raw = typeof v === "string" ? v : v && typeof v === "object" ? (v as { url?: unknown }).url : "";
  const url = typeof raw === "string" ? raw.trim() : "";
  return /^(https:\/\/|blob:)/i.test(url) ? url : "";
}

/**
 * Entraînement de Gaussian splats dans le navigateur (Brush, WebGPU) à partir d'un jeu COLMAP
 * (ZIP images/ + sparse/0, ex. `dataset` de sonic-reconstruct) ou d'un .ply de splats à affiner.
 * Publie régulièrement les splats en .ply pour sonic-3d (`asset`) et sonic-media-download (`ply`).
 * Rien n'est envoyé : le calcul se fait sur la carte graphique de l'appareil (Chrome / Edge récents).
 */
@customElement("sonic-splat-train")
export class SonicSplatTrain extends LitElement {
  /** DP (chemin pointé) d'une URL ou d'un objet {url} : le jeu à entraîner ; plusieurs, séparés par des virgules : le dernier mis à jour l'emporte. */
  @property({ type: String }) source = "";
  /** DP {start: n, stop: n, export: n, pause: bool} (compteurs, pause booléen). */
  @property({ type: String }) control = "";
  /** Démarre dès qu'une source est disponible. */
  @property({ type: Boolean }) auto = false;
  @property({ type: Number }) iterations = DEFAULTS.iterations;
  @property({ type: Number, attribute: "max-resolution" }) maxResolution = DEFAULTS.maxResolution;
  @property({ type: Number, attribute: "sh-degree" }) shDegree = DEFAULTS.shDegree;
  @property({ type: Number, attribute: "max-splats" }) maxSplats = DEFAULTS.maxSplats;
  /** Itérations entre deux aperçus publiés (0 : à la fin seulement). */
  @property({ type: Number, attribute: "preview-every" }) previewEvery = DEFAULTS.previewEvery;
  /** Retourne la scène (repère COLMAP, axe Y vers le bas) dans l'aperçu sonic-3d. */
  @property({ type: Boolean }) flip = false;
  @property({ type: String }) name = "splats";
  /** DP {iterations, maxResolution, shDegree, maxSplats, previewEvery} lu à chaque start (remplace les attributs). */
  @property({ type: String }) settings = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  /** Chargeur du moteur (remplaçable pour les tests). */
  loader: BrushLoader = loadBrush;
  /** Délai de garde du moteur (ms, remplaçable pour les tests). */
  stallMs = STALL_MS;

  private state: SplatTrainState = emptyTrainState();
  private url = "";
  private unsubs: (() => void)[] = [];
  private triggers = { start: new CounterTrigger(), stop: new CounterTrigger(), export: new CounterTrigger() };
  private paused = false;
  private resume: (() => void) | null = null;
  private run = 0;
  /** Vérification du GPU en cours : un arrêt ou un nouveau départ pendant l'attente l'annule. */
  private checks = 0;
  private training: TrainingLike | null = null;
  private app: BrushAppLike | null = null;
  private kinds: Record<number, string> = {};
  private lastPublish = 0;
  private lastPreviewIter = 0;
  private plyUrl = "";
  private exporting: Promise<void> | null = null;
  private pumping: TrainingLike | null = null;

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  private get out(): string {
    return this.outDataProvider || `${this.id || "splatTrain"}State`;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    this.listen();
    this.publish(true);
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.stop(false);
    if (this.plyUrl) URL.revokeObjectURL(this.plyUrl);
    this.plyUrl = "";
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("source") || c.has("control")) this.listen();
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    // plusieurs sources possibles (jeu reconstruit, ZIP ouvert…) : la dernière mise à jour l'emporte
    for (const path of this.source.split(",").map((p) => p.trim()).filter(Boolean)) {
      this.unsubs.push(listenDp(path, (v) => {
        const url = datasetUrl(v);
        if (!url || url === this.url) return;
        this.url = url;
        if (this.auto) void this.start();
      }));
    }
    if (this.control) {
      for (const t of Object.values(this.triggers)) t.reset();
      this.unsubs.push(listenDp(this.control, (v) => {
        const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
        if (this.triggers.start.feed(o.start)) void this.start();
        if (this.triggers.stop.feed(o.stop)) this.stop(true);
        if (this.triggers.export.feed(o.export)) void this.exportPly();
        if (typeof o.pause === "boolean") this.setPaused(o.pause);
      }));
    }
  }

  private opts() {
    const raw = this.settings ? plain<Record<string, unknown> | null>((dp(this.settings) as unknown as { get?: () => unknown }).get?.()) : null;
    const s = raw && typeof raw === "object" ? raw : {};
    const pick = (k: keyof typeof DEFAULTS, attr: unknown) => clampInt(s[k] ?? attr, LIMITS[k], DEFAULTS[k]);
    return {
      iterations: pick("iterations", this.iterations),
      maxResolution: pick("maxResolution", this.maxResolution),
      shDegree: pick("shDegree", this.shDegree),
      maxSplats: pick("maxSplats", this.maxSplats),
      previewEvery: pick("previewEvery", this.previewEvery),
    };
  }

  /** Lance (ou relance) un entraînement sur la source courante. */
  async start(): Promise<void> {
    if (!this.url) { this.fail("aucun jeu à entraîner : attendre la fin de la reconstruction"); return; }
    const asked = ++this.checks;
    const problem = await gpuProblem((globalThis.navigator as Navigator & { gpu?: unknown } | undefined)?.gpu);
    if (asked !== this.checks) return;
    if (problem) {
      this.stop(false);
      this.state = { ...emptyTrainState(), status: "unsupported", error: problem };
      this.publish(true);
      return;
    }
    this.stop(false);
    const run = ++this.run;
    const o = this.opts();
    this.paused = false;
    this.lastPreviewIter = 0;
    this.state = { ...emptyTrainState(), status: "loading", phase: "moteur", total: o.iterations, asset: this.state.asset, ply: this.state.ply, bytes: this.state.bytes };
    this.publish(true);
    try {
      const mod = await this.loader((loaded, total) => {
        if (run !== this.run) return;
        this.state = { ...this.state, engine: total > 0 ? Math.min(1, loaded / total) : 0 };
        this.publish(false);
      });
      if (run !== this.run) return;
      this.kinds = kindNames(mod);
      if (!this.app) {
        const app = new mod.BrushApp();
        await this.guarded(app.init());
        this.app = app;
      }
      if (run !== this.run) return;
      this.state = { ...this.state, engine: 1, phase: "donnees" };
      this.publish(true);
      const training = this.app.startTrainingFromUrl(this.url, async (initial) => brushConfig(initial, o));
      this.training = training;
      await this.pump(run, training, o.previewEvery);
    } catch (e) {
      if (run === this.run) this.fail(e instanceof Error ? e.message : String(e));
    }
  }

  private async pump(run: number, training: TrainingLike, previewEvery: number): Promise<void> {
    this.pumping = training;
    try {
      await this.loop(run, training, previewEvery);
    } finally {
      this.pumping = null;
      // arrêté pendant un appel : libéré seulement maintenant que Brush ne travaille plus dessus
      if (run !== this.run) release(training);
    }
  }

  private async loop(run: number, training: TrainingLike, previewEvery: number): Promise<void> {
    const started = performance.now();
    for (;;) {
      while (this.paused && run === this.run) await new Promise<void>((r) => { this.resume = r; });
      if (run !== this.run) return;
      const msgs = await this.guarded(training.trainSteps(BATCH));
      if (run !== this.run) { for (const m of msgs) m.free?.(); return; }
      if (msgs.length === 0) break;
      for (const m of msgs) this.apply(m);
      const elapsed = performance.now() - started;
      if (this.state.iter > 0 && elapsed > 0) this.state.stepsPerSecond = Math.round((this.state.iter / elapsed) * 10000) / 10;
      this.publish(false);
      if (previewEvery > 0 && this.state.iter - this.lastPreviewIter >= previewEvery) {
        this.lastPreviewIter = this.state.iter;
        await this.exportPly();
      }
    }
    if (run !== this.run) return;
    await this.exportPly();
    this.state = { ...this.state, status: "done", phase: null, progress: 1 };
    this.publish(true);
  }

  /**
   * Un panic Rust dans Brush (erreur WebGPU, limite de la carte) arrête le module WebAssembly sans
   * rejeter la promesse en cours : on l'attend avec un délai de garde et on guette l'erreur globale.
   */
  private guarded<T>(p: Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      let timer: ReturnType<typeof setTimeout> | null = null;
      const done = () => {
        if (timer) clearTimeout(timer);
        globalThis.removeEventListener?.("error", onError);
      };
      const onError = (e: Event) => {
        const err = (e as ErrorEvent).error;
        if (typeof WebAssembly !== "undefined" && err instanceof WebAssembly.RuntimeError) { done(); reject(new Error(CRASH)); }
      };
      timer = setTimeout(() => { done(); reject(new Error(`${CRASH} (aucune réponse depuis ${Math.round(this.stallMs / 1000)} s)`)); }, this.stallMs);
      globalThis.addEventListener?.("error", onError);
      p.then((v) => { done(); resolve(v); }, (e) => { done(); reject(e); });
    });
  }

  private apply(m: BrushMessageLike): void {
    const kind = this.kinds[m.kind] ?? "";
    const s = this.state;
    switch (kind) {
      case "DatasetLoaded":
        s.views = m.trainViews ?? s.views;
        break;
      case "SplatsUpdated":
      case "RefineStep":
        if (m.numSplats != null) s.splats = m.numSplats;
        break;
      case "TrainStep":
        if (s.status !== "training") { s.status = "training"; s.phase = "entrainement"; }
        if (m.iter != null) s.iter = m.iter;
        if (m.elapsedMs != null) s.elapsedMs = Math.round(m.elapsedMs);
        s.progress = s.total > 0 ? Math.min(1, s.iter / s.total) : 0;
        break;
      case "EvalResult":
        if (m.psnr != null) s.psnr = Math.round(m.psnr * 100) / 100;
        if (m.ssim != null) s.ssim = Math.round(m.ssim * 1000) / 1000;
        break;
      case "Warning":
        if (m.text) console.warn("[sonic-splat-train]", m.text);
        break;
    }
    m.free?.();
  }

  /** Publie les splats courants en .ply (aperçu sonic-3d et téléchargement). */
  async exportPly(): Promise<void> {
    if (this.exporting) return this.exporting;
    const training = this.training;
    if (!training) return;
    this.exporting = (async () => {
      const splats = training.currentSplats();
      if (!splats) return;
      try {
        const bytes = await this.guarded(splats.exportPly());
        const blob = new Blob([bytes as BlobPart], { type: "application/octet-stream" });
        if (this.plyUrl) URL.revokeObjectURL(this.plyUrl);
        this.plyUrl = URL.createObjectURL(blob);
        const name = `${(this.name || "splats").replace(/[^\w-]+/g, "-")}-${this.state.iter}.ply`;
        this.state = {
          ...this.state,
          splats: splats.numSplats || this.state.splats,
          previews: this.state.previews + 1,
          asset: { kind: "splat", format: "ply", url: this.plyUrl, name, ...(this.flip ? { flip: true } : {}) },
          ply: { url: this.plyUrl, name, mime: "application/octet-stream" },
          bytes: blob.size,
        };
        this.publish(true);
      } finally {
        splats.free?.();
      }
    })().finally(() => { this.exporting = null; });
    return this.exporting;
  }

  setPaused(p: boolean): void {
    this.paused = p;
    if (this.state.status === "training" || this.state.status === "paused") {
      this.state = { ...this.state, status: p ? "paused" : "training" };
      this.publish(true);
    }
    if (!p && this.resume) { const r = this.resume; this.resume = null; r(); }
  }

  /** Arrête l'entraînement en cours (les derniers splats publiés restent). */
  stop(publish: boolean): void {
    const wasRunning = this.training !== null || this.state.status === "loading";
    this.run++;
    this.checks++;
    this.paused = false;
    if (this.resume) { const r = this.resume; this.resume = null; r(); }
    const t = this.training;
    this.training = null;
    // pendant un appel, la boucle le libère à son retour (un objet wasm ne se libère pas en plein travail)
    if (t && t !== this.pumping && !this.exporting) release(t);
    if (publish && wasRunning) {
      this.state = { ...this.state, status: "stopped", phase: null };
      this.publish(true);
    }
  }

  private fail(message: string): void {
    this.training = null;
    this.state = { ...this.state, status: "error", phase: null, error: message };
    this.publish(true);
  }

  private publish(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastPublish < PUBLISH_MS) return;
    this.lastPublish = now;
    set(this.out, { ...this.state });
  }
}

function release(t: TrainingLike): void {
  try { t.free?.(); } catch { /* déjà libéré */ }
}

function kindNames(mod: BrushModule): Record<number, string> {
  const out: Record<number, string> = {};
  for (const [k, v] of Object.entries(mod.BrushMessageKind)) if (typeof v === "number") out[v] = k;
  return out;
}
