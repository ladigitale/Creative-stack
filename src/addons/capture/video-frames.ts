import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { candidateTimes, pickKeyframes, shrinkGray, type Candidate } from "./keyframes";
import { laplacianVariance, toGray } from "./quality";
import { slug } from "./dataset";

export const DEFAULT_FRAME_COUNT = 120;
export const MAX_FRAME_COUNT = 300;
/** Candidats mesurés par image voulue (la meilleure de chaque tranche est gardée). */
export const DEFAULT_DENSITY = 3;
/** Plafond de candidats : chaque mesure coûte un déplacement dans la vidéo. */
export const MAX_CANDIDATES = 900;
const ANALYZE_WIDTH = 256;
const THUMB_WIDTH = 48;
const LOAD_TIMEOUT_MS = 20000;
const SEEK_TIMEOUT_MS = 8000;

type Canvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export type VideoFrame = { url: string; name: string; t: number; sharpness: number | null; width: number; height: number };

export type VideoFramesState = {
  status: "idle" | "loading" | "scanning" | "extracting" | "done" | "stopped" | "error";
  error: string | null;
  /** 0..1 sur l'ensemble (mesure puis extraction). */
  progress: number;
  video: { name: string; duration: number; width: number; height: number } | null;
  candidates: number;
  scanned: number;
  /** Images retenues (à extraire). */
  picked: number;
  /** Tranches sautées car floues. */
  blurry: number;
  /** Images écartées car la caméra n'avait pas bougé. */
  still: number;
  extracted: number;
  frames: VideoFrame[];
  last: VideoFrame | null;
  runs: number;
};

function makeCanvas(w: number, h: number): { canvas: OffscreenCanvas | HTMLCanvasElement; ctx: Canvas2D | null } {
  const canvas: OffscreenCanvas | HTMLCanvasElement = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = canvas.getContext("2d", { willReadFrequently: true }) as Canvas2D | null;
  return { canvas, ctx };
}

async function toJpeg(canvas: OffscreenCanvas | HTMLCanvasElement, quality: number): Promise<Blob | null> {
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/jpeg", quality });
  return new Promise((res) => (canvas as HTMLCanvasElement).toBlob((b) => res(b), "image/jpeg", quality));
}

function once(el: EventTarget, ok: string, ms: number, fail = "error"): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = (f: () => void) => { clearTimeout(timer); el.removeEventListener(ok, onOk); el.removeEventListener(fail, onFail); f(); };
    const onOk = () => done(resolve);
    const onFail = () => done(() => reject(new Error(fail)));
    const timer = setTimeout(() => done(() => reject(new Error("timeout"))), ms);
    el.addEventListener(ok, onOk);
    el.addEventListener(fail, onFail);
  });
}

/**
 * Images d'une vidéo pour la photogrammétrie : la vidéo (SonicMediaRef blob: d'un sonic-file-open ou d'un
 * take-provider d'un sonic-media-recorder) est parcourue, la plus nette des images de chaque tranche de temps est gardée,
 * les quasi-doublons (caméra immobile) sont écartés, puis chaque image retenue est extraite en JPEG et publiée
 * tour à tour dans `frame-provider` : à brancher sur `source` d'un sonic-capture-set (jeu ZIP pour
 * sonic-reconstruct, puis sonic-splat-train). Tout reste dans le navigateur.
 */
@customElement("sonic-video-frames")
export class SonicVideoFrames extends LitElement {
  @property({ type: String }) source = "";
  @property({ type: String }) control = "";
  @property({ type: Boolean }) auto = false;
  /** Images voulues (8 à 300, défaut 120). */
  @property({ type: Number }) count = DEFAULT_FRAME_COUNT;
  /** Candidats mesurés par image voulue (1 à 8, défaut 3). */
  @property({ type: Number }) density = DEFAULT_DENSITY;
  @property({ type: Number, attribute: "min-sharpness" }) minSharpness = 40;
  /** Écart moyen minimal (0..255, vignette 48 px) avec l'image précédente ; 0 : garde tout. */
  @property({ type: Number, attribute: "min-change" }) minChange = 3;
  /** Largeur maximale des images extraites (défaut 1600, celle du worker COLMAP). */
  @property({ type: Number, attribute: "max-width" }) maxWidth = 1600;
  @property({ type: Number }) quality = 0.92;
  /** Début et fin de la partie utile (s) ; vide : toute la vidéo. */
  @property({ type: Number }) start = 0;
  @property({ type: Number }) end = 0;
  @property({ type: String }) name = "";
  @property({ type: String, attribute: "frame-provider" }) frameProvider = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  private ref: { url: string; name: string } | null = null;
  private lastUrl = "";
  private state: VideoFramesState = SonicVideoFrames.empty();
  private urls: string[] = [];
  private run = 0;
  private unsubs: (() => void)[] = [];
  private triggers = { extract: new CounterTrigger(), stop: new CounterTrigger(), clear: new CounterTrigger() };

  static empty(): VideoFramesState {
    return { status: "idle", error: null, progress: 0, video: null, candidates: 0, scanned: 0, picked: 0, blurry: 0, still: 0, extracted: 0, frames: [], last: null, runs: 0 };
  }

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    this.listen();
    this.publish();
  }

  disconnectedCallback(): void {
    this.run++;
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.revoke();
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (["source", "control"].some((k) => c.has(k) && c.get(k) !== undefined)) this.listen();
  }

  private stateKey(): string {
    return this.outDataProvider || `${this.id || "videoFrames"}State`;
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    if (this.source) this.unsubs.push(listenDp(this.source, (v) => this.onSource(v)));
    if (this.control) this.unsubs.push(listenDp(this.control, (v) => this.onControl(v)));
  }

  private onSource(v: unknown): void {
    const o = (v && typeof v === "object" ? v : typeof v === "string" ? { url: v } : null) as { url?: unknown; name?: unknown } | null;
    const url = o && typeof o.url === "string" ? o.url : "";
    if (!url || url === this.lastUrl) return;
    this.lastUrl = url;
    if (!/^(blob:|data:video\/)/.test(url)) { this.fail("source : seules les vidéos ouvertes ou filmées dans la page (blob:) sont acceptées"); return; }
    this.ref = { url, name: typeof o?.name === "string" ? o.name : "" };
    this.state = { ...SonicVideoFrames.empty(), runs: this.state.runs, frames: this.state.frames, last: this.state.last, extracted: this.state.extracted };
    this.publish();
    if (this.auto) void this.extract();
  }

  private onControl(v: unknown): void {
    const c = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    if (this.triggers.stop.feed(c.stop)) this.stop();
    if (this.triggers.clear.feed(c.clear)) this.clear();
    if (this.triggers.extract.feed(c.extract)) void this.extract();
  }

  /** Interrompt l'analyse en cours ; les images déjà publiées restent. */
  stop(): void {
    if (!["loading", "scanning", "extracting"].includes(this.state.status)) return;
    this.run++;
    this.state = { ...this.state, status: "stopped" };
    this.publish();
  }

  /** Oublie les images extraites (et libère leurs adresses blob:). */
  clear(): void {
    this.run++;
    this.revoke();
    this.state = { ...SonicVideoFrames.empty(), runs: this.state.runs, video: this.state.video };
    this.publish();
  }

  private revoke(): void {
    for (const u of this.urls) URL.revokeObjectURL(u);
    this.urls = [];
  }

  private opts() {
    const n = (v: unknown, d: number, lo: number, hi: number) => { const x = Number(v); return Math.min(hi, Math.max(lo, Number.isFinite(x) && x !== 0 ? x : d)); };
    return {
      count: Math.round(n(this.count, DEFAULT_FRAME_COUNT, 8, MAX_FRAME_COUNT)),
      density: Math.round(n(this.density, DEFAULT_DENSITY, 1, 8)),
      minSharpness: Math.max(0, Number(this.minSharpness) || 0),
      minChange: Math.max(0, Math.min(255, Number(this.minChange) || 0)),
      maxWidth: Math.round(n(this.maxWidth, 1600, 160, 3840)),
      quality: n(this.quality, 0.92, 0.5, 1),
    };
  }

  /** Parcourt la vidéo courante et publie les images retenues. */
  async extract(): Promise<void> {
    const ref = this.ref;
    if (!ref) { this.fail("aucune vidéo : ouvrez ou filmez une vidéo d'abord"); return; }
    if (typeof document === "undefined") { this.fail("vidéo illisible ici"); return; }
    const run = ++this.run;
    const alive = () => run === this.run && this.isConnected;
    const o = this.opts();
    this.revoke();
    this.state = { ...SonicVideoFrames.empty(), status: "loading", runs: this.state.runs + 1 };
    this.publish();
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    try {
      const loaded = once(video, "loadeddata", LOAD_TIMEOUT_MS);
      video.src = ref.url;
      try { await loaded; } catch { throw new Error("vidéo illisible dans ce navigateur (essayez MP4 H.264 ou WebM)"); }
      if (!alive()) return;
      const duration = await this.duration(video);
      if (!alive()) return;
      const vw = video.videoWidth, vh = video.videoHeight;
      if (!duration || !vw || !vh) throw new Error("vidéo vide ou sans image");
      const t0 = Math.max(0, Math.min(duration, Number(this.start) || 0));
      const t1 = Number(this.end) > t0 ? Math.min(duration, Number(this.end)) : duration;
      const span = t1 - t0;
      if (span <= 0.2) throw new Error("partie utile trop courte");
      const times = candidateTimes(span, Math.min(MAX_CANDIDATES, o.count * o.density)).map((t) => t0 + t);
      this.state = { ...this.state, status: "scanning", video: { name: ref.name, duration, width: vw, height: vh }, candidates: times.length };
      this.publish();

      // 1. Mesure des candidats (netteté et vignette) sur une image réduite
      const aw = Math.min(ANALYZE_WIDTH, vw), ah = Math.max(3, Math.round((vh * aw) / vw));
      const small = makeCanvas(aw, ah);
      if (!small.ctx) throw new Error("canvas indisponible");
      const cands: Candidate[] = [];
      for (let i = 0; i < times.length; i++) {
        await this.seek(video, times[i]);
        if (!alive()) return;
        small.ctx.drawImage(video, 0, 0, aw, ah);
        let sharpness: number | null = null, thumb: Uint8Array | null = null;
        try {
          const gray = toGray(small.ctx.getImageData(0, 0, aw, ah).data, aw, ah);
          sharpness = laplacianVariance(gray, aw, ah);
          thumb = shrinkGray(gray, aw, ah, THUMB_WIDTH).data;
        } catch { /* image illisible (canvas protégé) : candidat sans mesure */ }
        cands.push({ t: times[i], sharpness, thumb });
        if (i % 4 === 3 || i === times.length - 1) {
          this.state = { ...this.state, scanned: i + 1, progress: ((i + 1) / times.length) * 0.6 };
          this.publish();
        }
      }

      // 2. Choix : la plus nette de chaque tranche, sans quasi-doublons
      const choice = pickKeyframes(cands, { count: o.count, minSharpness: o.minSharpness, minChange: o.minChange });
      if (!choice.picked.length) throw new Error("aucune image assez nette : filmez plus lentement, avec plus de lumière");
      this.state = { ...this.state, status: "extracting", picked: choice.picked.length, blurry: choice.blurry, still: choice.still };
      this.publish();

      // 3. Extraction en pleine taille (plafonnée) et publication une à une
      const ow = Math.min(o.maxWidth, vw), oh = Math.round((vh * ow) / vw);
      const big = makeCanvas(ow, oh);
      if (!big.ctx) throw new Error("canvas indisponible");
      const base = slug(this.name || ref.name.replace(/\.[a-z0-9]+$/i, "") || "video");
      const frames: VideoFrame[] = [];
      for (let k = 0; k < choice.picked.length; k++) {
        const c = cands[choice.picked[k]];
        await this.seek(video, c.t);
        if (!alive()) return;
        big.ctx.drawImage(video, 0, 0, ow, oh);
        const blob = await toJpeg(big.canvas, o.quality);
        if (!alive()) return;
        if (!blob) throw new Error("encodage JPEG impossible");
        const url = URL.createObjectURL(blob);
        this.urls.push(url);
        const frame: VideoFrame = { url, name: `${base}-${String(k + 1).padStart(4, "0")}.jpg`, t: Math.round(c.t * 1000) / 1000, sharpness: c.sharpness == null ? null : Math.round(c.sharpness), width: ow, height: oh };
        frames.push(frame);
        if (this.frameProvider) set(this.frameProvider, { url, name: frame.name, mime: "image/jpeg", width: ow, height: oh, t: frame.t });
        this.state = { ...this.state, extracted: frames.length, frames: frames.slice(), last: frame, progress: 0.6 + ((k + 1) / choice.picked.length) * 0.4 };
        this.publish();
      }
      this.state = { ...this.state, status: "done", progress: 1, error: null };
      this.publish();
    } catch (e) {
      if (alive()) this.fail(e instanceof Error ? e.message : "extraction impossible");
    } finally {
      video.removeAttribute("src");
      video.load();
    }
  }

  /** Durée ; les WebM de MediaRecorder annoncent Infinity tant qu'on n'a pas cherché la fin. */
  private async duration(video: HTMLVideoElement): Promise<number> {
    if (Number.isFinite(video.duration) && video.duration > 0) return video.duration;
    const changed = once(video, "durationchange", SEEK_TIMEOUT_MS).catch(() => undefined);
    video.currentTime = 1e7;
    await changed;
    await this.seek(video, 0);
    return Number.isFinite(video.duration) ? video.duration : 0;
  }

  private async seek(video: HTMLVideoElement, t: number): Promise<void> {
    if (Math.abs(video.currentTime - t) < 1e-4 && video.readyState >= 2) return;
    const done = once(video, "seeked", SEEK_TIMEOUT_MS);
    video.currentTime = t;
    try { await done; } catch { throw new Error("la vidéo ne se laisse pas parcourir (format non indexé ?)"); }
  }

  private fail(msg: string): void {
    this.state = { ...this.state, status: "error", error: msg };
    this.publish();
  }

  getState(): VideoFramesState {
    return { ...this.state, frames: this.state.frames.slice() };
  }

  private publish(): void {
    const s = this.getState();
    set(this.stateKey(), s);
    this.dispatchEvent(new CustomEvent("video-frames-state", { detail: s, bubbles: true, composed: true }));
  }
}
