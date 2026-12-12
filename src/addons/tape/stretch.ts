import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { isAudioSink, type SonicAudioSource } from "../../shared/audio/contracts";
import { listenDp } from "../../shared/audio/dp";
import { AudioEngine, AudioRoute, resolveAudioElement } from "../../shared/audio/engine";
import { SampleBank } from "../../shared/audio/samples";
import { num } from "../../shared/media/control";
import { loadStretch, type StretchNode } from "./stretch-engine";

const tagName = "sonic-stretch";

export type StretchStatus = "idle" | "loading" | "ready" | "error";

/** Réglages effectifs (attributs, puis `control` : le dernier l'emporte). */
export type StretchSettings = {
  /** Vitesse sans changer la hauteur (0.05..8 ; 1 = normal). */
  rate: number;
  /** Hauteur en demi-tons sans changer la vitesse (−36..36). */
  semitones: number;
  /** Garde le timbre d'une voix quand la hauteur change. */
  formant: boolean;
  loop: boolean;
  loopStart: number;
  /** Fin de boucle (s) ; 0 = fin du son. */
  loopEnd: number;
  gain: number;
};

export type StretchState = {
  status: StretchStatus;
  error: string | null;
  /** `buffer` : lecture d'un son ; `live` : traitement d'une entrée (micro…). */
  mode: "buffer" | "live" | null;
  duration: number;
  /** Position dans le son (s). */
  time: number;
  /** Position 0..1. */
  position: number;
  playing: boolean;
  settings: StretchSettings;
};

/** Valeur écrite par un bouton ou un formulaire : tableau à un élément déballé. */
function one(v: unknown): unknown {
  return Array.isArray(v) && v.length === 1 ? v[0] : v;
}

/** Booléen d'un DP : true/false, ou "true"/"false" et "1"/"0" écrits par un bouton (sonic-button value). */
export function flag(v: unknown): boolean | undefined {
  const x = one(v);
  if (typeof x === "boolean") return x;
  if (x === "true" || x === "1" || x === 1) return true;
  if (x === "false" || x === "0" || x === 0) return false;
  return undefined;
}

function n(v: unknown, min: number, max: number): number | undefined {
  return num(one(v), min, max);
}

/** Lit les réglages du DP `control` (clés absentes ou invalides ignorées), valeurs bornées. */
export function readStretchSettings(v: unknown): Partial<StretchSettings> {
  const c = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const o: Partial<StretchSettings> = {};
  const rate = n(c.rate, 0.05, 8); if (rate !== undefined) o.rate = rate;
  const st = n(c.semitones, -36, 36); if (st !== undefined) o.semitones = st;
  const formant = flag(c.formant); if (formant !== undefined) o.formant = formant;
  const loop = flag(c.loop); if (loop !== undefined) o.loop = loop;
  const ls = n(c.loopStart, 0, 86400); if (ls !== undefined) o.loopStart = ls;
  const le = n(c.loopEnd, 0, 86400); if (le !== undefined) o.loopEnd = le;
  const gain = n(c.gain, 0, 4); if (gain !== undefined) o.gain = gain;
  return o;
}

/** Paramètres envoyés au nœud pour des réglages donnés (boucle : bornes dans le son). */
export function stretchParams(s: StretchSettings, duration: number): Record<string, number | boolean> {
  const end = s.loopEnd > 0 ? Math.min(s.loopEnd, duration || s.loopEnd) : duration;
  const start = Math.min(s.loopStart, end);
  const loop = s.loop && end - start > 0.01;
  return {
    rate: s.rate,
    semitones: s.semitones,
    formantCompensation: s.formant,
    loopStart: loop ? start : 0,
    loopEnd: loop ? end : 0,
  };
}

/**
 * Lecture d'un son avec vitesse et hauteur **indépendantes** (Signalsmith Stretch, WASM) :
 * ralentir une phrase sans la rendre grave, transposer un morceau sans changer son tempo,
 * boucler un passage pour le travailler. Avec `input="#id"` (micro, sampler…), transpose
 * le son en direct (voix grave, aiguë, robot).
 *
 * Pilotage par DataProvider `control` : `{ play, position 0..1 | time s, rate, semitones,
 * formant, loop, loopStart, loopEnd, gain }`. Sortie : `output` = `master`, `none` ou `#id`.
 */
@customElement(tagName)
export class SonicStretch extends LitElement implements SonicAudioSource {
  /** URL (https, blob:, data:audio, relative) ou chemin DP portant `{ url }`. */
  @property({ type: String })
  source = "";

  /** `#id` d'une source audio (micro, sampler…) traitée en direct à la place de `source`. */
  @property({ type: String })
  input = "";

  @property({ type: Number })
  rate = 1;

  @property({ type: Number })
  semitones = 0;

  @property({ type: Boolean })
  formant = false;

  @property({ type: Boolean })
  loop = false;

  @property({ type: Number, attribute: "loop-start" })
  loopStart = 0;

  @property({ type: Number, attribute: "loop-end" })
  loopEnd = 0;

  @property({ type: Number })
  gain = 1;

  @property({ type: String })
  output = "master";

  /** DP `{ play, position, time, rate, semitones, formant, loop, loopStart, loopEnd, gain }`. */
  @property({ type: String })
  control = "";

  @property({ type: String, attribute: "out-data-provider" })
  outDataProvider = "";

  private node: StretchNode | null = null;
  private building = false;
  private outGain: GainNode | null = null;
  private route: AudioRoute | null = null;
  private inputNode: AudioNode | null = null;
  private inputTimer: ReturnType<typeof setInterval> | null = null;
  private buffer: AudioBuffer | null = null;
  private loaded: AudioBuffer | null = null;
  private time = 0;
  private playing = false;
  private wantPlay = false;
  private fromControl: Partial<StretchSettings> = {};
  private lastControl: Record<string, unknown> = {};
  private unsubs: (() => void)[] = [];
  private unsubEngine: (() => void) | null = null;
  private unsubBank: (() => void) | null = null;
  private pubTimer: ReturnType<typeof setInterval> | null = null;
  private lastPub = "";
  private state: Pick<StretchState, "status" | "error" | "duration"> = { status: "idle", error: null, duration: 0 };

  settings(): StretchSettings {
    const s = {
      rate: this.rate, semitones: this.semitones, formant: this.formant, loop: this.loop,
      loopStart: this.loopStart, loopEnd: this.loopEnd, gain: this.gain, ...this.fromControl,
    };
    return {
      rate: clamp(s.rate, 0.05, 8, 1),
      semitones: clamp(s.semitones, -36, 36, 0),
      formant: !!s.formant,
      loop: !!s.loop,
      loopStart: clamp(s.loopStart, 0, 86400, 0),
      loopEnd: clamp(s.loopEnd, 0, 86400, 0),
      gain: clamp(s.gain, 0, 4, 1),
    };
  }

  getAudioOutput(): AudioNode | null {
    return this.outGain;
  }

  getState(): StretchState {
    const d = this.state.duration;
    return {
      ...this.state,
      mode: this.live() ? "live" : this.buffer ? "buffer" : null,
      time: this.time,
      position: d > 0 ? Math.min(1, this.time / d) : 0,
      playing: this.playing,
      settings: this.settings(),
    };
  }

  /** Lance la lecture (depuis la position courante ; depuis le début si le son était fini). */
  play(): void {
    this.wantPlay = true;
    const node = this.node;
    if (!node || this.live() || !this.loaded) return;
    const d = this.state.duration;
    const from = this.time >= d - 0.01 && !this.settings().loop ? 0 : this.time;
    this.time = from;
    void node.schedule({ active: true, input: from, ...stretchParams(this.settings(), d) });
    this.playing = true;
    this.publish();
  }

  pause(): void {
    this.wantPlay = false;
    if (this.node && !this.live()) void this.node.schedule({ active: false });
    this.playing = false;
    this.publish();
  }

  /** Place la lecture à `seconds` (lecture en cours ou non). */
  seek(seconds: number): void {
    const d = this.state.duration;
    this.time = Math.min(d, Math.max(0, Number.isFinite(seconds) ? seconds : 0));
    if (this.node && this.loaded && !this.live()) void this.node.schedule({ input: this.time });
    this.publish();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.unsubEngine = AudioEngine.get().onChange(() => this.ensureOutput());
    this.pubTimer = setInterval(() => this.publish(), 66);
    this.ensureOutput();
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.unsubEngine?.();
    this.unsubBank?.();
    this.unsubEngine = this.unsubBank = null;
    if (this.pubTimer) clearInterval(this.pubTimer);
    this.pubTimer = null;
    this.stopInputWatch();
    this.detachInput();
    if (this.node) {
      void this.node.schedule({ active: false });
      try {
        this.node.disconnect();
      } catch {
        /* déjà débranché */
      }
    }
    this.node = null;
    this.loaded = null;
    this.playing = false;
    this.route?.to(null);
    this.route = null;
    this.outGain = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    if (changed.has("source")) this.loadSource();
    if (changed.has("input")) this.attachInput();
    if (changed.has("control")) this.listen();
    if (changed.has("output")) this.reconnect();
    if (["rate", "semitones", "formant", "loop", "loopStart", "loopEnd", "gain"].some((k) => changed.has(k))) this.applySettings();
  }

  render() {
    return null;
  }

  /* ---------------------------------------------------------------- */

  private live(): boolean {
    return !!this.input.trim();
  }

  private loadSource(): void {
    this.unsubBank?.();
    this.unsubBank = null;
    this.buffer = null;
    const spec = this.source.trim();
    if (!spec || this.live()) {
      if (!this.live()) this.patch({ status: "idle", error: null, duration: 0 });
      return;
    }
    const bank = SampleBank.get();
    this.patch({ status: "loading", error: null, duration: 0 });
    const check = () => {
      const err = bank.error(spec);
      if (err) return this.patch({ status: "error", error: err });
      const buf = bank.buffer(spec);
      if (buf && buf !== this.buffer) {
        this.buffer = buf;
        this.time = 0;
        this.patch({ duration: buf.duration });
        this.feed();
      }
    };
    this.unsubBank = bank.onChange(check);
    bank.request(spec);
    check();
  }

  private ensureOutput(): void {
    const engine = AudioEngine.get();
    if (!engine.context || !engine.master) return;
    if (!this.outGain) {
      this.outGain = engine.context.createGain();
      this.outGain.gain.value = this.settings().gain;
    }
    this.reconnect();
    this.buildNode();
  }

  private reconnect(): void {
    const engine = AudioEngine.get();
    if (!this.outGain || !engine.master) return;
    this.route ??= new AudioRoute(this.outGain);
    const out = (this.output || "master").trim();
    if (out === "none") this.route.to(null);
    else if (out === "master") this.route.to(engine.master);
    else {
      const el = resolveAudioElement(this, out);
      const input = isAudioSink(el) ? el.getAudioInput() : null;
      this.route.to(input ?? engine.master);
    }
  }

  private buildNode(): void {
    const ac = AudioEngine.get().context;
    if (this.node || this.building || !ac || !this.outGain) return;
    if (!this.buffer && !this.live()) return;
    this.building = true;
    if (this.state.status !== "error") this.patch({ status: "loading", error: null });
    loadStretch()
      .then((create) => create(ac))
      .then(async (node) => {
        this.building = false;
        if (!this.isConnected || !this.outGain) return;
        this.node = node;
        node.connect(this.outGain);
        await node.setUpdateInterval(0.05, (t) => this.onTime(t));
        if (this.live()) this.attachInput();
        else this.feed();
      })
      .catch((e: unknown) => {
        this.building = false;
        this.patch({ status: "error", error: e instanceof Error ? e.message : String(e) });
      });
  }

  /** Donne le son au nœud (une fois par son). */
  private feed(): void {
    const node = this.node;
    const buf = this.buffer;
    if (!buf) return;
    if (!node) return this.buildNode();
    if (this.loaded === buf) return;
    const channels: Float32Array[] = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) channels.push(new Float32Array(buf.getChannelData(c)));
    if (channels.length === 1) channels.push(new Float32Array(channels[0]));
    void (async () => {
      await node.schedule({ active: false, input: 0 });
      await node.dropBuffers();
      await node.addBuffers(channels);
      if (this.buffer !== buf || this.node !== node) return;
      this.loaded = buf;
      this.playing = false;
      this.patch({ status: "ready", error: null, duration: buf.duration });
      if (this.wantPlay) this.play();
    })().catch((e: unknown) => this.patch({ status: "error", error: e instanceof Error ? e.message : String(e) }));
  }

  private onTime(t: number): void {
    if (!Number.isFinite(t) || this.live()) return;
    const d = this.state.duration;
    this.time = Math.max(0, Math.min(d, t));
    if (this.playing && !this.settings().loop && t >= d) {
      this.wantPlay = false;
      this.playing = false;
      this.time = d;
      if (this.node) void this.node.schedule({ active: false });
    }
  }

  private attachInput(): void {
    this.detachInput();
    if (!this.live()) {
      this.stopInputWatch();
      if (this.source) this.loadSource();
      return;
    }
    const node = this.node;
    if (!node) return this.buildNode();
    const el = resolveAudioElement(this, this.input);
    const src = el && typeof (el as unknown as SonicAudioSource).getAudioOutput === "function" ? (el as unknown as SonicAudioSource).getAudioOutput() : null;
    if (!src) {
      // Source pas encore prête (micro non autorisé…) : on réessaie.
      if (!this.inputTimer) this.inputTimer = setInterval(() => this.attachInput(), 500);
      this.patch({ status: "loading", error: null, duration: 0 });
      return;
    }
    this.stopInputWatch();
    src.connect(node);
    this.inputNode = src;
    void node.schedule({ active: true, semitones: this.settings().semitones, formantCompensation: this.settings().formant });
    this.playing = true;
    this.patch({ status: "ready", error: null, duration: 0 });
  }

  private detachInput(): void {
    if (this.inputNode && this.node) {
      try {
        this.inputNode.disconnect(this.node);
      } catch {
        /* déjà débranché */
      }
    }
    this.inputNode = null;
  }

  private stopInputWatch(): void {
    if (this.inputTimer) clearInterval(this.inputTimer);
    this.inputTimer = null;
  }

  private applySettings(): void {
    const s = this.settings();
    if (this.outGain) this.outGain.gain.value = s.gain;
    if (this.node && (this.loaded || this.live())) void this.node.schedule(stretchParams(s, this.state.duration));
    this.lastPub = "";
    this.publish();
  }

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    this.lastControl = {};
    if (Object.keys(this.fromControl).length) {
      this.fromControl = {};
      this.applySettings();
    }
    if (!this.control) return;
    this.unsubs.push(
      listenDp(this.control, (v) => {
        if (!v || typeof v !== "object") return;
        const c = v as Record<string, unknown>;
        const prev = this.lastControl;
        this.lastControl = { ...c };
        const next = readStretchSettings(c);
        if (JSON.stringify(next) !== JSON.stringify(this.fromControl)) {
          this.fromControl = next;
          this.applySettings();
        }
        // Commandes : seulement quand leur valeur change (le DP garde ses clés).
        const t = n(c.time, 0, 86400);
        const pos = n(c.position, 0, 1);
        if (t !== n(prev.time, 0, 86400)) {
          if (t !== undefined) this.seek(t);
        } else if (pos !== n(prev.position, 0, 1)) {
          if (pos !== undefined) this.seek(pos * this.state.duration);
        }
        const play = flag(c.play);
        if (play !== flag(prev.play)) {
          if (play === true) this.play();
          else if (play === false) this.pause();
        }
      }),
    );
  }

  private patch(p: Partial<StretchState>): void {
    this.state = { ...this.state, ...p } as typeof this.state;
    this.lastPub = "";
    this.publish();
  }

  private publish(): void {
    const out = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
    if (!out) return;
    const s = this.getState();
    const sig = `${s.status}|${s.error}|${s.duration}|${s.time.toFixed(2)}|${s.playing}|${JSON.stringify(s.settings)}|${s.mode}`;
    if (sig === this.lastPub) return;
    this.lastPub = sig;
    set(out, s);
  }
}

const clamp = (v: number, min: number, max: number, d: number) => (Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d);

export default SonicStretch;
