import { customElement, property } from "lit/decorators.js";
import { DeviceElement, type CommandMap, type DeviceBaseState } from "../../shared/device/base";
import { get } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { perfAcquire, perfDrain, type PerfStat } from "../../shared/perf";

const tagName = "sonic-perf";

/** Un échantillon : champs plats, pour une collection (`intake`, 16 champs, 200 caractères par texte). */
export type PerfSample = {
  /** Identifiant de la session de mesure (le même pour tous ses échantillons). */
  run: string;
  /** Secondes depuis l'ouverture de la page. */
  up: number;
  /** Part du temps où la page était visible (0…1). */
  vis: number;
  /** Images par seconde affichées. */
  fps: number;
  /** Durée d'image au 95e centile et maximale (ms). */
  p95: number;
  fmax: number;
  /** Images de plus de 50 ms (saccades visibles). */
  jank: number;
  /** Tâches longues (> 50 ms) : durée totale (ms) ; -1 si le navigateur ne les signale pas. */
  long: number;
  /** Plus longue réponse à une interaction (ms) ; -1 si le navigateur ne la signale pas. */
  inp: number;
  /** Mémoire JS (Mo) ; -1 si inconnue. */
  heap: number;
  /** Relevés des composants, du plus coûteux au moins coûteux : `nom:total/nombre/max` (ms), séparés par des espaces. */
  marks: string;
  /** Appareil : GPU|dpr|écran|cœurs|mémoire|navigateur. */
  dev: string;
  /** Contexte au moment de l'échantillon : valeurs simples du DP `context`, `clé=valeur` séparées par des virgules. */
  ctx: string;
};

export type PerfState = DeviceBaseState & {
  /** Dernier échantillon. */
  sample: PerfSample | null;
  /** File d'envoi `[{id, data}]` des derniers échantillons, pour `data.sinks`. */
  outbox: { id: string; data: PerfSample }[];
};

const MAX_TEXT = 200;

/** Durées d'image → fps, 95e centile, max, saccades. */
export function frameStats(intervals: number[], windowMs: number): Pick<PerfSample, "fps" | "p95" | "fmax" | "jank"> {
  if (!intervals.length || windowMs <= 0) return { fps: 0, p95: 0, fmax: 0, jank: 0 };
  const sorted = [...intervals].sort((a, b) => a - b);
  const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
  return {
    fps: Math.round((intervals.length * 10000) / windowMs) / 10,
    p95: Math.round(p95),
    fmax: Math.round(sorted[sorted.length - 1]),
    jank: intervals.filter((d) => d > 50).length,
  };
}

/** Valeurs simples (texte, nombre, booléen) d'un objet → `clé=valeur,…`, tronqué à `max` caractères. */
export function formatContext(value: unknown, max = MAX_TEXT): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const parts: string[] = [];
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (typeof v !== "string" && typeof v !== "number" && typeof v !== "boolean") continue;
    parts.push(`${k}=${String(v).replace(/[,\s]+/g, "_")}`);
  }
  return parts.join(",").slice(0, max);
}

/** Relevés → `nom:total/nombre/max`, du plus coûteux au moins coûteux, tronqué à `max` caractères. */
export function formatMarks(stats: Map<string, PerfStat>, max = MAX_TEXT): string {
  const parts: string[] = [];
  let len = 0;
  for (const [name, s] of [...stats].sort((a, b) => b[1].sum - a[1].sum)) {
    const part = `${name}:${Math.round(s.sum)}/${s.n}/${Math.round(s.max * 10) / 10}`;
    if (len + part.length + (parts.length ? 1 : 0) > max) break;
    parts.push(part);
    len += part.length + (parts.length > 1 ? 1 : 0);
  }
  return parts.join(" ");
}

function gpuName(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
    if (!gl) return "nogl";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return name.slice(0, 60);
  } catch {
    return "?";
  }
}

function deviceLine(): string {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const parts = [
    gpuName(),
    `dpr${Math.round((window.devicePixelRatio || 1) * 100) / 100}`,
    `${screen.width}x${screen.height}`,
    `c${nav.hardwareConcurrency ?? "?"}`,
    `m${nav.deviceMemory ?? "?"}`,
    nav.userAgent.replace(/Mozilla\/5\.0 /, ""),
  ];
  return parts.join("|").slice(0, MAX_TEXT);
}

/**
 * Enregistreur de performances : toutes les `interval` secondes, un échantillon (fps, durées d'image,
 * saccades, tâches longues, réactivité, mémoire, appareil) et les temps relevés par les composants
 * (`store:<id>` réducteurs, `jx<longueur>` expressions JSONata, `gl:<nom>:cpu` et `gl:<nom>:<passe>` GPU
 * des shaders quand le navigateur sait chronométrer le GPU).
 *
 * L'état `<id>State` porte `sample` et `outbox` (`[{id, data}]`, les `keep` derniers) : brancher
 * `data.sinks` sur `<id>State.outbox` pour envoyer chaque échantillon une fois dans une collection.
 * Rien n'est mesuré quand la page est cachée. Aucune permission.
 */
@customElement(tagName)
export class SonicPerf extends DeviceElement<PerfState> {
  protected feature = null;
  protected state: PerfState = {
    status: "ready", error: null, supported: true, allowed: true, active: true, sample: null, outbox: [],
  };

  /** Secondes entre deux échantillons (2…300, défaut 10). */
  @property({ type: Number }) interval = 10;
  /** Échantillons gardés dans `outbox` (1…100, défaut 20). */
  @property({ type: Number }) keep = 20;
  /** Chemin d'un DP (`hud.etat`) dont les valeurs simples sont notées dans `ctx` à chaque échantillon. */
  @property({ type: String }) context = "";

  private release: (() => void) | null = null;
  private raf = 0;
  private timer: ReturnType<typeof setInterval> | null = null;
  private observers: PerformanceObserver[] = [];
  private frames: number[] = [];
  private lastFrame = 0;
  private windowStart = 0;
  private visibleMs = 0;
  private visibleSince = 0;
  private longMs: number | null = null;
  private inpMs: number | null = null;
  private seq = 0;
  private runId = Math.random().toString(36).slice(2, 8);
  private dev = "";

  protected commands(): CommandMap {
    return {};
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.release = perfAcquire();
    this.dev = deviceLine();
    this.observe("longtask", (e) => (this.longMs = (this.longMs ?? 0) + e.duration));
    this.observe("event", (e) => (this.inpMs = Math.max(this.inpMs ?? 0, e.duration)), { durationThreshold: 16 });
    document.addEventListener("visibilitychange", this.onVisibility);
    this.startWindow();
    this.raf = requestAnimationFrame(this.onFrame);
    this.timer = setInterval(() => this.sampleNow(), Math.min(300, Math.max(2, this.interval || 10)) * 1000);
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.raf);
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const o of this.observers) o.disconnect();
    this.observers = [];
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.release?.();
    this.release = null;
    super.disconnectedCallback();
  }

  private observe(type: string, onEntry: (e: PerformanceEntry) => void, extra: Record<string, unknown> = {}): void {
    if (typeof PerformanceObserver === "undefined" || !PerformanceObserver.supportedEntryTypes?.includes(type)) return;
    try {
      const o = new PerformanceObserver((list) => list.getEntries().forEach(onEntry));
      o.observe({ type, buffered: false, ...extra } as PerformanceObserverInit);
      this.observers.push(o);
      if (type === "longtask") this.longMs = 0;
      if (type === "event") this.inpMs = 0;
    } catch {
      /* type non pris en charge : relevé à -1 */
    }
  }

  private startWindow(): void {
    const now = performance.now();
    this.frames = [];
    this.lastFrame = 0;
    this.windowStart = now;
    this.visibleMs = 0;
    this.visibleSince = document.visibilityState === "hidden" ? 0 : now;
    if (this.longMs !== null) this.longMs = 0;
    if (this.inpMs !== null) this.inpMs = 0;
    perfDrain();
  }

  private onVisibility = (): void => {
    const now = performance.now();
    if (document.visibilityState === "hidden") {
      if (this.visibleSince) this.visibleMs += now - this.visibleSince;
      this.visibleSince = 0;
    } else {
      this.visibleSince = now;
      this.lastFrame = 0; // pas de « saccade » pour le temps passé en arrière-plan
    }
  };

  private onFrame = (now: number): void => {
    if (this.lastFrame) this.frames.push(now - this.lastFrame);
    this.lastFrame = now;
    this.raf = requestAnimationFrame(this.onFrame);
  };

  /** Clôt la fenêtre en cours et publie un échantillon (public pour les tests). */
  sampleNow(): PerfSample | null {
    const now = performance.now();
    const visibleMs = this.visibleMs + (this.visibleSince ? now - this.visibleSince : 0);
    const windowMs = now - this.windowStart;
    const marks = perfDrain();
    const frames = this.frames;
    const long = this.longMs;
    const inp = this.inpMs;
    this.startWindow();
    if (visibleMs < 1000) return null; // page cachée : rien de représentatif
    const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
    const sample: PerfSample = {
      run: this.runId,
      up: Math.round(now / 1000),
      vis: Math.round((visibleMs / windowMs) * 100) / 100,
      ...frameStats(frames, visibleMs),
      long: long === null ? -1 : Math.round(long),
      inp: inp === null ? -1 : Math.round(inp),
      heap: mem ? Math.round(mem.usedJSHeapSize / 1048576) : -1,
      marks: formatMarks(marks),
      dev: this.dev,
      ctx: this.context.trim() ? formatContext(get(this.context.trim())) : "",
    };
    const keep = Math.min(100, Math.max(1, this.keep || 20));
    this.patch({ sample, outbox: [...this.state.outbox, { id: `${this.runId}-${++this.seq}`, data: sample }].slice(-keep) });
    return sample;
  }
}

export default SonicPerf;
