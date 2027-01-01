import { LitElement, css, html } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { listenDp } from "../../../shared/audio/dp";
import { resolveAudioElement } from "../../../shared/audio/engine";
import { revokeMediaUrls } from "../../../shared/mediaRef";
import { nodeOf } from "../../interactive";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { ImageRack, type ImageNode } from "./image";
import { WORD_FONTS, type WordFonts } from "./signs";
import { SonicModular } from "./modular";
import type { Rack } from "./core";

/**
 * Recul du cadre. Les motifs sont mesurés sur la hauteur : sans recul, un écran debout n'en montre qu'une bande
 * et un plein écran les grossit. `share` : part de la hauteur de la fenêtre.
 */
export function framing(w: number, h: number, share: number): number {
  const x = Math.min(1, Math.max(0, (share - 0.5) / 0.4));
  return Math.min(2.8, Math.max(1, 1.05 / (w / h)) * (1 + 0.4 * x));
}

/** Taille d'un fond d'écran : les pixels de l'écran (ou ceux demandés), sans dépasser ce qu'une carte graphique mobile accepte. */
export function wallpaper(w: number, h: number, max = 4096): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(w, h, 1));
  return { width: Math.max(2, Math.round(w * k)), height: Math.max(2, Math.round(h * k)) };
}

/** Images calculées à la grande taille avant la photo : les calques agrandis retrouvent leur finesse. */
const POSE = 6;

/** Au-delà, l'image se montre même incomplète (ms). */
const PATIENCE = 12000;
/** L'appareil ne suit pas : moins de 25 images par seconde alors que la définition est déjà au plus bas. */
export function struggling(count: number, slow: number, scale: number): boolean {
  return scale <= 0.3 && count > 180 && slow > 40;
}

/**
 * Écran d'un `sonic-modular` : calcule les modules d'image du rack et affiche ce qui arrive au module SCREEN.
 * Baisse seul la définition quand l'appareil ne suit pas. À dimensionner en CSS.
 * Polices du module WORDS : `--sonic-word-poster`, `--sonic-word-serif`, `--sonic-word-machine`, en raccourci CSS `font` à la taille `1px`
 * (`400 1px "Bangers"`).
 * Photo à la définition de l'écran : DP `control` `{photo: n}`, à chaque nouveau `n` ; PNG publié dans `<id>Photo`.
 * Si même cela ne suffit pas, le DP `<id>State` reçoit une fois `{slow: true}` : à la page de prévenir.
 */
@customElement("sonic-modular-screen")
export class SonicModularScreen extends LitElement {
  static styles = css`
    :host { display: block; position: relative; background: #000; overflow: hidden; }
    canvas { display: block; position: absolute; inset: 0; width: 100%; height: 100%; }
    :host([held]) canvas { object-fit: cover; }
    p { position: absolute; inset: 0; display: grid; place-content: center; margin: 0; padding: 1em; text-align: center; color: #eee; }
  `;

  /** `#id` du `sonic-modular`. */
  @property({ type: String }) engine = "";
  /** Hauteur maximale de calcul, en pixels. */
  @property({ type: Number, attribute: "max-size" }) maxSize = 1080;

  /** DP de commande : `{ photo: n, width?, height? }`, une photo à chaque nouveau `n` non nul. */
  @property({ type: String }) control = "";

  @state() private error = "";
  @query("canvas") private canvas!: HTMLCanvasElement | null;

  private images: ImageRack | null = null;
  private source: SonicModular | null = null;
  private raf = 0;
  private last = 0;
  private count = 0;
  /** Téléphone ou tablette : écran très dense, définition retenue. */
  private readonly touch = globalThis.matchMedia?.("(pointer: coarse)").matches ?? false;
  private readonly best = this.touch ? 0.8 : 1;
  private slow = 16;
  /** Définition des calques ; celle de l'écran ne suit qu'en dernier recours (voir `frame`). */
  private scale = this.touch ? 0.5 : 0.7;
  /** Même au plus léger, l'appareil ne tient pas 60 images par seconde : 30 régulières valent mieux que 40 en dents de scie. */
  private calmUntil = 0;
  /** Définition qui a déjà fait ramer : on n'y remonte pas avant un moment. */
  private limit = { scale: 2, until: 0 };
  private size = 0;
  private told = false;
  /** Prochain essai après une image perdue, et essais ratés de suite. */
  private retry = 0;
  private tries = 0;
  private patch: Rack | null = null;
  private nodes: ImageNode[] = [];
  private readonly ownThumbs = new Map<string, number>();

  connectedCallback(): void {
    super.connectedCallback();
    this.raf = requestAnimationFrame(this.frame);
    if (this.hasUpdated) this.listen();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    if (changed.has("control")) this.listen();
  }

  private unlisten: (() => void) | null = null;
  private asked = 0;
  private photoUrl = "";

  private listen(): void {
    this.unlisten?.();
    this.unlisten = !this.control ? null : listenDp(this.control, (v) => {
      const c = (v && typeof v === "object" ? v : {}) as { photo?: unknown; width?: unknown; height?: unknown };
      const n = Number(c.photo) || 0;
      if (n && n !== this.asked) void this.photo(Number(c.width) || 0, Number(c.height) || 0);
      this.asked = n;
    });
  }

  private posing: { left: number; done: (b: Blob | null) => void } | null = null;
  private photos = 0;

  /** Photo de l'image en cours, aux dimensions de l'écran par défaut. Refusée pendant un enregistrement. */
  async photo(width = 0, height = 0): Promise<Blob | null> {
    if (this.held || !this.images) return null;
    const dpr = devicePixelRatio || 1;
    const size = wallpaper(width || screen.width * dpr, height || screen.height * dpr);
    this.held = size;
    this.toggleAttribute("held", true);
    const blob = await new Promise<Blob | null>((done) => (this.posing = { left: POSE, done }));
    if (!blob || !this.isConnected) return blob;
    if (this.photoUrl) revokeMediaUrls([this.photoUrl]);
    this.photoUrl = URL.createObjectURL(blob);
    if (this.id) set(`${this.id}Photo`, { url: this.photoUrl, mime: blob.type, size: blob.size, ...size, n: ++this.photos });
    return blob;
  }

  /** La photo est prise juste après le dessin, tant que la toile est pleine ; l'écran reprend aussitôt sa taille. */
  private pose(canvas: HTMLCanvasElement): void {
    const p = this.posing;
    if (!p || --p.left > 0) return;
    this.posing = null;
    canvas.toBlob(p.done, "image/png");
    this.holdFrames(null);
  }

  disconnectedCallback(): void {
    this.unlisten?.();
    this.unlisten = null;
    this.posing?.done(null);
    this.posing = null;
    this.held = null;
    if (this.photoUrl) revokeMediaUrls([this.photoUrl]);
    this.photoUrl = "";
    cancelAnimationFrame(this.raf);
    this.images?.dispose();
    this.images = null;
    this.source = null;
    super.disconnectedCallback();
  }

  /** Images par seconde récentes et définition du calcul. */
  getState(): { fps: number; width: number; height: number; modules: number; error: string } {
    return { fps: Math.round(1000 / this.slow), width: this.images?.width ?? 0, height: this.images?.height ?? 0, modules: this.nodes.length, error: this.error };
  }

  private boot(): boolean {
    if (this.images) return true;
    if (!this.canvas || this.error || performance.now() < this.retry) return false;
    try {
      // une toile neuve à chaque départ : celle d'un contexte perdu ou rendu ne dessine plus
      const canvas = this.canvas.cloneNode() as HTMLCanvasElement;
      const images = new ImageRack(canvas);
      this.canvas.replaceWith(canvas);
      this.images = images;
      void this.dress(images);
      // veille, changement d'application, mémoire : l'image repart d'elle-même
      canvas.addEventListener("webglcontextlost", () => {
        if (this.images !== images) return;
        this.images = null;
        this.retry = performance.now() + 500;
      });
      return true;
    } catch (e) {
      // la carte graphique n'est pas encore revenue
      if (this.tries++ < 20) {
        this.retry = performance.now() + 1000;
        return false;
      }
      this.error = e instanceof Error ? e.message : String(e);
      return false;
    }
  }

  /** Polices demandées en CSS, posées une fois chargées : une toile ne redessine pas d'elle-même à leur arrivée. */
  private async dress(images: ImageRack): Promise<void> {
    const css = getComputedStyle(this);
    const asked = (Object.keys(WORD_FONTS) as (keyof WordFonts)[]).map((k) => [k, css.getPropertyValue(`--sonic-word-${k}`).trim()] as const).filter(([, f]) => /\b1px\b/.test(f));
    if (!asked.length || !document.fonts) return;
    await Promise.allSettled(asked.map(([, f]) => document.fonts.load(f, "AÉ")));
    if (this.images === images) images.setFonts({ ...WORD_FONTS, ...Object.fromEntries(asked) });
  }

  /** Image courante, pour un enregistreur ou un shader. */
  getFrameCanvas(): HTMLCanvasElement | null {
    return this.images?.canvas ?? null;
  }

  private held: { width: number; height: number } | null = null;

  /**
   * Tient l'image à une taille fixe pendant un enregistrement (un fichier vidéo ne change pas de taille en route) ;
   * `null` rend la main à l'écran. L'écran montre alors le centre de l'image tenue.
   */
  holdFrames(size: { width: number; height: number } | null): void {
    // un enregistrement qui commence passe avant la photo
    if (size) {
      this.posing?.done(null);
      this.posing = null;
    }
    const even = (v: number) => Math.min(1920, Math.max(90, Math.round(v / 2) * 2));
    this.held = size && size.width > 0 && size.height > 0 ? { width: even(size.width), height: even(size.height) } : null;
    this.toggleAttribute("held", !!this.held);
    this.count = 0;
    this.slow = 16;
    if (this.held && this.images) this.fit(this.images, this.held.width, this.held.height, 1, framing(this.held.width, this.held.height, 0.5));
  }

  private fit(images: ImageRack, W: number, H: number, inner: number, back: number): void {
    images.framing = back;
    images.resize(W, H, inner);
    const canvas = images.canvas;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
  }

  /** Modules du nouveau patch, tant que leurs shaders se préparent ; l'image d'avant continue pendant ce temps. */
  private coming: ImageNode[] | null = null;
  private since = 0;

  /** Modules d'image du patch, sources d'abord ; recalculé quand le patch change. */
  private read(engine: SonicModular): void {
    const rack = engine.getRack();
    if (rack === this.patch) return;
    this.patch = rack;
    this.since = this.last;
    const into = new Map(rack.cables.map((c) => [c.to, c.from]));
    const known = new Map(rack.modules.filter((m) => m.def.image).map((m) => [m.id, m]));
    const done = new Set<string>();
    const nodes: typeof this.nodes = [];
    const visit = (id: string) => {
      const m = known.get(id);
      if (!m || done.has(id)) return;
      done.add(id);
      const from = m.def.ins.filter((j) => j.kind === "image").map((j) => into.get(`${id}.${j.id}`) ?? null);
      for (const f of from) if (f) visit(nodeOf(f));
      const cvs = m.def.ins.filter((j) => j.kind !== "image");
      nodes.push({ id, type: m.def.type, k: m.p, speed: m.def.knobs.findIndex((k) => k.id === "speed"), center: m.def.knobs.findIndex((k) => k.id === "cx"), view: m.def.knobs.findIndex((k) => k.id === "view"), from, ...(m.text === undefined ? {} : { text: m.text }), cv: [], mask: cvs.reduce((s, j, i) => s | (into.has(`${id}.${j.id}`) ? 1 << i : 0), 0) });
    };
    for (const id of known.keys()) visit(id);
    this.coming = nodes;
  }

  private frame = (now: number): void => {
    this.raf = requestAnimationFrame(this.frame);
    const el = this.engine ? resolveAudioElement(this, this.engine) : null;
    const engine = el instanceof SonicModular ? el : null;
    this.source = engine;
    const w = this.clientWidth;
    const h = this.clientHeight;
    if (!engine || !w || !h || !this.boot()) return;
    // 60 images par seconde au plus, même sur un écran plus rapide
    const calm = now < this.calmUntil && !this.held;
    if (now - this.last < (calm ? 30 : 12)) return;
    const images = this.images!;
    const gap = Math.min(200, now - this.last);
    this.last = now;
    this.slow += (gap - this.slow) * 0.05;
    // zone agrandie ou réduite (plein écran) : la définition se réévalue
    if (h !== this.size) {
      this.size = h;
      this.limit.scale = 2;
    }
    // définition des calques : baisse sous ~48 images par seconde, remonte par paliers quand il reste de la marge
    if (this.held) this.count = 0;
    else if (++this.count > 50 && this.slow > (calm ? 40 : 21) && this.scale > 0.3) {
      this.limit = { scale: this.scale, until: now + 60000 };
      this.scale = Math.max(0.3, this.scale * 0.8);
      this.count = 0;
      this.slow = 16;
    } else if (this.count > 90 && !calm && this.slow > 23 && this.scale <= 0.3) {
      this.calmUntil = now + 60000;
      this.count = 0;
    } else if (this.count > 120 && this.slow < 18.5 && this.scale < this.best) {
      const up = Math.min(this.best, this.scale * 1.2);
      if (up < this.limit.scale || now > this.limit.until) {
        this.scale = up;
        this.count = 0;
      }
    }
    if (!this.told && this.id && struggling(this.count, this.slow, this.scale)) {
      this.told = true;
      set(`${this.id}State`, { slow: true });
    }
    // l'écran garde sa définition (et sa toile) ; seuls les calques s'allègent, sauf au plus bas
    const sharp = this.scale > 0.4 ? 1 : 0.75;
    const max = Math.min(this.maxSize, h * Math.min(2, devicePixelRatio || 1)) * this.best * sharp;
    const H = this.held?.height ?? Math.max(90, Math.round(Math.min(max, (2560 * h) / w) / 2) * 2);
    const W = this.held?.width ?? Math.round((H * w) / h / 2) * 2;
    this.fit(images, W, H, this.held ? 1 : Math.min(1, this.scale / this.best / sharp), this.held ? framing(W, H, this.posing ? 1 : 0.5) : framing(w, h, h / (globalThis.innerHeight || h)));
    this.read(engine);
    if (this.coming && (images.ready(this.coming) || now - this.since > PATIENCE)) {
      this.nodes = this.coming;
      this.coming = null;
    }
    this.tries = 0;
    if (this.coming) {
      // même numéro, autre module : ni tensions ni potards du nouveau patch pour l'ancienne image
      if (!this.nodes.length) return;
      images.render(this.nodes, this.patch!.playing ? gap / 1000 : 0, () => null);
      images.show(this.nodes.find((n) => n.type === "screen")?.id ?? null, 0, 0, W, H);
      return;
    }
    for (const n of this.nodes) n.cv = engine.tension(n.id);
    for (const n of this.nodes) n.k = engine.knobs(n.id) ?? n.k;
    images.render(this.nodes, this.patch!.playing ? gap / 1000 : 0, (id) => engine.trace(id));
    if (this.count % 2 === 0) for (const n of this.nodes) if (n.type === "luma") engine.sense(n.id, images.measure(n.id));
    if (this.count % 6 === 1) this.thumbs(engine, images, W, H);
    images.show(this.nodes.find((n) => n.type === "screen")?.id ?? null, 0, 0, W, H);
    this.pose(images.canvas);
    if (this.count % 30 === 7) engine.cite(images.credits());
    if (images.error && !this.error) {
      this.error = images.error;
      console.error("sonic-modular-screen", images.error);
    }
  };

  /** Vignettes des façades visibles, une à la fois à tour de rôle : chaque copie interrompt la carte graphique. */
  private thumbs(engine: SonicModular, images: ImageRack, W: number, H: number): void {
    const due = [...engine.faces].filter(([, c]) => c.isConnected && c.checkVisibility?.() !== false).sort(([a], [b]) => (this.ownThumbs.get(a) ?? 0) - (this.ownThumbs.get(b) ?? 0));
    for (const [id, c] of due.slice(0, 1)) {
      this.ownThumbs.set(id, this.last);
      const g = c.getContext("2d");
      const h = Math.min(c.height, H);
      const w = Math.min(W, Math.round((h * W) / H));
      const cut = Math.min(w, (h * c.width) / Math.max(1, c.height));
      if (!g || !cut) continue;
      images.show(id, 0, 0, w, h);
      // centre de l'image, sans déformation
      g.drawImage(images.canvas, (w - cut) / 2, H - h, cut, h, 0, 0, c.width, c.height);
    }
  }

  render() {
    return html`<canvas aria-label="Image du synthé"></canvas>${this.error ? html`<p>${this.error}</p>` : ""}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular-screen": SonicModularScreen;
  }
}
