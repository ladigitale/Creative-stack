import { LitElement, css, html } from "lit";
import { PREPARE_FILTERS, type PrepareFilter } from "./prefilter";
import { customElement, property } from "lit/decorators.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { isFrameSource } from "../../shared/mediaRef";
import { STROKES_DEFAULT } from "./illustrate";
import type { PainterlyOptions } from "./painterly";
import { CancelledError, PainterlyRunner } from "./painterly-worker";
import { BACKGROUND_MODES, type BackgroundMode, type MaskSource } from "./subject";

export type PainterlyState = {
  /**
   * `idle` : rien à peindre ; `loading` : image en cours de chargement ; `working` : calcul ; `ready` ; `error` ;
   * `cancelled` : calcul arrêté (`control.cancel`).
   */
  status: "idle" | "loading" | "working" | "ready" | "error" | "cancelled";
  error: string | null;
  /** Étape en cours : `chargement` (image), `calcul` (gestes), `""` sinon. */
  phase: "" | "chargement" | "calcul";
  /** Avancement du calcul (0..1), publié au plus toutes les ~120 ms ; 1 quand le jeu est prêt. */
  progress: number;
  /** Où le dernier calcul a tourné : `worker` (page fluide) ou `main` (repli, page figée le temps du calcul). */
  engine: "worker" | "main" | null;
  /** Jeu de gestes (JSON) en URL `blob:` : à brancher sur `sonic-sketch gestures-from="<dp>.url"` ou `gestures-from="<dp>"`. */
  url: string | null;
  width: number;
  height: number;
  /** Nombre de traits, couches (rayon en unités du cadre, traits), écart moyen restant (0..1), durée. */
  strokes: number;
  layers: { radius: number; strokes: number }[];
  residual: number;
  ms: number;
  runs: number;
  /** Part de l'image couverte par le sujet (masque) au dernier calcul ; 0 : peint sans sujet. */
  subject: number;
};

const IDLE: PainterlyState = { status: "idle", error: null, phase: "", progress: 0, engine: null, url: null, width: 0, height: 0, strokes: 0, layers: [], residual: 0, ms: 0, runs: 0, subject: 0 };
const OPTION_KEYS = ["maxSide", "detail", "layers", "threshold", "maxLength", "curvature", "opacity", "jitter", "maxStrokes", "frame", "seed", "background", "style", "focus", "optimizeMs", "prepare", "prepareForce", "contrast", "dither", "backgroundMode", "feather", "ink", "hatchFollow", "hatchAngle"] as const;

/** URL d'image acceptée (`https:`, `blob:`, `data:image/…` ; `http:` pour localhost), ou null. */
export function imageUrlOf(v: unknown): string | null {
  const u = typeof v === "string" ? v : v && typeof v === "object" && typeof (v as { url?: unknown }).url === "string" ? (v as { url: string }).url : null;
  if (!u) return null;
  const t = u.trim();
  return /^(https:|blob:)/i.test(t) || /^data:image\/(png|jpeg|webp|gif|avif)[;,]/i.test(t) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(t) ? t : null;
}

/** Réglages (attributs puis DP `params`) bornés pour `paintImage`. */
export function readPainterlyOptions(v: unknown): PainterlyOptions {
  const o = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, unknown>;
  const out: PainterlyOptions = {};
  for (const k of OPTION_KEYS) {
    const x = o[k];
    if (k === "style") { if (x === "realiste" || x === "illustration" || x === "huile" || x === "hachures" || x === "aquarelle") out.style = x; continue; }
    if (k === "ink") { if (typeof x === "string" && (x === "image" || /^#[0-9a-f]{6}$/i.test(x))) out.ink = x; continue; }
    if (k === "backgroundMode") { if (BACKGROUND_MODES.includes(x as BackgroundMode)) out.backgroundMode = x as BackgroundMode; continue; }
    if (k === "focus") {
      const f = x as Record<string, unknown> | null;
      const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : undefined);
      if (f && typeof f === "object" && num(f.x) !== undefined && num(f.y) !== undefined) out.focus = { x: num(f.x)!, y: num(f.y)!, ...(num(f.r) !== undefined ? { r: num(f.r)! } : {}) };
      continue;
    }
    if (k === "prepare") { if (typeof x === "string" && PREPARE_FILTERS.includes(x as PrepareFilter)) out.prepare = x as PrepareFilter; continue; }
    if (k === "contrast" || k === "dither" || k === "hatchFollow") { if (typeof x === "boolean") out[k] = x; else if (x === "oui" || x === "non") out[k] = x === "oui"; continue; }
    if (k === "background") { if (typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x)) out.background = x; continue; }
    const n = typeof x === "number" ? x : typeof x === "string" && x.trim() !== "" ? Number(x) : NaN;
    if (Number.isFinite(n)) (out as Record<string, number>)[k] = n;
  }
  return out;
}

/** Masque du sujet désigné : source d'images de la page (`#id`) ou URL d'image (chaîne ou `{url}`), ou null. */
export function maskRefOf(v: unknown): { id: string } | { url: string } | null {
  if (typeof v === "string" && /^#[A-Za-z][\w-]*$/.test(v.trim())) return { id: v.trim().slice(1) };
  const url = imageUrlOf(v);
  return url ? { url } : null;
}

/**
 * Peintre : peint une image en gestes de pinceau (`painterly.ts`, du gros au fin, là où il manque encore du
 * détail), rejoués ensuite par `sonic-sketch` avec ses vrais pinceaux. N'importe quelle image : une source
 * d'images de la page (`source="#id"`, ex. `sonic-still`, `sonic-camera`) ou une URL d'image (`src-from`, DP d'une
 * chaîne ou de `{url}` : asset d'artefact, fichier ouvert). Réglages `max-side`, `detail`, `max-strokes` ou DP
 * `params` ; peint à chaque nouvelle image avec `auto`, ou sur demande (`control`, compteur `paint`) ; le compteur
 * `cancel` du même `control` arrête le calcul en cours (état `cancelled`).
 * Le calcul tourne dans un Web Worker (repli sur le fil principal sans Worker) : la page reste fluide, l'avancement
 * est publié (`phase: "calcul"`, `progress` 0..1) au plus toutes les ~120 ms. Même image, réglages et graine :
 * même jeu de gestes, worker ou non.
 * Le jeu de gestes est publié en URL `blob:` (pas de gros volume dans les DataProviders) dans `out-data-provider`.
 * Sujet (facultatif) : un masque (`mask="#id"`, source d'images comme `sonic-segment-anything` ou
 * `sonic-click-segmenter`, en mode alpha ou gray ; `mask-from`, DP d'une URL d'image ; ou `mask` dans `params`) dit
 * où est le sujet ; `background-mode` (`garder`, `simplifier`, `retirer`) ce que devient le fond (`subject.ts`).
 * Masque absent, pas encore prêt ou vide : peinture sans sujet, comme avant.
 */
@customElement("sonic-painterly")
export class SonicPainterly extends LitElement {
  static styles = css`:host { display: none; }`;

  @property({ type: String }) source = "";
  @property({ type: String, attribute: "src-from" }) srcFrom = "";
  @property({ type: String }) params = "";
  @property({ type: String }) control = "";
  @property({ type: Boolean }) auto = false;
  @property({ type: Number, attribute: "max-side" }) maxSide = 360;
  @property({ type: Number }) detail = 0.6;
  /** Plafond de traits ; 0 (défaut) : celui de la manière (réaliste 5000, illustration 3000, huile 12000, hachures 6000, aquarelle 4000). */
  @property({ type: Number, attribute: "max-strokes" }) maxStrokes = 0;
  /**
   * `realiste` (défaut : touches fondues, proche de l'image), `illustration` (passes visibles), `huile` (touches opaques)
   * `hachures` (traits droits parallèles et croisés, encre sur papier : gravure, dessin à la plume) ou `aquarelle`
   * (lavis transparents superposés du clair au foncé, bords de flaque, papier en réserve).
   */
  @property({ type: String, attribute: "paint-style" }) paintStyle: "realiste" | "illustration" | "huile" | "hachures" | "aquarelle" = "realiste";
  /** Préparation de l'image (`prefilter.ts`) : `auto` (selon le style), `aucun`, `median`, `bilateral`, `kuwahara`, `kuwahara-aniso`, `trame-aniso`, `aplats`. */
  @property({ type: String, attribute: "paint-prepare" }) paintPrepare: PrepareFilter = "auto";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  /** Masque du sujet : source d'images de la page (`#id`) ou URL d'image. `params.mask` le remplace. */
  @property({ type: String }) mask = "";
  /** DP d'une URL d'image de masque (chaîne ou `{url}`), lue au moment de peindre. */
  @property({ type: String, attribute: "mask-from" }) maskFrom = "";
  /** Fond, avec un sujet : `garder` (défaut : budget et détail au sujet), `simplifier` (fond large et flou), `retirer` (sujet seul, sans fond). */
  @property({ type: String, attribute: "background-mode" }) backgroundMode: BackgroundMode = "garder";
  /** Fondu du bord du masque, en px d'analyse (défaut 1.5). */
  @property({ type: Number }) feather = 1.5;

  private state: PainterlyState = { ...IDLE };
  private unsubs: (() => void)[] = [];
  private trigger = new CounterTrigger();
  private cancelTrigger = new CounterTrigger();
  private runner = new PainterlyRunner();
  private live: PainterlyOptions = {};
  /** `mask` du DP `params` (désignation brute). */
  private liveMask: unknown = undefined;
  private srcUrl: string | null = null;
  private job = 0;
  private blobUrl: string | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private lastSeq = -1;

  getState(): PainterlyState { return this.state; }

  connectedCallback(): void {
    super.connectedCallback();
    this.listen();
    this.publish({ ...IDLE });
  }

  disconnectedCallback(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.job++;
    this.runner.dispose();
    if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
    this.blobUrl = null;
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if ((c.has("srcFrom") || c.has("params") || c.has("control") || c.has("auto") || c.has("source")) && this.isConnected && c.get("srcFrom") !== undefined) this.listen();
  }

  private listen(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.trigger.reset();
    this.cancelTrigger.reset();
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.params) this.unsubs.push(listenDp(this.params, (v) => {
      this.live = readPainterlyOptions(v);
      this.liveMask = v && typeof v === "object" ? (v as Record<string, unknown>).mask : undefined;
    }));
    if (this.control) this.unsubs.push(listenDp(this.control, (v) => {
      const c = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
      if (this.cancelTrigger.feed(c.cancel)) this.cancel();
      if (this.trigger.feed(c.paint)) void this.paint();
    }));
    if (this.srcFrom) {
      // Une image déjà là au branchement n'est peinte que sur demande ; chaque nouvelle l'est avec `auto`.
      this.srcUrl = imageUrlOf(plain(get(this.srcFrom)));
      this.unsubs.push(listenDp(this.srcFrom, (v) => {
        const u = imageUrlOf(v);
        if (u === this.srcUrl) return;
        this.srcUrl = u;
        if (u && this.auto) void this.paint();
      }));
    }
    if (this.source && this.auto) {
      this.timer = setInterval(() => {
        const el = this.resolve();
        if (!el || !isFrameSource(el) || el.frameSeq === this.lastSeq || this.state.status === "working") return;
        this.lastSeq = el.frameSeq;
        void this.paint();
      }, 250);
    }
  }

  private resolve(): Element | null {
    if (!this.source.startsWith("#")) return null;
    const id = this.source.slice(1);
    const root = this.getRootNode() as ParentNode;
    return (root as unknown as Document).getElementById?.(id) ?? document.getElementById(id);
  }

  /** Réglages effectifs : attributs, puis `params`. */
  options(): PainterlyOptions {
    const o: PainterlyOptions = {
      maxSide: this.maxSide, detail: this.detail, style: this.paintStyle === "huile" || this.paintStyle === "illustration" || this.paintStyle === "hachures" || this.paintStyle === "aquarelle" ? this.paintStyle : "realiste",
      prepare: PREPARE_FILTERS.includes(this.paintPrepare) ? this.paintPrepare : "auto",
      backgroundMode: BACKGROUND_MODES.includes(this.backgroundMode) ? this.backgroundMode : "garder", feather: Number.isFinite(this.feather) ? this.feather : 1.5,
      ...this.live,
    };
    if (this.maxStrokes > 0 && this.live.maxStrokes === undefined) o.maxStrokes = this.maxStrokes;
    if (!o.maxStrokes) o.maxStrokes = STROKES_DEFAULT[o.style ?? "realiste"];
    return o;
  }

  /** Masque désigné : `params.mask`, puis `mask-from`, puis `mask`. */
  private maskRef(): { id: string } | { url: string } | null {
    if (this.liveMask !== undefined && this.liveMask !== null && this.liveMask !== "") return maskRefOf(this.liveMask);
    if (this.maskFrom) { const r = maskRefOf(plain(get(this.maskFrom))); if (r) return r; }
    return this.mask ? maskRefOf(this.mask) : null;
  }

  /** Pixels du masque à la taille `w` × `h` (même cadre que l'image), ou null (pas de masque, pas prêt, illisible). */
  private async readMask(w: number, h: number): Promise<ImageData | null> {
    const ref = this.maskRef();
    if (!ref) return null;
    let src: CanvasImageSource | null = null;
    if ("url" in ref) {
      try { src = await loadImage(ref.url); } catch { return null; }
    } else {
      const root = this.getRootNode() as ParentNode;
      const el = (root as unknown as Document).getElementById?.(ref.id) ?? document.getElementById(ref.id);
      if (el && isFrameSource(el)) src = el.getFrameCanvas();
      else if (el instanceof HTMLCanvasElement) src = el;
      else if (el instanceof HTMLImageElement && el.complete && el.naturalWidth) src = el;
    }
    if (!src || (src instanceof HTMLCanvasElement && !src.width)) return null;
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(src, 0, 0, w, h);
    return ctx.getImageData(0, 0, w, h);
  }

  /** Charge l'image (URL ou source de la page) et la peint. Retourne le nombre de traits (0 si arrêté ou en erreur). */
  async paint(): Promise<number> {
    const job = ++this.job;
    this.runner.cancel();
    const t0 = performance.now();
    let pixels: ImageData | null = null;
    let mask: ImageData | null = null;
    try {
      const maxSide = Math.max(32, Math.min(1200, Number(this.options().maxSide) || 360));
      let src: CanvasImageSource | null = null, sw = 0, sh = 0;
      if (this.srcUrl) {
        this.publish({ ...this.state, status: "loading", phase: "chargement", progress: 0, error: null });
        const img = await loadImage(this.srcUrl);
        src = img; sw = img.naturalWidth; sh = img.naturalHeight;
      } else {
        const el = this.resolve();
        if (!el || !isFrameSource(el)) throw new Error("ni image (src-from) ni source (source=\"#id\")");
        const c = el.getFrameCanvas();
        if (!c || !c.width || !c.height) throw new Error("image pas encore prête");
        src = c; sw = c.width; sh = c.height;
      }
      if (job !== this.job) return 0;
      // Lecture des pixels à une taille modeste (l'analyse réduit encore).
      const k = Math.min(1, (maxSide * 2) / Math.max(sw, sh));
      const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
      const cv = document.createElement("canvas");
      cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      if (!ctx) throw new Error("canvas 2D indisponible");
      ctx.drawImage(src, 0, 0, w, h);
      pixels = ctx.getImageData(0, 0, w, h);
      // Masque du sujet, au même cadre que l'image.
      mask = await this.readMask(w, h);
      if (job !== this.job) return 0;
    } catch (e) {
      if (job === this.job) this.publish({ ...this.state, status: "error", phase: "", error: e instanceof Error ? e.message : "image illisible" });
      return 0;
    }
    return this.compute(job, pixels, t0, mask);
  }

  /** Peint des pixels déjà lus (RGBA), sans chargement : même calcul que `paint()` ; `mask` : masque du sujet (RGBA, même cadre). */
  paintPixels(pixels: { width: number; height: number; data: Uint8ClampedArray }, mask?: MaskSource & { data: Uint8ClampedArray }): Promise<number> {
    const job = ++this.job;
    this.runner.cancel();
    return this.compute(job, pixels, performance.now(), mask ?? null);
  }

  /** Arrête le chargement ou le calcul en cours (état `cancelled`). Vrai s'il y avait quelque chose à arrêter. */
  cancel(): boolean {
    const busy = this.state.status === "loading" || this.state.status === "working";
    this.job++;
    this.runner.cancel();
    if (busy) this.publish({ ...this.state, status: "cancelled", phase: "", error: null });
    return busy;
  }

  /** Calcule le jeu de gestes de ces pixels (worker si possible) et le publie. */
  private async compute(job: number, pixels: { width: number; height: number; data: Uint8ClampedArray }, t0: number, mask: (MaskSource & { data: Uint8ClampedArray }) | null): Promise<number> {
    this.publish({ ...this.state, status: "working", phase: "calcul", progress: 0, error: null });
    // Laisse l'état s'afficher avant le calcul (utile au repli sur le fil principal, qui fige la page).
    await new Promise((r) => setTimeout(r, 0));
    if (job !== this.job) return 0;
    let shown = 0;
    const onProgress = (p: number) => {
      const now = performance.now();
      if (job !== this.job || now - shown < 120) return;
      shown = now;
      this.publish({ ...this.state, progress: Math.round(p * 1000) / 1000 });
    };
    try {
      const res = await this.runner.run(pixels, mask ? { ...this.options(), mask } : this.options(), onProgress);
      if (job !== this.job) return 0;
      if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = URL.createObjectURL(new Blob([res.doc], { type: "application/json" }));
      this.publish({
        status: "ready", error: null, phase: "", progress: 1, engine: this.runner.engine, url: this.blobUrl, width: res.width, height: res.height, strokes: res.strokes,
        layers: res.layers, residual: Math.round(res.error * 1e4) / 1e4, ms: Math.round(performance.now() - t0), runs: this.state.runs + 1,
        subject: Math.round((res.subject ?? 0) * 1000) / 1000,
      });
      return res.strokes;
    } catch (e) {
      if (e instanceof CancelledError || job !== this.job) return 0;
      this.publish({ ...this.state, status: "error", phase: "", error: e instanceof Error ? e.message : "peinture impossible" });
      return 0;
    }
  }

  private publish(s: PainterlyState): void {
    this.state = s;
    if (this.outDataProvider) set(this.outDataProvider, s);
    this.dispatchEvent(new CustomEvent("painterly-state", { detail: s, bubbles: true, composed: true }));
  }

  render() {
    return html``;
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, ko) => {
    const img = new Image();
    if (!/^(blob:|data:)/i.test(url)) img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = () => ko(new Error("image introuvable ou refusée"));
    img.src = url;
  });
}
