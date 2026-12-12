import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { coverage, headingDelta, normHeading, ringOf, RINGS, sectorOf, type Coverage } from "./coverage";
import { cleanMeta, datasetEntries, slug, type FrameInfo, type MetaValue } from "./dataset";
import { laplacianVariance, meanLevel, toGray } from "./quality";
import { zipStore } from "./zip";

export const DEFAULT_MAX_FRAMES = 300;
export const HARD_MAX_FRAMES = 2000;
export const DEFAULT_MAX_BYTES = 400 * 1024 * 1024;
export const HARD_MAX_BYTES = 1024 * 1024 * 1024;
const ANALYZE_WIDTH = 256;
const AUTO_MIN_GAP_MS = 450;

type Frame = FrameInfo & { blob: Blob };

export type CaptureState = {
  status: "idle" | "ready" | "busy" | "exporting" | "error";
  error: string | null;
  count: number;
  bytes: number;
  sharp: number;
  blurry: number;
  /** Photos, de la plus ancienne à la plus récente (url blob: affichable). */
  frames: FrameInfo[];
  last: FrameInfo | null;
  coverage: Coverage;
  /** Cap et inclinaison courants (orientation-from), anneau et secteur où l'on se trouve. */
  pose: { heading: number | null; pitch: number | null; ring: string | null; sector: number | null };
  auto: boolean;
  exports: number;
  export: { name: string; bytes: number; files: number } | null;
  limits: { maxFrames: number; maxBytes: number };
};

function num(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : null;
}

function readPose(v: unknown): { heading: number | null; pitch: number | null; roll: number | null } {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const alpha = num(o.alpha), beta = num(o.beta), gamma = num(o.gamma);
  // alpha croît dans le sens inverse des aiguilles d'une montre : le cap tourne dans le sens du tour à pied
  return { heading: alpha == null ? null : normHeading(360 - alpha), pitch: beta, roll: gamma };
}

async function analyze(blob: Blob): Promise<{ sharpness: number | null; level: number | null; width: number; height: number }> {
  if (typeof createImageBitmap !== "function") return { sharpness: null, level: null, width: 0, height: 0 };
  try {
    const full = await createImageBitmap(blob);
    const width = full.width, height = full.height;
    const w = Math.min(ANALYZE_WIDTH, width), h = Math.max(3, Math.round((height * w) / Math.max(1, width)));
    const canvas: OffscreenCanvas | HTMLCanvasElement = typeof OffscreenCanvas === "function" ? new OffscreenCanvas(w, h) : Object.assign(document.createElement("canvas"), { width: w, height: h });
    const ctx = canvas.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!ctx) { full.close(); return { sharpness: null, level: null, width, height }; }
    ctx.drawImage(full, 0, 0, w, h);
    full.close();
    const gray = toGray(ctx.getImageData(0, 0, w, h).data, w, h);
    return { sharpness: laplacianVariance(gray, w, h), level: meanLevel(gray), width, height };
  } catch {
    return { sharpness: null, level: null, width: 0, height: 0 };
  }
}

/**
 * Jeu de photos pour fabriquer un dataset : chaque NOUVELLE photo publiée dans `source` (SonicMediaRef,
 * ex. `camState.snapshot` d'une sonic-camera, une image de sonic-file-open) est copiée, mesurée (netteté,
 * luminosité), datée, accompagnée de l'orientation du téléphone (`orientation-from`, état de
 * sonic-orientation), de la position (`geo-from`, facultatif) et des champs saisis (`meta-from` : étiquette,
 * objet, consigne…). `control` {clear, remove: {n, id}, export, auto} ; l'export produit une archive ZIP
 * (dossier `images/`, `metadata.jsonl` au format imagefolder de Hugging Face, `capture.json`, README) publiée
 * en SonicMediaRef dans `export-provider` (à brancher sur sonic-media-download). Tout reste dans le navigateur.
 */
@customElement("sonic-capture-set")
export class SonicCaptureSet extends LitElement {
  @property({ type: String }) source = "";
  @property({ type: String, attribute: "orientation-from" }) orientationFrom = "";
  @property({ type: String, attribute: "geo-from" }) geoFrom = "";
  @property({ type: String, attribute: "meta-from" }) metaFrom = "";
  /** Clé de meta qui range les photos en sous-dossiers (classes) ; vide : aucune. */
  @property({ type: String, attribute: "label-key" }) labelKey = "label";
  @property({ type: String }) name = "capture";
  @property({ type: Number }) sectors = 24;
  @property({ type: Number, attribute: "min-sharpness" }) minSharpness = 40;
  @property({ type: Boolean, attribute: "reject-blurry" }) rejectBlurry = false;
  @property({ type: Boolean, attribute: "include-blurry" }) includeBlurry = false;
  @property({ type: Number, attribute: "max-frames" }) maxFrames = DEFAULT_MAX_FRAMES;
  @property({ type: Number, attribute: "max-bytes" }) maxBytes = DEFAULT_MAX_BYTES;
  /** Mode automatique : DP de contrôle de la caméra dont le compteur `snapshot` est augmenté à chaque pas. */
  @property({ type: String, attribute: "camera-control" }) cameraControl = "";
  /** Pas du mode automatique, en degrés de cap (une photo chaque fois qu'on a tourné d'autant). */
  @property({ type: Number, attribute: "auto-step" }) autoStep = 15;
  @property({ type: Boolean }) auto = false;
  @property({ type: String }) control = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  @property({ type: String, attribute: "export-provider" }) exportProvider = "";

  private frames: Frame[] = [];
  private seen = new Set<string>();
  private pose = { heading: null as number | null, pitch: null as number | null, roll: null as number | null };
  private geo: { lat: number | null; lon: number | null; accuracy: number | null } = { lat: null, lon: null, accuracy: null };
  private meta: Record<string, MetaValue> = {};
  private autoOn = false;
  private lastAutoHeading: number | null = null;
  private lastAutoAt = 0;
  private queue: Promise<void> = Promise.resolve();
  private pending = 0;
  private seq = 0;
  private error: string | null = null;
  private exporting = false;
  private exports = 0;
  private exportInfo: CaptureState["export"] = null;
  private exportUrl = "";
  private unsubs: (() => void)[] = [];
  private triggers = { clear: new CounterTrigger(), remove: new CounterTrigger(), export: new CounterTrigger() };

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    this.autoOn = this.auto;
    this.listen();
    this.publish();
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    for (const f of this.frames) URL.revokeObjectURL(f.url);
    this.frames = [];
    if (this.exportUrl) URL.revokeObjectURL(this.exportUrl);
    this.exportUrl = "";
    super.disconnectedCallback();
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (["source", "orientationFrom", "geoFrom", "metaFrom", "control"].some((k) => c.has(k))) this.listen();
    if (c.has("auto") && c.get("auto") !== undefined) { this.autoOn = this.auto; this.publish(); }
  }

  private limits() {
    return {
      maxFrames: Math.max(1, Math.min(HARD_MAX_FRAMES, Math.round(Number(this.maxFrames) || DEFAULT_MAX_FRAMES))),
      maxBytes: Math.max(1024 * 1024, Math.min(HARD_MAX_BYTES, Math.round(Number(this.maxBytes) || DEFAULT_MAX_BYTES))),
    };
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    if (this.source) {
      // la photo déjà présente au branchement n'est pas une nouvelle prise
      const cur = plain<{ url?: string } | null>((dp(this.source) as unknown as { get?: () => unknown }).get?.());
      if (cur && typeof cur === "object" && typeof cur.url === "string") this.seen.add(cur.url);
      this.unsubs.push(listenDp(this.source, (v) => this.onSource(v)));
    }
    if (this.orientationFrom) this.unsubs.push(listenDp(this.orientationFrom, (v) => { this.pose = readPose(v); this.onPose(); }));
    if (this.geoFrom) {
      this.unsubs.push(listenDp(this.geoFrom, (v) => {
        const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
        this.geo = { lat: num(o.lat), lon: num(o.lon), accuracy: num(o.accuracy) };
      }));
    }
    if (this.metaFrom) this.unsubs.push(listenDp(this.metaFrom, (v) => { this.meta = cleanMeta(v); }));
    if (this.control) this.unsubs.push(listenDp(this.control, (v) => this.onControl(v)));
  }

  private onSource(v: unknown): void {
    const ref = (v && typeof v === "object" ? v : null) as { url?: unknown; blob?: unknown; mime?: unknown } | null;
    const url = ref && typeof ref.url === "string" ? ref.url : "";
    if (!url || this.seen.has(url)) return;
    this.seen.add(url);
    if (!/^(blob:|data:image\/)/.test(url)) { this.fail("source : seules les images produites dans la page (blob: ou data:image) sont acceptées"); return; }
    // la pose et les champs sont ceux du moment de la prise, pas de la fin de l'analyse
    const pose = { ...this.pose }, geo = { ...this.geo }, meta = { ...this.meta }, t = Date.now();
    const blob = ref?.blob instanceof Blob ? ref.blob : null;
    this.pending++;
    this.publish();
    this.queue = this.queue.then(() => this.add(url, blob, pose, geo, meta, t)).finally(() => { this.pending--; this.publish(); });
  }

  private async add(url: string, given: Blob | null, pose: SonicCaptureSet["pose"], geo: SonicCaptureSet["geo"], meta: Record<string, MetaValue>, t: number): Promise<void> {
    const lim = this.limits();
    if (this.frames.length >= lim.maxFrames) { this.fail(`${lim.maxFrames} photos au plus : exportez puis videz le jeu`); return; }
    let blob: Blob;
    try {
      blob = given ?? (await (await fetch(url)).blob());
    } catch {
      this.fail("photo illisible (déjà libérée par la caméra ?)");
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(blob.type)) { this.fail(`format refusé : ${blob.type || "inconnu"} (JPEG, PNG ou WebP)`); return; }
    const bytes = this.frames.reduce((s, f) => s + f.bytes, 0);
    if (bytes + blob.size > lim.maxBytes) { this.fail(`${Math.round(lim.maxBytes / 1e6)} Mo au plus : exportez puis videz le jeu`); return; }
    const q = await analyze(blob);
    const blurry = q.sharpness != null && q.sharpness < Math.max(0, Number(this.minSharpness) || 0);
    if (blurry && this.rejectBlurry) { this.fail("photo floue écartée : tenez le téléphone immobile une seconde"); return; }
    this.seq++;
    const frame: Frame = {
      id: `p${t.toString(36)}${this.seq.toString(36)}`, seq: this.seq, url: URL.createObjectURL(blob), mime: blob.type,
      width: q.width, height: q.height, bytes: blob.size, t,
      heading: pose.heading, pitch: pose.pitch, roll: pose.roll, lat: geo.lat, lon: geo.lon, accuracy: geo.accuracy,
      sharpness: q.sharpness, level: q.level, blurry, meta, blob,
    };
    this.frames.push(frame);
    this.error = null;
  }

  private onPose(): void {
    if (this.autoOn && this.cameraControl && this.pose.heading != null && this.pending === 0) {
      const now = performance.now();
      const step = Math.max(2, Math.min(90, Number(this.autoStep) || 15));
      const moved = this.lastAutoHeading == null || headingDelta(this.pose.heading, this.lastAutoHeading) >= step;
      if (moved && now - this.lastAutoAt >= AUTO_MIN_GAP_MS) {
        this.lastAutoAt = now;
        this.lastAutoHeading = this.pose.heading;
        const pub = dp(this.cameraControl) as unknown as { get?: () => unknown };
        const cur = plain<Record<string, unknown> | null>(pub.get?.()) ?? {};
        const n = num((cur as Record<string, unknown>).snapshot) ?? 0;
        set(this.cameraControl, { ...(cur && typeof cur === "object" ? cur : {}), snapshot: n + 1 });
      }
    }
    this.publish();
  }

  private onControl(v: unknown): void {
    const c = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
    if (typeof c.auto === "boolean" && c.auto !== this.autoOn) { this.autoOn = c.auto; this.lastAutoHeading = null; }
    if (this.triggers.clear.feed(c.clear)) this.clear();
    if (this.triggers.remove.feed(c.remove)) {
      const id = (c.remove as { id?: unknown } | null)?.id;
      if (typeof id === "string") this.removeFrame(id);
    }
    if (this.triggers.export.feed(c.export)) void this.exportZip();
    this.publish();
  }

  clear(): void {
    for (const f of this.frames) URL.revokeObjectURL(f.url);
    this.frames = [];
    this.error = null;
    this.lastAutoHeading = null;
    this.publish();
  }

  removeFrame(id: string): void {
    const i = this.frames.findIndex((f) => f.id === id);
    if (i < 0) return;
    URL.revokeObjectURL(this.frames[i].url);
    this.frames.splice(i, 1);
    this.publish();
  }

  /** Construit l'archive et la publie dans `export-provider`. */
  async exportZip(): Promise<void> {
    if (this.exporting) return;
    await this.queue;
    if (!this.frames.length) { this.fail("aucune photo à exporter"); return; }
    this.exporting = true;
    this.publish();
    try {
      const frames = this.frames.slice();
      const data = await Promise.all(frames.map(async (f) => new Uint8Array(await f.blob.arrayBuffer())));
      const created = new Date();
      const entries = datasetEntries(frames.map(({ blob: _b, ...info }) => info), data, {
        name: this.name || "capture", labelKey: this.labelKey, includeBlurry: this.includeBlurry || this.rejectBlurry, created,
      });
      const zip = zipStore(entries);
      const blob = new Blob([zip as BlobPart], { type: "application/zip" });
      if (this.exportUrl) URL.revokeObjectURL(this.exportUrl);
      this.exportUrl = URL.createObjectURL(blob);
      const name = `${slug(this.name || "capture")}-${created.toISOString().slice(0, 10)}.zip`;
      this.exports++;
      this.exportInfo = { name, bytes: blob.size, files: entries.length };
      this.error = null;
      if (this.exportProvider) set(this.exportProvider, { url: this.exportUrl, name, mime: "application/zip" });
    } catch (e) {
      this.error = e instanceof Error ? e.message : "export impossible";
    } finally {
      this.exporting = false;
      this.publish();
    }
  }

  private fail(msg: string): void {
    this.error = msg;
    this.publish();
  }

  getState(): CaptureState {
    const lim = this.limits();
    const frames = this.frames.map(({ blob: _b, ...info }) => info);
    const cov = coverage(frames, this.sectors, this.pose);
    const p = this.pose;
    return {
      status: this.error ? "error" : this.exporting ? "exporting" : this.pending > 0 ? "busy" : frames.length ? "ready" : "idle",
      error: this.error,
      count: frames.length,
      bytes: frames.reduce((s, f) => s + f.bytes, 0),
      sharp: frames.filter((f) => !f.blurry).length,
      blurry: frames.filter((f) => f.blurry).length,
      frames,
      last: frames[frames.length - 1] ?? null,
      coverage: cov,
      pose: {
        heading: p.heading == null ? null : Math.round(p.heading),
        pitch: p.pitch == null ? null : Math.round(p.pitch),
        ring: p.pitch == null ? null : RINGS[ringOf(p.pitch)].name,
        sector: p.heading == null ? null : sectorOf(p.heading, cov.sectors),
      },
      auto: this.autoOn,
      exports: this.exports,
      export: this.exportInfo,
      limits: lim,
    };
  }

  private publish(): void {
    const s = this.getState();
    if (this.outDataProvider) set(this.outDataProvider, s);
    this.dispatchEvent(new CustomEvent("capture-state", { detail: s, bubbles: true, composed: true }));
  }
}
