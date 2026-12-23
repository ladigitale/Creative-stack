import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { loadSample, safeSampleUrl } from "../../shared/audio/samples";
import { ParamOverlay, readParams, realChanges, snapshot, type ParamSpecs } from "../../shared/live-params";
import { CounterTrigger } from "../../shared/media/control";
import { describeSound, describeTools, sliceSound, type SliceMode, type SoundTraits } from "./analysis/describe";

const tagName = "sonic-audio-describe";
const LIMIT = 1000;

export const DESCRIBE_PARAMS: ParamSpecs = {
  slice: { kind: "enum", values: ["none", "onset", "fixed"] },
  sliceS: { kind: "number", min: 0.05, max: 60 },
  threshold: { kind: "number", min: 0.5, max: 20 },
  maxSounds: { kind: "number", min: 1, max: LIMIT, int: true },
};

export type SoundRow = SoundTraits & { id: string; name: string; url: string; /** Morceau dans le fichier (s). */ start: number; end: number };

export type DescribeState = {
  status: "empty" | "loading" | "done" | "error";
  /** Dernière erreur ; les autres sons restent décrits. */
  error: string | null;
  /** Fichiers et morceaux décrits. */
  files: number;
  count: number;
  progress: number;
  settings: Record<string, unknown>;
};

type Source = { url: string; name: string };

/** Sons d'une valeur de DataProvider : adresse, `{ url, name }`, liste, ou objet `{ nom: adresse | { url } }`. */
export function readSources(v: unknown, name = ""): Source[] {
  if (typeof v === "string") return v.trim() ? [{ url: v.trim(), name: name || nameOf(v) }] : [];
  if (Array.isArray(v)) return v.flatMap((x) => readSources(x));
  if (!v || typeof v !== "object") return [];
  const o = v as Record<string, unknown>;
  if (typeof o.url === "string") return o.url.trim() ? [{ url: o.url.trim(), name: typeof o.name === "string" && o.name ? o.name.replace(/\.[a-z0-9]{1,5}$/i, "") : name || nameOf(o.url) }] : [];
  return Object.entries(o).flatMap(([k, x]) => (typeof x === "string" || (x && typeof x === "object" && "url" in x) ? readSources(x, k) : []));
}

function nameOf(url: string): string {
  if (/^(blob|data):/i.test(url)) return "son";
  const last = url.split(/[?#]/)[0].split("/").pop() || "son";
  let s = last;
  try { s = decodeURIComponent(last); } catch { /* nom laissé tel quel */ }
  return s.replace(/\.[a-z0-9]{1,5}$/i, "") || "son";
}

/**
 * Décrit des sons par des nombres comparables (timbre, brillance, souffle, hauteur, durée…), après les avoir découpés
 * si besoin : un long enregistrement devient une collection de petits sons. La liste va dans `sonic-cluster`, une
 * recherche ou un tri ; `samples-provider` donne les mêmes morceaux prêts à jouer par `sonic-sampler`.
 */
@customElement(tagName)
export class SonicAudioDescribe extends LitElement {
  /** DataProviders des sons, séparés par des virgules : adresse, `{ url, name }` (fichier ouvert, prise) ou liste. */
  @property({ type: String }) source = "";
  /** Reçoit les lignes décrites. */
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  /** Reçoit `{ id: { url, start, end } }`, pour `samples-provider` de `sonic-sampler`. */
  @property({ type: String, attribute: "samples-provider" }) samplesProvider = "";
  @property({ type: String, attribute: "state-provider" }) stateProvider = "";
  /** Compteurs `undo` (retire le dernier fichier), `clear` ; et les réglages. */
  @property({ type: String }) control = "";
  @property({ type: String }) params = "";
  /** Garde les sons déjà reçus quand une source change (fichiers ouverts l'un après l'autre). */
  @property({ type: Boolean }) add = false;

  /** `none` : un son par fichier ; `onset` : un par attaque ; `fixed` : morceaux réguliers. */
  @property({ type: String }) slice: SliceMode = "none";
  /** Longueur des morceaux (`fixed`), ou la plus grande (`onset`), en secondes. */
  @property({ type: Number, attribute: "slice-s" }) sliceS = 1;
  /** Sensibilité aux attaques : plus haut = moins de morceaux. */
  @property({ type: Number }) threshold = 1.5;
  @property({ type: Number, attribute: "max-sounds" }) maxSounds = 300;

  private list: Source[] = [];
  private values = new Map<string, Source[]>();
  private rows: SoundRow[] = [];
  private error: string | null = null;
  private progress = 0;
  private busy = false;
  private token = 0;
  private timer = 0;
  private seen = "";
  private sent: Record<string, string> = {};
  private unsubs: (() => void)[] = [];
  private overlay = new ParamOverlay(this);
  private fromControl: Record<string, unknown> = {};
  private fromParams: Record<string, unknown> = {};
  private triggers = { undo: new CounterTrigger(), clear: new CounterTrigger() };
  /** Morceaux déjà décrits, par fichier et réglages : ajouter un son ne refait pas les autres. */
  private cache = new Map<string, Omit<SoundRow, "id" | "name">[]>();

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    if (this.hasUpdated) this.listen();
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.token++;
    clearTimeout(this.timer);
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.overlay.guard(changed);
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (!this.isConnected) return;
    const keys = realChanges(this, changed);
    if (!this.unsubs.length || keys.some((k) => ["source", "control", "params"].includes(k))) { this.listen(); return; }
    if (this.settingsKey() !== this.seen) this.schedule();
  }

  private settingsKey(): string { return [this.slice, this.slice === "none" ? 0 : this.sliceS, this.slice === "onset" ? this.threshold : 0, this.maxSounds].join(); }

  getState(): DescribeState {
    return {
      status: this.busy ? "loading" : this.rows.length ? "done" : this.error ? "error" : "empty",
      error: this.error, files: this.list.length, count: this.rows.length, progress: Number(this.progress.toFixed(2)), settings: snapshot(this, DESCRIBE_PARAMS),
    };
  }
  getRows(): SoundRow[] { return this.rows; }

  /** Retire le dernier fichier. */
  undo(): void { this.list = this.list.slice(0, -1); this.schedule(); }
  clear(): void { this.list = []; this.schedule(); }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [() => {}];
    this.values.clear();
    this.fromControl = this.fromParams = {};
    this.triggers = { undo: new CounterTrigger(), clear: new CounterTrigger() };
    const on = (path: string, handler: (v: unknown) => void) => { if (path.trim()) this.unsubs.push(listenDp(path.trim(), handler)); };
    const apply = () => this.overlay.set({ ...this.fromControl, ...this.fromParams });
    on(this.params, (v) => { this.fromParams = readParams(DESCRIBE_PARAMS, v); apply(); });
    on(this.control, (v) => {
      const c = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
      this.fromControl = readParams(DESCRIBE_PARAMS, c);
      apply();
      for (const name of ["undo", "clear"] as const) if (name in c && this.triggers[name].feed(c[name])) this[name]();
    });
    apply();
    for (const path of new Set(this.source.split(",").map((s) => s.trim()).filter(Boolean))) on(path, (v) => this.onSource(path, readSources(v)));
    this.publish();
  }

  private onSource(path: string, next: Source[]): void {
    if (JSON.stringify(this.values.get(path) ?? []) === JSON.stringify(next)) return;
    this.values.set(path, next);
    const base = this.add ? this.list : [...this.values].filter(([p]) => p !== path).flatMap(([, l]) => l);
    const known = new Set(base.map((s) => s.url));
    this.list = [...base, ...next.filter((s) => !known.has(s.url) && known.add(s.url))];
    // L'adresse d'un fichier ouvert peut être libérée au suivant : on le charge tout de suite.
    for (const s of next) if (safeSampleUrl(s.url)) loadSample(s.url).catch(() => {});
    this.schedule();
  }

  private schedule(): void {
    this.seen = this.settingsKey();
    this.token++;
    clearTimeout(this.timer);
    this.busy = true;
    this.progress = 0;
    this.publish();
    this.timer = window.setTimeout(() => void this.describe(), 20);
  }

  private async describe(): Promise<void> {
    const token = this.token, rows: SoundRow[] = [], names = new Map<string, number>(), settings = this.seen;
    const live = () => token === this.token && this.isConnected;
    let error: string | null = null;
    for (const [i, s] of this.list.entries()) {
      if (rows.length >= this.maxSounds) { error = `pas plus de ${this.maxSounds} sons : les suivants sont laissés de côté`; break; }
      const key = `${settings}|${s.url}`;
      let parts = this.cache.get(key);
      if (!parts) {
        try { parts = await this.parts(s, live, (p) => { this.progress = (i + p) / this.list.length; this.publish(); }); }
        catch (e) { error = `${s.name} : ${e instanceof Error ? e.message : "illisible"}`; }
        if (!live()) return;
        if (!parts) continue;
        this.cache.set(key, parts);
        if (this.cache.size > 200) this.cache.delete(this.cache.keys().next().value!);
      }
      const twin = (names.get(s.name) ?? 0) + 1;
      names.set(s.name, twin);
      const name = twin > 1 ? `${s.name} (${twin})` : s.name;
      for (const [k, p] of parts.entries()) {
        if (rows.length >= this.maxSounds) break;
        const id = parts.length > 1 ? `${name} ${k + 1}` : name;
        rows.push({ id, name: id, ...p });
      }
    }
    this.rows = rows;
    this.error = error;
    this.busy = false;
    this.progress = 1;
    const json = JSON.stringify(rows) + this.outDataProvider + this.samplesProvider;
    if (json !== this.sent.rows) {
      this.sent.rows = json;
      // Les morceaux à jouer d'abord : une ligne reçue est déjà jouable.
      if (this.samplesProvider.trim()) set(this.samplesProvider.trim(), Object.fromEntries(rows.map((r) => [r.id, { url: r.url, start: r.start, end: r.end }])));
      if (this.outDataProvider.trim()) set(this.outDataProvider.trim(), plain(rows));
    }
    this.publish();
  }

  private async parts(s: Source, live: () => boolean, progress: (p: number) => void): Promise<Omit<SoundRow, "id" | "name">[]> {
    if (!safeSampleUrl(s.url)) throw new Error("adresse refusée (https, blob:, data:audio ou relative)");
    const buf = await loadSample(s.url).catch(() => { throw new Error("son illisible"); });
    if (!live()) return [];
    const x = new Float32Array(buf.length);
    for (let c = 0; c < buf.numberOfChannels; c++) { const ch = buf.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += ch[i] / buf.numberOfChannels; }
    const slices = sliceSound(x, buf.sampleRate, { mode: this.slice, seconds: this.sliceS, threshold: this.threshold }).slice(0, this.maxSounds);
    const tools = describeTools(buf.sampleRate), out: Omit<SoundRow, "id" | "name">[] = [];
    let t0 = performance.now();
    for (const [i, p] of slices.entries()) {
      const traits = describeSound(x, buf.sampleRate, p, tools);
      if (traits) out.push({ url: s.url, start: Number(p.start.toFixed(4)), end: Number(p.end.toFixed(4)), ...traits });
      if (performance.now() - t0 < 12) continue;
      progress(i / slices.length);
      await new Promise((r) => setTimeout(r, 0));
      if (!live()) return [];
      t0 = performance.now();
    }
    if (!out.length) throw new Error("aucun son au-dessus du silence");
    return out;
  }

  private publish(): void {
    if (!this.isConnected) return;
    const state = this.getState(), json = JSON.stringify(state) + this.stateProvider;
    if (json === this.sent.state) return;
    this.sent.state = json;
    if (this.stateProvider.trim()) set(this.stateProvider.trim(), state);
    this.dispatchEvent(new CustomEvent("describe-state", { detail: state, bubbles: true, composed: true }));
  }

  render() { return null; }
}

export default SonicAudioDescribe;
