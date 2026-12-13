import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine, resolveAudioElement } from "../../shared/audio/engine";
import { isAudioSink, isAudioSource, type SonicInstrument, type SonicNoteEvent } from "../../shared/audio/contracts";
import { toMidi } from "../../shared/audio/notes";
import { listenDp, plain } from "../../shared/audio/dp";
import { num } from "../../shared/media/control";
import { compilePatch, domToPatchNodes, type CompiledPatch, type PatchNode } from "./patch/compile";
import { PATCH_LIBRARY } from "./patch/library";
import { PatchRuntime, seededRandom } from "./patch/runtime";
import { MODULES } from "./patch/modules";
import { fallbackWarning } from "./patch/nodes";
import { SampleBank } from "../../shared/audio/samples";
import "./modules-elements";

// Processeurs AudioWorklet (ladder, fold, karplus, osc sync) : fichier servi à côté du code
// (le bundler de l'application le copie) ; surchargeable par AudioEngine.setWorkletUrl().
try {
  AudioEngine.setWorkletUrl(new URL("./worklet/processors.js", import.meta.url).href);
} catch {
  /* environnement sans import.meta.url : URL à fournir */
}

const tagName = "sonic-patch";
const MAX_SEEN_IDS = 512;
/** Retard maximal toléré pour un événement (s) : au-delà, il est ignoré (sauf les noteOff, toujours appliqués). */
const LATE_LIMIT_S = 1;

/** Réglages lus dans le DP `control` (clé absente : l'attribut s'applique). */
export type PatchControl = { preset?: string; gain?: number; gainRamp?: number; bpm?: number; params?: Record<string, number> };

/** Lit le DP `control` : `{ preset, gain (0..4), gainRamp (0..120 s), bpm (1..999), params { nom: nombre } }` ; le reste est ignoré. */
export function readPatchControl(v: unknown): PatchControl {
  const c = (v && typeof v === "object" && !Array.isArray(v) ? v : {}) as Record<string, unknown>;
  const o: PatchControl = {};
  if (typeof c.preset === "string" && c.preset.trim()) o.preset = c.preset.trim();
  const gain = num(c.gain, 0, 4);
  if (gain !== undefined) o.gain = gain;
  const gainRamp = num(c.gainRamp, 0, 120);
  if (gainRamp !== undefined) o.gainRamp = gainRamp;
  const bpm = num(c.bpm, 1, 999);
  if (bpm !== undefined) o.bpm = bpm;
  if (c.params && typeof c.params === "object" && !Array.isArray(c.params)) {
    const params: Record<string, number> = {};
    for (const [k, val] of Object.entries(c.params as Record<string, unknown>)) {
      const n = typeof val === "number" ? val : typeof val === "string" && val.trim() !== "" ? Number(val) : NaN;
      if (Number.isFinite(n)) params[k] = n;
    }
    o.params = params;
  }
  return o;
}

export type PatchState = {
  status: "idle" | "ready" | "error" | "unsupported";
  /** Première erreur (null si aucune) ; liste complète dans `errors`. */
  error: string | null;
  preset: string | null;
  /** Volume, tempo et paramètres exposés effectifs (attributs, puis `control`). */
  gain: number;
  bpm: number;
  params: Record<string, number>;
  voices: number;
  /** Notes jouées depuis le chargement. */
  played: number;
  /** sonic-audio-input : branché (true) ou en attente de sa source (false). */
  inputs: Record<string, boolean>;
  errors: string[];
  warnings: string[];
};

/**
 * Instrument modulaire : compile ses modules enfants (ou un preset de la
 * bibliothèque) et crée un graphe WebAudio par note.
 *
 * Pilotage : `events` (DP : liste d'événements) + `trigger` (DP : valeur qui change),
 * `sonic-param source="…"` pour les valeurs continues, `control` (DP `{ preset, gain, bpm, params }`,
 * prioritaire sur les attributs). État dans `out-data-provider`.
 */
@customElement(tagName)
export class SonicPatch extends LitElement implements SonicInstrument {
  static styles = css`
    :host {
      display: none;
    }
  `;

  /** Patch de la bibliothèque (`synth/lead`, `drums/kit`…). */
  @property({ type: String })
  preset = "";

  /** Valeurs des paramètres exposés (`{"cutoff": 900}`). */
  @property({ type: Object })
  params: Record<string, number> | null = null;

  @property({ type: Number })
  poly = 8;

  @property({ type: String })
  steal: "oldest" | "quietest" | "same-note" = "oldest";

  /** Part de la vélocité dans le volume (0..1). */
  @property({ type: Number, attribute: "vel-sense" })
  velSense = 0.6;

  /** Volume de sortie du patch. */
  @property({ type: Number })
  gain = 0.6;

  /** Durée (s) d'un changement de volume en direct : ≈ 95 % de la nouvelle valeur atteinte au bout de ce temps. */
  @property({ type: Number, attribute: "gain-ramp" })
  gainRamp = 0.045;

  /** Tempo pour les durées en fraction (`3/16`) et les LFO synchronisés. */
  @property({ type: Number })
  bpm = 120;

  /** Durée par défaut d'une note sans `durS` (s). */
  @property({ type: Number, attribute: "dur-s" })
  durS = 0.3;

  /** Module global de sortie (défaut : dernier module global, sinon la somme des voix). */
  @property({ type: String })
  out = "";

  /** Destination : `master` (défaut), `#id` d'un élément qui reçoit du son, ou `none`. */
  @property({ type: String })
  output = "master";

  /** DataProvider : liste d'événements à jouer. */
  @property({ type: String })
  events = "";

  /** DataProvider : chaque changement de valeur rejoue `events`. */
  @property({ type: String })
  trigger = "";

  /** Noms → notes (`{"kick": 36}`) pour les événements `sample`. */
  @property({ type: Object, attribute: "notes-map" })
  notesMap: Record<string, string | number> | null = null;

  /**
   * Élagage par note : les branches muettes (volume à 0 sans modulation, câble nommé de profondeur 0,
   * module `active="false"`) ne sont pas construites. Recommandé pour les gros patches pilotés par DataProvider.
   */
  @property({ type: Boolean })
  prune = false;

  /** Graine des tirages aléatoires (`random`, `voice.rand`, `jitter`) : même graine, même suite de notes. */
  @property({ type: Number })
  seed: number | null = null;

  /** DataProvider de réglages : `{ preset, gain, bpm, params }` (prioritaire sur les attributs). */
  @property({ type: String })
  control = "";

  /** DataProvider de l'état (défaut : `<id>State`). */
  @property({ type: String, attribute: "out-data-provider" })
  outDataProvider = "";

  private fromControl: PatchControl = {};
  private unlistenControl: (() => void) | null = null;
  private compiled: CompiledPatch | null = null;
  private runtime: PatchRuntime | null = null;
  private observer: MutationObserver | null = null;
  private unsubs: (() => void)[] = [];
  private paramUnsubs: (() => void)[] = [];
  private unsubscribeEngine: (() => void) | null = null;
  private recompileQueued = false;
  private seen: string[] = [];
  private lastEventsJson = "";
  private latestEvents: SonicNoteEvent[] = [];
  private lastTrigger: string | undefined;
  private runtimeErrors: string[] = [];
  private played = 0;
  private pending: { events: SonicNoteEvent[]; at: number }[] = [];

  /** Compilation courante (tests, outils). */
  get compiledPatch(): CompiledPatch | null {
    return this.compiled;
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.observer = new MutationObserver(() => this.queueRecompile());
    this.observer.observe(this, { childList: true, subtree: true, attributes: true });
    this.unsubscribeEngine = AudioEngine.get().onChange(() => this.ensureRuntime());
    this.unsubscribeBank = SampleBank.get().onChange(() => this.publish());
    this.inputClock = setInterval(() => this.wireInputs(), 400);
    this.listenControl();
    this.recompile();
  }

  disconnectedCallback(): void {
    this.observer?.disconnect();
    this.unsubscribeEngine?.();
    this.unsubscribeBank?.();
    if (this.inputClock) clearInterval(this.inputClock);
    this.unlistenControl?.();
    this.unlistenControl = null;
    for (const u of [...this.unsubs, ...this.paramUnsubs]) u();
    this.unsubs = [];
    this.paramUnsubs = [];
    this.runtime?.dispose();
    this.runtime = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    // le volume ne recompile pas : il est appliqué en direct (rampe courte)
    const structural = ["preset", "poly", "steal", "velSense", "bpm", "out", "output", "prune", "seed"];
    if (structural.some((k) => changed.has(k)) && changed.size && this.isConnected && this.compiled) this.queueRecompile();
    if (changed.has("gain") && changed.get("gain") !== undefined) this.applyGain();
    if (changed.has("params") && this.runtime) this.applyParams();
    if (changed.has("control") && changed.get("control") !== undefined && this.isConnected) this.listenControl();
    if (changed.has("events") || changed.has("trigger")) this.listenEvents();
  }

  /* ---------------------------------------------------------------- */
  /* SonicInstrument                                                   */
  /* ---------------------------------------------------------------- */

  schedule(events: SonicNoteEvent[]): void {
    const rt = this.runtime;
    const ac = AudioEngine.get().context;
    if (!Array.isArray(events)) return;
    if (!rt || !ac) {
      // Le geste qui déverrouille le son déclenche souvent la première note :
      // on la garde un instant au lieu de la perdre.
      if (AudioEngine.get().supported && !this.compiled?.errors.length) {
        this.pending.push({ events, at: performance.now() });
        if (this.pending.length > 16) this.pending.shift();
      }
      return;
    }
    const now = ac.currentTime;
    for (const ev of events) {
      if (!ev || typeof ev !== "object") continue;
      if (ev.id !== undefined) {
        const id = String(ev.id);
        if (this.seen.includes(id)) continue;
        this.seen.push(id);
        if (this.seen.length > MAX_SEEN_IDS) this.seen.shift();
      }
      const type = ev.type ?? "note";
      const when = typeof ev.when === "number" && Number.isFinite(ev.when) ? ev.when : now + 0.005;
      // En retard (fil principal occupé) : joué tout de suite plutôt que perdu, jusqu'à LATE_LIMIT_S.
      if (when < now - LATE_LIMIT_S && type !== "noteOff") continue;
      const t = Math.max(when, now);
      if (type === "param") {
        const [module, param] = String(ev.path ?? "").split(/\.(?=[^.]+$)/);
        const value = Number(ev.value);
        if (module && param && Number.isFinite(value)) rt.setParam(module, param, value, Number(ev.rampS) || 0.02, t);
        continue;
      }
      let midi: number | null = null;
      if (ev.note !== undefined) {
        midi = toMidi(ev.note);
        if (midi === null) {
          this.warnOnce(`note invalide : ${JSON.stringify(ev.note)}`);
          continue;
        }
      } else if (ev.sample !== undefined && this.notesMap?.[ev.sample] !== undefined) {
        midi = toMidi(this.notesMap[ev.sample]);
      }
      if (type === "noteOff") {
        rt.noteOff(midi, t);
        continue;
      }
      if (type === "expr") {
        rt.expression(midi, ev, t);
        continue;
      }
      if (type === "cc") continue;
      const vel = Math.min(1, Math.max(0, typeof ev.vel === "number" ? ev.vel : 0.8));
      const dur = type === "noteOn" ? null : typeof ev.durS === "number" && ev.durS > 0 ? ev.durS : this.durS;
      const ok = rt.noteOn(midi, vel, t, dur, ev.sample !== undefined ? String(ev.sample) : null, ev);
      if (ok) this.played++;
      if (!ok) this.warnOnce(`aucun sonic-voice pour ${ev.sample !== undefined ? `sample "${ev.sample}"` : `note ${String(ev.note)}`}`);
    }
  }

  allNotesOff(): void {
    this.runtime?.allNotesOff();
  }

  /** Entrée audio (SonicAudioSink) : le premier sonic-audio-input du patch, pour `output="#ce-patch"` d'une autre source. */
  getAudioInput(): AudioNode | null {
    const first = this.runtime?.inputs()[0];
    return first ? (this.runtime?.inputNode(first.name) ?? null) : null;
  }

  /** Sortie audio du patch (pour un analyseur, un enregistreur…). */
  getAudioOutput(): AudioNode | null {
    return this.runtime?.output ?? null;
  }

  /** Raccourcis JS. */
  noteOn(note: string | number, vel = 0.8): void {
    this.schedule([{ type: "noteOn", note, vel }]);
  }

  noteOff(note: string | number): void {
    this.schedule([{ type: "noteOff", note }]);
  }

  /* ---------------------------------------------------------------- */
  /* Compilation                                                       */
  /* ---------------------------------------------------------------- */

  private queueRecompile(): void {
    if (this.recompileQueued) return;
    this.recompileQueued = true;
    queueMicrotask(() => {
      this.recompileQueued = false;
      this.recompile();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Réglages effectifs (attributs, puis DP control)                   */
  /* ---------------------------------------------------------------- */

  private effPreset(): string {
    return this.fromControl.preset ?? this.preset;
  }

  private effGain(): number {
    const g = this.fromControl.gain ?? this.gain;
    return Number.isFinite(g) ? Math.max(0, g) : 0.6;
  }

  private effGainRamp(): number {
    const r = this.fromControl.gainRamp ?? this.gainRamp;
    return Number.isFinite(r) ? Math.min(120, Math.max(0, r)) : 0.045;
  }

  private effBpm(): number {
    const b = this.fromControl.bpm ?? this.bpm;
    return Number.isFinite(b) && b > 0 ? b : 120;
  }

  private effParams(): Record<string, number> {
    return { ...(this.params ?? {}), ...(this.fromControl.params ?? {}) };
  }

  private listenControl(): void {
    this.unlistenControl?.();
    this.unlistenControl = null;
    if (Object.keys(this.fromControl).length) this.applyControl({});
    const path = this.control.trim();
    if (!path) return;
    this.unlistenControl = listenDp(path, (v) => this.applyControl(readPatchControl(v)));
  }

  private applyControl(next: PatchControl): void {
    const before = { preset: this.effPreset(), gain: this.effGain(), bpm: this.effBpm(), params: JSON.stringify(this.effParams()) };
    this.fromControl = next;
    if (this.effPreset() !== before.preset || this.effBpm() !== before.bpm) {
      if (this.compiled) this.queueRecompile();
    } else {
      if (this.effGain() !== before.gain) this.applyGain();
      if (JSON.stringify(this.effParams()) !== before.params) this.applyParams();
    }
    this.publish();
  }

  /** Volume de sortie en direct, sans recompiler (les notes en cours continuent), en `gain-ramp` secondes. */
  private applyGain(): void {
    const rt = this.runtime;
    const ac = AudioEngine.get().context;
    if (!rt || !ac) return;
    const g = rt.output.gain;
    g.cancelScheduledValues(ac.currentTime);
    g.setTargetAtTime(this.effGain(), ac.currentTime, Math.max(0.005, this.effGainRamp() / 3));
    this.publish();
  }

  private nodes(): PatchNode[] {
    const preset = this.effPreset();
    if (preset) {
      const lib = PATCH_LIBRARY[preset];
      if (lib) return lib.nodes.map((nd) => plain<PatchNode>(nd));
    }
    return domToPatchNodes(this);
  }

  private recompile(): void {
    this.compiled = compilePatch(this.nodes(), { out: this.out || undefined });
    const preset = this.effPreset();
    if (preset && !PATCH_LIBRARY[preset]) {
      this.compiled.errors.unshift(`preset "${preset}" inconnu (${Object.keys(PATCH_LIBRARY).join(", ")})`);
    } else if (preset && this.children.length) {
      this.compiled.warnings.push("preset et modules enfants : les enfants sont ignorés");
    }
    for (const spec of this.compiled.samples) SampleBank.get().request(spec);
    for (const w of this.compiled.warnings) console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${w}`);
    for (const e of this.compiled.errors) console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${e}`);
    this.runtime?.dispose();
    this.runtime = null;
    this.ensureRuntime();
    this.publish();
  }

  private ensureRuntime(): void {
    const engine = AudioEngine.get();
    if (this.runtime || !this.compiled || this.compiled.errors.length || !engine.context || !engine.master) {
      this.publish();
      return;
    }
    // Modules AudioWorklet : attendre le chargement des processeurs (une fois par page).
    let worklet = false;
    if (this.compiled.needsWorklet) {
      const ws = engine.workletState;
      if (ws === "idle" || ws === "loading") {
        void engine.loadWorklets().then(() => this.ensureRuntime());
        this.publish();
        return;
      }
      worklet = ws === "ready";
    }
    this.runtimeErrors = [];
    if (this.compiled.needsWorklet && !worklet) {
      // repli natif : on le dit (une fois) dans les avertissements du patch
      for (const msg of [engine.workletError, ...[...this.compiled.voice, ...this.compiled.global].map(fallbackWarning)]) {
        if (msg && !this.runtimeErrors.includes(msg)) this.runtimeErrors.push(msg);
      }
    }
    this.runtime = new PatchRuntime(engine.context, this.compiled, {
      bpm: this.effBpm(),
      poly: Math.max(1, Math.min(32, Math.round(this.poly))),
      steal: this.steal,
      velSense: Math.min(1, Math.max(0, this.velSense)),
      gain: this.effGain(),
      onVoices: () => this.publish(),
      worklet,
      prune: this.prune,
      random: typeof this.seed === "number" && Number.isFinite(this.seed) ? seededRandom(this.seed) : undefined,
    });
    const dest = this.resolveOutput(engine.master);
    if (dest) this.runtime.output.connect(dest);
    this.applyParams();
    this.listenParams();
    this.wireInputs();
    const fresh = this.pending.filter((p) => performance.now() - p.at < 500);
    this.pending = [];
    // Les notes datées gardent leur place (lecteur de partition, séquenceur : programmées d'avance sur la
    // même horloge) ; schedule() joue tout de suite celles déjà passées. Les autres partent maintenant.
    for (const p of fresh) this.schedule(p.events.map((e) => ({ ...e })));
    this.publish();
  }

  private inputClock: ReturnType<typeof setInterval> | null = null;
  private unsubscribeBank: (() => void) | null = null;
  private inputsState: Record<string, boolean> = {};

  /** Branche les sonic-audio-input sur leur source dès qu'elle est prête (micro activé, vidéo chargée…). */
  private wireInputs(): void {
    const rt = this.runtime;
    const next: Record<string, boolean> = {};
    if (rt) {
      for (const { name, source } of rt.inputs()) {
        if (source === "master") {
          this.warnOnce(`${name} : source "master" interdite (boucle de larsen)`);
          next[name] = false;
          continue;
        }
        if (source === "none" || source === "in") {
          next[name] = true;
          continue;
        }
        const el = resolveAudioElement(this, source);
        if (el === this) {
          this.warnOnce(`${name} : un patch ne peut pas être sa propre source`);
          next[name] = false;
          continue;
        }
        const node = isAudioSource(el) ? el.getAudioOutput() : null;
        rt.attachInput(name, node);
        next[name] = !!node;
      }
    }
    if (JSON.stringify(next) !== JSON.stringify(this.inputsState)) {
      this.inputsState = next;
      this.publish();
    }
  }

  private resolveOutput(master: AudioNode): AudioNode | null {
    const out = (this.output || "master").trim();
    if (out === "none") return null;
    if (out === "master") return master;
    const el = resolveAudioElement(this, out);
    const input = isAudioSink(el) ? el.getAudioInput() : null;
    if (!input) {
      this.runtimeErrors.push(`output "${out}" introuvable ou pas encore prêt : sortie vers le master`);
      return master;
    }
    return input;
  }

  private applyParams(): void {
    const rt = this.runtime;
    if (!rt || !this.compiled) return;
    const values = this.effParams();
    for (const p of this.compiled.params) {
      const v = p.expose && typeof values[p.expose] === "number" ? values[p.expose] : p.value;
      if (typeof v === "number") rt.setParam(p.module, p.param, clamp(v, p.min, p.max), 0);
    }
  }

  private listenParams(): void {
    for (const u of this.paramUnsubs) u();
    this.paramUnsubs = [];
    const modules = new Map([...(this.compiled?.voice ?? []), ...(this.compiled?.global ?? [])].map((m) => [m.name, m]));
    for (const p of this.compiled?.params ?? []) {
      if (!p.source) continue;
      const mod = p.kind === "module" ? modules.get(p.module) : undefined;
      // liste : paramètre liste d'un module, ou profondeur par source d'un câble multi-source
      const list = !!(mod && MODULES[mod.type].params[p.param]?.list) || (p.kind === "mod" && p.param === "depth");
      this.paramUnsubs.push(
        listenDp(p.source, (v) => {
          if (v === null || v === undefined || v === "") return;
          if (list && (Array.isArray(v) || (typeof v === "string" && p.kind === "module"))) {
            // partiels, niveaux, profondeurs par source : liste (tableau ou "1 2.76 5.4")
            this.runtime?.setParam(p.module, p.param, Array.isArray(v) ? v.map(Number) : v, p.rampS);
            return;
          }
          if (list && p.kind === "module") return;
          if (p.param === "active" && typeof v === "boolean") {
            this.runtime?.setParam(p.module, p.param, v, 0);
            return;
          }
          const n = Number(v);
          if (!Number.isFinite(n)) return;
          this.runtime?.setParam(p.module, p.param, clamp(n, p.min, p.max), p.rampS);
        }),
      );
    }
  }

  /* ---------------------------------------------------------------- */
  /* Événements par DataProvider                                       */
  /* ---------------------------------------------------------------- */

  private listenEvents(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.lastEventsJson = "";
    this.lastTrigger = undefined;
    if (this.events) {
      this.unsubs.push(
        listenDp(this.events, (v) => {
          const list = Array.isArray(v) ? (v as SonicNoteEvent[]) : [];
          this.latestEvents = list;
          if (this.trigger) return;
          const json = JSON.stringify(list);
          if (json === this.lastEventsJson) {
            // même liste : seuls les événements d'id nouveau sont joués (dédoublonnage)
            return;
          }
          this.lastEventsJson = json;
          this.schedule(list);
        }),
      );
    }
    if (this.trigger) {
      this.unsubs.push(
        listenDp(this.trigger, (v) => {
          // DataProvider pas encore rempli : pas une valeur de référence.
          if (v === null || v === undefined || (typeof v === "object" && !Array.isArray(v) && !Object.keys(v as object).length)) return;
          const key = JSON.stringify(v);
          if (this.lastTrigger === undefined) {
            this.lastTrigger = key; // première valeur : référence
            return;
          }
          if (key === this.lastTrigger) return;
          this.lastTrigger = key;
          this.schedule(this.latestEvents);
        }),
      );
    }
  }

  /* ---------------------------------------------------------------- */

  private warned = new Set<string>();
  private warnOnce(msg: string): void {
    if (this.warned.has(msg)) return;
    this.warned.add(msg);
    this.runtimeErrors.push(msg);
    console.warn(`[sonic-patch${this.id ? "#" + this.id : ""}] ${msg}`);
    this.publish();
  }

  getState(): PatchState {
    const engine = AudioEngine.get();
    const errors = [...(this.compiled?.errors ?? [])];
    return {
      status: !engine.supported ? "unsupported" : errors.length ? "error" : this.runtime ? "ready" : "idle",
      error: errors[0] ?? (engine.supported ? null : "WebAudio indisponible dans ce navigateur"),
      preset: this.effPreset() || null,
      gain: this.effGain(),
      bpm: this.effBpm(),
      params: this.effParams(),
      voices: this.runtime?.voiceCount ?? 0,
      played: this.played,
      inputs: { ...this.inputsState },
      errors,
      warnings: [
        ...(this.compiled?.warnings ?? []),
        ...this.runtimeErrors,
        ...(this.compiled?.samples ?? []).map((spec) => SampleBank.get().error(spec)).filter((e): e is string => !!e),
      ],
    };
  }

  private publishQueued = false;
  private publish(): void {
    const out = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
    if (!out || this.publishQueued) return;
    this.publishQueued = true;
    queueMicrotask(() => {
      this.publishQueued = false;
      set(out, this.getState());
    });
  }

  render() {
    return html`<slot></slot>`;
  }
}

function clamp(v: number, min: number | null, max: number | null): number {
  let n = v;
  if (min !== null) n = Math.max(min, n);
  if (max !== null) n = Math.min(max, n);
  return n;
}

export default SonicPatch;
