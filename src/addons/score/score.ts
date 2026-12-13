import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine, resolveAudioElement } from "../../shared/audio/engine";
import { isInstrument, type SonicNoteEvent } from "../../shared/audio/contracts";
import { listenDp, plain } from "../../shared/audio/dp";
import { loadVerovio, VEROVIO_VERSION, type VerovioHandle, type VerovioToolkit } from "./engine";

/** Une note jouée : début et durée en secondes (au tempo de la partition), hauteur MIDI, id de l'élément gravé. */
export type ScoreNote = { t: number; d: number; midi: number; id: string };

export type ScoreState = {
  status: "idle" | "loading" | "ready" | "error";
  error: string | null;
  warnings: string[];
  /** Format reconnu : abc, musicxml, mei, humdrum, pae, inconnu. */
  format: string;
  pages: number;
  /** Page affichée (1..pages) ; 0 = toutes. */
  page: number;
  /** Durée de lecture au tempo de la partition (s). */
  duration: number;
  /** Position de lecture (s, au tempo de la partition). */
  time: number;
  playing: boolean;
  /** Notes en cours (ids gravés). */
  sounding: string[];
  /** Premières notes (500 au plus) : {t, d, midi, id}. */
  notes: ScoreNote[];
  count: number;
  settings: ScoreSettings;
  engine: string;
};

export type ScoreSettings = { page: number; scale: number; transpose: number; tempo: number; loop: boolean; follow: boolean; vel: number };

const MAX_NOTES = 500;
/** Publication de la position pendant la lecture (ms), sauf changement des notes en cours. */
const PUBLISH_MS = 100;
const LOOKAHEAD_S = 0.25;
const TICK_MS = 40;

const IDLE: Omit<ScoreState, "settings"> = {
  status: "idle", error: null, warnings: [], format: "", pages: 0, page: 0, duration: 0, time: 0, playing: false, sounding: [], notes: [], count: 0,
  engine: `verovio@${VEROVIO_VERSION}`,
};

/** Une valeur à un élément (écrite par un `sonic-button` sans radio) vaut cet élément. */
const one = (v: unknown): unknown => (Array.isArray(v) && v.length === 1 ? v[0] : v);
/** Booléen tolérant : true / false, "true" / "false", 1 / 0. */
export function flag(v: unknown): boolean | undefined {
  const x = one(v);
  if (x === true || x === "true" || x === 1 || x === "1") return true;
  if (x === false || x === "false" || x === 0 || x === "0") return false;
  return undefined;
}
const num = (v: unknown, min: number, max: number): number | undefined => {
  const x = one(v);
  if (x === null || x === undefined || x === "") return undefined;
  const n = Number(x);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : undefined;
};

/** Format d'un texte de partition (pour l'état ; Verovio détecte seul). */
export function scoreFormat(text: string): string {
  const s = text.trimStart();
  if (/^X:\s*\d/m.test(s) || /^(T|K|M|L):/m.test(s.slice(0, 400))) return "abc";
  if (/<score-partwise|<score-timewise/.test(s.slice(0, 4000))) return "musicxml";
  if (/<mei[\s>]/.test(s.slice(0, 4000))) return "mei";
  if (/^\*\*kern|^!!!/m.test(s.slice(0, 400))) return "humdrum";
  if (/^@clef:/m.test(s.slice(0, 400))) return "pae";
  return "inconnu";
}

/** Texte de partition porté par une valeur de DataProvider : chaîne, `{text}`, `{data}`, `{abc}`, `{score}`. */
export function scoreTextOf(v: unknown): string | null {
  const x = one(v);
  if (typeof x === "string") return x.trim() ? x : null;
  if (x && typeof x === "object") {
    for (const k of ["text", "data", "abc", "score", "musicxml", "mei"]) {
      const t = (x as Record<string, unknown>)[k];
      if (typeof t === "string" && t.trim()) return t;
    }
  }
  return null;
}

/** URL d'un fichier de partition (`{url}` d'un fichier ouvert, blob: ou https:). */
function urlOf(v: unknown): string | null {
  const x = one(v);
  const u = x && typeof x === "object" ? (x as { url?: unknown }).url : null;
  return typeof u === "string" && /^(blob:|https:\/\/)/.test(u) ? u : null;
}

/** Couleur CSS sûre à placer dans une feuille de style (pas d'url(), d'accolade ni de point-virgule). */
function safeColor(c: string, fallback: string): string {
  const s = c.trim();
  return s && /^[#a-z0-9(),.%\s-]+$/i.test(s) && s.length < 80 ? s : fallback;
}

/** Ids gravés : lettres, chiffres, tirets et soulignés seulement (sélecteurs CSS sûrs). */
const safeIds = (ids: string[]) => ids.filter((id) => /^[A-Za-z_][\w-]{0,63}$/.test(id));

/** Ajoute à un SVG Verovio la couleur d'encre et la mise en valeur des notes en cours. */
export function inkSvg(svg: string, ink: string, highlight: string, ids: string[]): string {
  const style = ids.length ? `<style>${safeIds(ids).map((id) => `#${id}`).join(",")}{fill:${highlight};stroke:${highlight};color:${highlight}}</style>` : "";
  return svg.replace(/<svg\b([^>]*)>/, (_m, attrs: string) => `<svg${attrs} style="color:${ink};fill:${ink}">${style}`);
}

/** Repère d'une note gravée : centre de la tête et rayon du halo, en fractions de la largeur et de la hauteur de la page. */
export type NoteMark = { x: number; y: number; r: number };

const TRANSLATE = /translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)/;

/**
 * Position des têtes de note d'une page SVG de Verovio (document analysé, jamais inséré dans la page) :
 * le surlignage pendant la lecture se pose par-dessus l'image, qui n'est plus refaite à chaque note.
 */
export function noteMarks(svg: string): Map<string, NoteMark> {
  const marks = new Map<string, NoteMark>();
  if (typeof DOMParser === "undefined" || !svg) return marks;
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const inner = doc.querySelector("svg.definition-scale");
  const vb = (inner?.getAttribute("viewBox") ?? "").trim().split(/[\s,]+/).map(Number);
  const [vw, vh] = [vb[2], vb[3]];
  if (!inner || !(vw > 0) || !(vh > 0)) return marks;
  // interligne : écart des lignes de la première portée (repli : 180 unités, la valeur par défaut de Verovio)
  const ys = [...(doc.querySelector("g.staff")?.children ?? [])]
    .map((el) => /^M\s*-?[\d.]+\s+(-?[\d.]+)\s*L\s*-?[\d.]+\s+(-?[\d.]+)$/.exec((el.tagName === "path" && el.getAttribute("d")) || ""))
    .filter((m): m is RegExpExecArray => !!m && m[1] === m[2])
    .map((m) => Number(m[1]))
    .sort((a, b) => a - b);
  const gaps = ys.slice(1).map((y, i) => y - ys[i]).filter((g) => g > 0);
  const sp = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 180;
  for (const note of doc.querySelectorAll("g.note[id]")) {
    const head = note.querySelector("g.notehead use") ?? note.querySelector("use");
    const t = TRANSLATE.exec(head?.getAttribute("transform") ?? "");
    let x = t ? Number(t[1]) : Number(head?.getAttribute("x"));
    let y = t ? Number(t[2]) : Number(head?.getAttribute("y"));
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    for (let el = note.parentElement; el && el !== inner; el = el.parentElement) {
      const a = TRANSLATE.exec(el.getAttribute("transform") ?? "");
      if (a) {
        x += Number(a[1]);
        y += Number(a[2]);
      }
    }
    // la tête fait environ 1,2 interligne de large, son origine est à gauche, sur la ligne
    marks.set(note.id, { x: (x + 0.65 * sp) / vw, y: y / vh, r: (1.15 * sp) / vw });
  }
  return marks;
}

/** Notes jouées d'une partition chargée, triées par début. */
export function notesOf(tk: VerovioToolkit): ScoreNote[] {
  const notes: ScoreNote[] = [];
  for (const e of tk.renderToTimemap({})) {
    for (const id of e.on ?? []) {
      const m = tk.getMIDIValuesForElement(id);
      if (!m || !Number.isFinite(m.pitch) || m.pitch < 0) continue;
      notes.push({ t: (m.time ?? e.tstamp) / 1000, d: Math.max(0.02, (m.duration ?? 0) / 1000), midi: m.pitch, id });
    }
  }
  return notes.sort((a, b) => a.t - b.t || a.midi - b.midi);
}

/**
 * Partition gravée par Verovio à partir d'un texte ABC, MusicXML, MEI, Humdrum ou Plaine & Easie (`data`, ou
 * `source` : DataProvider d'un texte, de `{text}` ou d'un fichier ouvert `{url}`), affichée en image SVG (aucun
 * balisage injecté dans la page). Avec `target="#piano"` (un `sonic-patch`, `sonic-sampler`, `sonic-midi`…),
 * `control` `{play: true}` joue les notes sur cet instrument au tempo de la partition, en suivant la lecture.
 */
@customElement("sonic-score")
export class SonicScore extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
    }
    .pages {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .page {
      position: relative;
    }
    img {
      display: block;
      width: 100%;
      height: auto;
      user-select: none;
    }
    .hl {
      position: absolute;
      aspect-ratio: 1;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      opacity: 0.38;
      pointer-events: none;
    }
  `;

  /** Texte de la partition (ABC, MusicXML, MEI, Humdrum, PAE). */
  @property({ type: String }) data = "";
  /** DataProvider du texte (chaîne, `{text}`) ou d'un fichier ouvert (`{url}`) : prioritaire sur `data`. */
  @property({ type: String }) source = "";
  /** Page affichée, 1..n ; 0 = toutes les pages l'une sous l'autre. */
  @property({ type: Number }) page = 0;
  /** Taille de la gravure en % (défaut 40). */
  @property({ type: Number }) scale = 40;
  /** Transposition en demi-tons (gravure et lecture). */
  @property({ type: Number }) transpose = 0;
  /** Multiplicateur du tempo de la partition (0.25..4). */
  @property({ type: Number }) tempo = 1;
  @property({ type: Boolean }) loop = false;
  /** Met en couleur les notes jouées. */
  @property({ type: Boolean }) follow = true;
  /** Vélocité des notes jouées, 0..1. */
  @property({ type: Number }) vel = 0.8;
  /** Couleur des notes jouées (défaut : couleur primaire du thème). */
  @property({ type: String }) highlight = "";
  /** Instruments qui jouent les notes : `#id` séparés par des espaces. */
  @property({ type: String }) target = "";
  /** DataProvider `{play, time, page, scale, transpose, tempo, loop, follow, vel}`. */
  @property({ type: String }) control = "";
  @property({ type: String }) label = "Partition";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  @state() private images: string[] = [];
  /** Notes surlignées (ids gravés) et pages affichées : le halo se pose sur l'image, sans la refaire. */
  @state() private lit: string[] = [];
  private shownPages: number[] = [];
  private marks: Map<string, NoteMark>[] = [];
  private hlColor = "#d1495b";
  private imgKey = "";

  stateValue: ScoreState = { ...IDLE, settings: this.readSettings() };
  private tk: VerovioToolkit | null = null;
  private vrv: VerovioHandle | null = null;
  private text: string | null = null;
  private svgs: string[] = [];
  private notesAll: ScoreNote[] = [];
  private unsubs: Array<() => void> = [];
  private ctl: Record<string, unknown> = {};
  private seq = 0;
  private sig = "";
  private width = 0;
  private resize: ResizeObserver | null = null;
  private relayoutTimer: ReturnType<typeof setTimeout> | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  /** Instant (horloge audio) du début du passage affiché. */
  private start = 0;
  /** Instant du début du passage dont les notes sont programmées : en boucle, il passe au tour suivant avant l'affichage. */
  private schedStart = 0;
  /** Tempo relatif en cours : un changement pendant la lecture garde la position. */
  private rate = 1;
  private next = 0;
  /** Lecture demandée pendant le déverrouillage du son : elle partira quand le contexte tournera. */
  private waitingAudio = false;
  private lastPlay: boolean | undefined;
  private lastTime: unknown = undefined;
  private lastPublish = 0;
  private shownIds = "";
  private gone = false;

  connectedCallback(): void {
    super.connectedCallback();
    this.gone = false;
    if (typeof ResizeObserver === "function") {
      this.resize = new ResizeObserver(() => this.onResize());
      this.resize.observe(this);
    }
  }

  disconnectedCallback(): void {
    this.gone = true;
    this.stop(false);
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    this.resize?.disconnect();
    this.resize = null;
    if (this.relayoutTimer) clearTimeout(this.relayoutTimer);
    this.sig = "";
    super.disconnectedCallback();
  }

  getState(): ScoreState {
    return this.stateValue;
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("source") || c.has("control")) this.listen();
    else if (["data", "page", "scale", "transpose", "tempo", "loop", "follow", "vel", "highlight"].some((k) => c.has(k))) void this.refresh();
  }

  private listen(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    if (this.source) {
      this.unsubs.push(listenDp(this.source, () => void this.refresh()));
    }
    if (this.control) {
      this.ctl = (plain(get(this.control)) as Record<string, unknown>) ?? {};
      this.unsubs.push(listenDp(this.control, (v) => {
        this.ctl = (v as Record<string, unknown>) ?? {};
        this.onControl();
      }));
    }
    void this.refresh();
    this.onControl();
  }

  readSettings(): ScoreSettings {
    const c = this.ctl ?? {};
    return {
      page: Math.round(num(c.page, 0, 9999) ?? this.page ?? 0),
      scale: num(c.scale, 10, 200) ?? Math.min(200, Math.max(10, this.scale || 40)),
      transpose: Math.round(num(c.transpose, -24, 24) ?? Math.min(24, Math.max(-24, this.transpose || 0))),
      tempo: num(c.tempo, 0.25, 4) ?? Math.min(4, Math.max(0.25, this.tempo || 1)),
      loop: flag(c.loop) ?? this.loop,
      follow: flag(c.follow) ?? this.follow,
      vel: num(c.vel, 0, 1) ?? Math.min(1, Math.max(0, this.vel ?? 0.8)),
    };
  }

  private patch(p: Partial<ScoreState>): void {
    this.stateValue = { ...this.stateValue, ...p, settings: this.readSettings() };
    if (this.outDataProvider) set(this.outDataProvider, this.stateValue);
  }

  private async readText(): Promise<string | null> {
    if (this.source) {
      const v = plain(get(this.source));
      const t = scoreTextOf(v);
      if (t) return t;
      const url = urlOf(v);
      if (url) {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`fichier de partition illisible (HTTP ${r.status})`);
        return await r.text();
      }
    }
    return this.data.trim() ? this.data : null;
  }

  /** Recharge si le texte ou la transposition ont changé ; sinon met seulement à jour l'affichage. */
  private async refresh(): Promise<void> {
    const seq = ++this.seq;
    const s = this.readSettings();
    let text: string | null;
    try {
      text = await this.readText();
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    if (seq !== this.seq || this.gone) return;
    if (!text) {
      this.stop(false);
      this.text = null;
      this.svgs = [];
      this.notesAll = [];
      this.images = [];
      this.sig = "";
      this.patch({ ...IDLE });
      return;
    }
    const width = this.measure();
    const sig = `${s.transpose}|${s.scale}|${width}|${text}`;
    if (sig === this.sig) {
      this.show(true);
      return;
    }
    if (!this.vrv) this.patch({ status: "loading", error: null });
    let handle: VerovioHandle;
    try {
      handle = this.vrv ?? (await (await loadVerovio()).handle());
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    if (seq !== this.seq || this.gone) return;
    this.vrv = handle;
    const textChanged = text !== this.text || !this.sig.startsWith(`${s.transpose}|`);
    let tk: VerovioToolkit;
    try {
      tk = await handle.load(text, {
        pageWidth: Math.round((width * 100) / s.scale), scale: s.scale, adjustPageHeight: true, breaks: "auto",
        footer: "none", header: "auto", transpose: s.transpose ? `${s.transpose > 0 ? "+" : ""}${s.transpose}` : "", svgViewBox: false,
      });
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    if (seq !== this.seq || this.gone) return;
    this.tk = tk;
    this.text = text;
    this.sig = sig;
    const pages = tk.getPageCount();
    this.svgs = Array.from({ length: pages }, (_, i) => tk.renderToSVG(i + 1));
    let notes = this.notesAll;
    if (textChanged || !notes.length) {
      if (this.stateValue.playing) this.stop(false);
      notes = notesOf(tk);
      this.notesAll = notes;
    }
    this.marks = this.svgs.map((svg) => {
      try {
        return noteMarks(svg);
      } catch {
        return new Map<string, NoteMark>();
      }
    });
    const warnings = tk.getLog().split("\n").map((l) => l.trim()).filter((l) => /^\[Warning\]/.test(l)).slice(0, 8);
    const duration = notes.reduce((m, n) => Math.max(m, n.t + n.d), 0);
    this.patch({
      status: "ready", error: null, warnings, format: scoreFormat(text), pages, duration: round(duration),
      notes: notes.slice(0, MAX_NOTES).map((n) => ({ ...n, t: round(n.t), d: round(n.d) })), count: notes.length,
    });
    this.shownIds = "";
    this.show(true);
  }

  private fail(e: unknown): void {
    this.stop(false);
    this.patch({ status: "error", error: String((e as Error)?.message ?? e) });
  }

  private measure(): number {
    const w = Math.round(this.getBoundingClientRect?.().width || this.clientWidth || 0);
    this.width = w > 50 ? w : this.width || 800;
    return this.width;
  }

  private onResize(): void {
    const w = Math.round(this.getBoundingClientRect().width);
    if (!w || Math.abs(w - this.width) < 24) return;
    if (this.relayoutTimer) clearTimeout(this.relayoutTimer);
    this.relayoutTimer = setTimeout(() => void this.refresh(), 200);
  }

  /**
   * Images des pages (refaites seulement quand la gravure, la page ou les couleurs changent) et notes en cours,
   * surlignées par un halo posé dessus. Refaire l'image à chaque note faisait décoder et redessiner toute la
   * partition plusieurs fois par seconde : sur téléphone, de quoi faire craquer le son.
   */
  private show(force = false): void {
    const s = this.readSettings();
    const pages = this.svgs.length;
    const page = s.page > 0 ? Math.min(s.page, pages) : 0;
    const sounding = s.follow ? this.stateValue.sounding : [];
    const list = page ? [page] : Array.from({ length: pages }, (_, i) => i + 1);
    // page sans repères (SVG inattendu) : repli sur l'image recoloriée
    const fallback = sounding.length > 0 && list.some((p) => !this.marks[p - 1]?.size);
    const imgKey = `${page}|${pages}|${fallback ? sounding.join(",") : ""}`;
    if (force || imgKey !== this.imgKey) {
      this.imgKey = imgKey;
      const cs = typeof getComputedStyle === "function" ? getComputedStyle(this) : null;
      const ink = safeColor(cs?.color ?? "", "#000");
      this.hlColor = safeColor(this.highlight || cs?.getPropertyValue("--sc-primary") || "", "#d1495b");
      this.shownPages = list;
      this.images = list.map((p) => {
        const ids = fallback ? sounding.filter((id) => !this.marks[p - 1]?.size && this.onPage(id, p)) : [];
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(inkSvg(this.svgs[p - 1] ?? "", ink, this.hlColor, ids))}`;
      });
    }
    const key = sounding.join(",");
    if (force || key !== this.shownIds) {
      this.shownIds = key;
      this.lit = sounding.slice();
    }
    if (this.stateValue.page !== page) this.patch({ page });
  }

  private onPage(id: string, p: number): boolean {
    return this.marks[p - 1]?.has(id) || (this.tk?.getPageWithElement(id) || 0) === p;
  }

  // ---- lecture ----

  private onControl(): void {
    const c = this.ctl ?? {};
    const play = flag(c.play);
    if (c.time !== this.lastTime) {
      this.lastTime = c.time;
      const t = num(c.time, 0, 1e6);
      if (t !== undefined) this.seek(t);
    }
    if (play !== this.lastPlay) {
      this.lastPlay = play;
      if (play === true) this.play();
      else if (play === false) this.stop(true);
    }
    void this.refresh();
  }

  /** Fin de lecture : `control.play` repasse à "false" (boutons radio à jour, un nouveau clic relance). */
  private releasePlay(): void {
    if (!this.control || flag(this.ctl?.play) !== true) return;
    this.lastPlay = false;
    set(this.control, { ...(this.ctl ?? {}), play: "false" });
  }

  private seek(t: number): void {
    const was = this.stateValue.playing;
    this.stop(false);
    this.patch({ time: round(Math.min(t, this.stateValue.duration)) });
    if (was) this.play();
  }

  private play(retry = true): void {
    if (!this.notesAll.length) {
      // partition pas encore prête : la lecture partira au chargement
      if (this.stateValue.status !== "error") setTimeout(() => this.lastPlay === true && !this.stateValue.playing && this.notesAll.length && this.play(), 300);
      return;
    }
    const engine = AudioEngine.get();
    const unlocked = engine.unlock();
    const ac = engine.context;
    if (!ac) return;
    // Contexte pas encore en marche (premier geste, iOS…) : son horloge est arrêtée, des notes calées
    // dessus partiraient en retard, ensemble. On attend la reprise (une fois) pour caler la première note.
    if ((ac as AudioContext).state !== undefined && (ac as AudioContext).state !== "running" && retry) {
      if (!this.waitingAudio) {
        this.waitingAudio = true;
        void unlocked.then(() => {
          this.waitingAudio = false;
          if (this.lastPlay === true && !this.stateValue.playing && !this.gone) this.play(false);
        });
      }
      return;
    }
    const rate = this.readSettings().tempo;
    const from = this.stateValue.time >= this.stateValue.duration ? 0 : this.stateValue.time;
    this.rate = rate;
    this.start = ac.currentTime + 0.08 - from / rate;
    this.schedStart = this.start;
    this.next = this.notesAll.findIndex((n) => n.t >= from - 1e-6);
    if (this.next < 0) this.next = this.notesAll.length;
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), TICK_MS);
    this.patch({ playing: true });
    this.tick();
  }

  private stop(publish: boolean): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    for (const el of this.targets()) el.allNotesOff();
    if (this.stateValue.playing || publish) {
      this.patch({ playing: false, sounding: [] });
      this.show();
    }
  }

  private targets() {
    return this.target.split(/\s+/).filter(Boolean)
      .map((ref) => resolveAudioElement(this, ref.startsWith("#") ? ref : `#${ref}`))
      .filter((el): el is Element & { schedule(e: SonicNoteEvent[]): void; allNotesOff(): void } => !!el && el !== (this as unknown as Element) && isInstrument(el));
  }

  private tick(): void {
    const ac = AudioEngine.get().context;
    if (!ac) return;
    const s = this.readSettings();
    const now = ac.currentTime;
    if (s.tempo !== this.rate) {
      const at = (now - this.start) * this.rate;
      const atS = (now - this.schedStart) * this.rate;
      this.rate = s.tempo;
      this.start = now - at / this.rate;
      this.schedStart = now - atS / this.rate;
    }
    const rate = this.rate;
    const horizon = now + LOOKAHEAD_S;
    const end = this.stateValue.duration;
    const events: SonicNoteEvent[] = [];
    // En boucle, la programmation passe au tour suivant sans attendre la fin affichée :
    // les premières notes de la reprise gardent leur avance, sans trou ni hoquet.
    for (let wraps = 0; ; ) {
      if (this.next >= this.notesAll.length) {
        if (!s.loop || end <= 0 || ++wraps > 2) break;
        this.schedStart += end / rate;
        this.next = 0;
      }
      const n = this.notesAll[this.next];
      const when = this.schedStart + n.t / rate;
      if (when > horizon) break;
      if (when >= now - 0.05) events.push({ type: "note", note: n.midi, vel: s.vel, durS: Math.max(0.03, (n.d / rate) * 0.95), when });
      this.next++;
    }
    if (events.length) for (const el of this.targets()) el.schedule(events.map((e) => ({ ...e })));
    let time = Math.max(0, (now - this.start) * rate);
    const wrapped = this.schedStart > this.start + 1e-9;
    if (s.loop && end > 0 && wrapped && time >= end) {
      while (time >= end && this.schedStart > this.start + 1e-9) {
        this.start += end / rate;
        time = Math.max(0, (now - this.start) * rate);
      }
    }
    const sounding = this.notesAll.filter((n) => n.t <= time && time < n.t + n.d).map((n) => n.id).slice(0, 64);
    if (time >= end && (this.next >= this.notesAll.length || wrapped)) {
      if (s.loop && end > 0) {
        // boucle sans note restante à programmer (partition plus courte que l'avance) : reprise calée sur la fin
        this.start += end / rate;
        this.schedStart = this.start;
        this.next = 0;
        this.patch({ time: 0, sounding: [] });
      } else {
        this.stop(false);
        this.patch({ time: round(end), playing: false, sounding: [] });
        this.show();
        this.releasePlay();
      }
      return;
    }
    const changed = sounding.join(",") !== this.stateValue.sounding.join(",");
    const at = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (changed || at - this.lastPublish >= PUBLISH_MS) {
      this.lastPublish = at;
      this.patch({ time: round(time), sounding });
      this.show();
    }
  }

  render() {
    if (!this.images.length) return nothing;
    const n = this.images.length;
    return html`<div class="pages" part="pages">${this.images.map((src, i) => {
      const marks = this.marks[(this.shownPages[i] ?? 0) - 1];
      const halos = marks ? this.lit.map((id) => marks.get(id)).filter((m): m is NoteMark => !!m) : [];
      return html`<div class="page"><img part="page" src=${src} alt=${n > 1 ? `${this.label}, page ${i + 1}` : this.label} draggable="false" />${halos.map(
        (m) => html`<span class="hl" part="highlight" style=${styleMap({ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.r * 200}%`, background: this.hlColor })}></span>`,
      )}</div>`;
    })}</div>`;
  }
}

const round = (x: number, d = 3) => Math.round(x * 10 ** d) / 10 ** d;

export default SonicScore;
