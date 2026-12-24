import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine, AudioRoute, resolveAudioElement } from "../../../shared/audio/engine";
import { isAudioSink, type SonicAudioSource } from "../../../shared/audio/contracts";
import { listenDp } from "../../../shared/audio/dp";
import { nodeOf } from "../../interactive";
import { readRack, toGraph, type Rack } from "./core";
import { macroValue, type Macro } from "./macro";
import "../patch";

export type ModularState = {
  status: "idle" | "ready" | "error" | "unsupported";
  error: string | null;
  modules: number;
  cables: number;
  playing: boolean;
};

const SCOPE = 64;

/**
 * Synthé modulaire : jusqu'à 96 modules élémentaires (VCO, VCF, VCA, ADSR, S&H, horloges, logique…) reliés par
 * des câbles, calculés échantillon par échantillon dans un seul processeur audio. Le patch vient du
 * DataProvider `rack` ; le changer (câble, module, potard) ne coupe jamais le son, et les boucles sont permises.
 */
@customElement("sonic-modular")
export class SonicModular extends LitElement implements SonicAudioSource {
  static styles = css`
    :host { display: none; }
  `;

  /** DataProvider du patch `{modules, cables, playing}`. */
  @property({ type: String }) rack = "";
  /** `master` (défaut), `none` ou `#id` d'un composant qui reçoit du son. */
  @property({ type: String }) output = "master";
  @property({ type: Number }) gain = 0.8;
  /** DataProvider où publier l'image à distance (`share` d'un `sonic-p2p`) : circuit d'image et tensions, ~20 fois par seconde. */
  @property({ type: String }) cast = "";
  /** Images reçues d'un autre `sonic-modular` (`<id>Peers` d'un `sonic-p2p`) : pas de son, `rack` ignoré. */
  @property({ type: String }) remote = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  private patch: Rack = readRack(null);
  private node: AudioWorkletNode | null = null;
  private out: GainNode | null = null;
  private route: AudioRoute | null = null;
  private stop: (() => void) | null = null;
  private unsubscribe: (() => void) | null = null;
  private wired = "";
  private params = "";
  private error: string | null = null;
  /** Numéro du dernier circuit envoyé et du dernier que le processeur dit jouer. */
  private sent = 0;
  private heard = 0;
  private watch: ReturnType<typeof setTimeout> | null = null;
  private restarts = 0;
  private lastState = "";
  private tensions = new Map<string, Float32Array>();
  /** Potard tenu, pas encore dans le patch. */
  private held = new Map<string, number[]>();
  /** Écrans de façade à remplir par `sonic-modular-screen` (modules d'image visibles). */
  readonly faces = new Map<string, HTMLCanvasElement>();
  /** Macro bougée (geste, MIDI) ; appelé aussi quand `picking` ou `focus` change. */
  readonly onMacro = new Set<(moved: Macro | null) => void>();
  /** Choix d'un potard en cours : le prochain touché dans le rack est donné ici. */
  picking: ((id: string, index: number) => void) | null = null;
  /** Macro ouverte : ses potards sont marqués dans le rack. */
  focused = "";
  /** Macros bougées, pas encore dans le patch. */
  private moved = new Map<string, number>();
  private casting: { last: number; full: number; n: number; key: string; timer: ReturnType<typeof setInterval> | null } = { last: 0, full: 0, n: 0, key: "", timer: null };
  /** Tensions reçues à distance : glissent de l'une à l'autre entre deux messages. */
  private glide: { from: Map<string, number[]>; to: Map<string, number[]>; at: number; gap: number; n: number } | null = null;
  private traces = new Map<string, Float32Array>();
  /** Appelé à chaque relevé des écrans (~25 fois par seconde). */
  readonly onTraces = new Set<() => void>();

  connectedCallback(): void {
    super.connectedCallback();
    this.bind();
    this.startCast();
    this.unsubscribe = AudioEngine.get().onChange(() => this.ensure());
    this.ensure();
  }

  disconnectedCallback(): void {
    this.stop?.();
    this.stop = null;
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.drop();
    if (this.casting.timer) clearInterval(this.casting.timer);
    this.casting.timer = null;
    this.out?.disconnect();
    this.out = this.route = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>): void {
    if ((changed.has("rack") && changed.get("rack") !== undefined) || (changed.has("remote") && changed.get("remote") !== undefined)) {
      if (this.remote) this.drop();
      this.bind();
      this.ensure();
    }
    if (changed.has("cast")) this.startCast();
    if (changed.has("output")) this.connectOutput();
    if (changed.has("gain") && this.out) this.out.gain.setTargetAtTime(this.level(), this.out.context.currentTime, 0.02);
  }

  getAudioOutput(): AudioNode | null {
    return this.out;
  }

  /** Trace d'écran d'un module (64 points), null sans son. */
  trace(id: string): Float32Array | null {
    return this.traces.get(id) ?? null;
  }

  /** Règle un potard sans attendre le DataProvider (geste en cours). `index` : rang du potard. */
  turn(id: string, index: number, value: number): void {
    this.node?.port.postMessage({ k: "param", id, i: index, v: value });
    this.params = "";
    const m = this.patch.modules.find((x) => x.id === id);
    if (m?.def.image) this.held.set(id, (this.held.get(id) ?? m.p).map((v, i) => (i === index ? value : v)));
  }

  /** Bouge une macro (0..1) : ses potards suivent tout de suite ; l'enregistrer dans le patch revient à l'appelant. */
  moveMacro(id: string, v: number): void {
    const x = this.patch.macros.find((m) => m.id === id);
    if (!x) return;
    x.v = Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000;
    this.moved.set(id, x.v);
    this.applyMacro(x);
    for (const f of this.onMacro) f(x);
  }

  private applyMacro(x: Macro): void {
    for (const m of this.patch.modules)
      m.by.forEach((b, i) => {
        if (b?.x !== x) return;
        const n = macroValue(x, b.t, m.def.knobs[i], m.base[i]);
        if (n === m.p[i]) return;
        m.p[i] = n;
        if (!m.def.image) this.node?.port.postMessage({ k: "param", id: m.id, i, v: n });
        this.params = "";
      });
  }

  /** Prévient rack et macros d'un changement de choix ou de macro ouverte. */
  mark(focused: string, picking: ((id: string, index: number) => void) | null): void {
    this.focused = focused;
    this.picking = picking;
    for (const f of this.onMacro) f(null);
  }

  /** Patch lu (nouvel objet à chaque changement). */
  getRack(): Rack {
    return this.patch;
  }

  /** Réglages d'un module d'image, potard tenu compris. */
  knobs(id: string): number[] | null {
    return this.held.get(id) ?? null;
  }

  /** Tensions reçues par un module d'image. */
  tension(id: string): ArrayLike<number> {
    const g = this.glide;
    if (g) {
      const b = g.to.get(id);
      const a = g.from.get(id);
      if (!b || !a) return b ?? [];
      const t = Math.min(1, (performance.now() - g.at) / g.gap);
      return b.map((v, i) => (a[i] ?? v) + (v - (a[i] ?? v)) * t);
    }
    return this.tensions.get(id) ?? [];
  }

  /** Tensions rendues par le module EYE. */
  sense(id: string, values: number[]): void {
    this.node?.port.postMessage({ k: "sense", id, v: values });
  }

  getState(): ModularState {
    const engine = AudioEngine.get();
    return {
      status: !engine.supported ? "unsupported" : this.error ? "error" : this.node ? "ready" : "idle",
      error: engine.supported ? this.error : "WebAudio indisponible dans ce navigateur",
      modules: this.patch.modules.length,
      cables: this.patch.cables.length,
      playing: this.patch.playing,
    };
  }

  private level(): number {
    return Number.isFinite(this.gain) ? Math.min(2, Math.max(0, this.gain)) : 0.8;
  }

  private bind(): void {
    this.stop?.();
    this.stop = null;
    this.glide = null;
    if (this.remote.trim()) {
      this.stop = listenDp(this.remote.trim(), (v) => this.receive(v));
      return;
    }
    if (!this.rack.trim()) return;
    this.stop = listenDp(this.rack.trim(), (v) => {
      this.patch = readRack(v);
      this.held.clear();
      // geste en cours : le patch relu ne ramène pas la macro en arrière
      for (const [id, v] of this.moved) {
        const x = this.patch.macros.find((m) => m.id === id);
        if (!x || x.v === v) this.moved.delete(id);
        else {
          x.v = v;
          this.applyMacro(x);
        }
      }
      this.push();
    });
  }

  /* ---------------------------------------------------------------- */
  /* Image à distance                                                  */
  /* ---------------------------------------------------------------- */

  private startCast(): void {
    if (this.casting.timer) clearInterval(this.casting.timer);
    this.casting.timer = this.cast.trim() && this.isConnected ? setInterval(() => this.emit(), 500) : null;
  }

  /** Publie tensions et réglages ; le circuit d'image quand il change, puis toutes les deux secondes (nouvel écran, message perdu). */
  private emit(): void {
    const out = this.cast.trim();
    const now = performance.now();
    const c = this.casting;
    if (!out || now - c.last < 48) return;
    c.last = now;
    const { modules, cables } = this.patch;
    const image = new Set(modules.filter((m) => m.def.image).map((m) => m.id));
    const near = cables.filter((x) => image.has(nodeOf(x.to)));
    const feeds = new Set(near.map((x) => nodeOf(x.from)));
    const rack = { modules: modules.filter((m) => image.has(m.id) || feeds.has(m.id)).map((m) => ({ id: m.id, type: m.def.type })), cables: near };
    const key = JSON.stringify(rack);
    if (key !== c.key) {
      c.key = key;
      c.n++;
      c.full = now;
    }
    // un message peut en remplacer un autre avant l'envoi : le circuit reste joint un moment
    const full = now - c.full < 600;
    if (now - c.full > 2500) c.full = now;
    const cv: Record<string, number[]> = {};
    const k: Record<string, number[]> = {};
    for (const m of modules) {
      if (!m.def.image) continue;
      const t = this.tensions.get(m.id);
      if (t) cv[m.id] = Array.from(t, (v) => Math.round(v * 1000) / 1000);
      k[m.id] = this.held.get(m.id) ?? m.p;
    }
    set(out, { n: c.n, cv, k, ...(full ? { rack } : {}) });
  }

  private receive(peers: unknown): void {
    type Cast = { n: number; cv: Record<string, number[]>; k: Record<string, number[]>; rack?: unknown };
    const all = peers && typeof peers === "object" ? (Object.values(peers) as Cast[]) : [];
    const d = all.find((x) => x && typeof x === "object" && x.cv && x.k);
    if (!d) return;
    if (d.rack && d.n !== this.glide?.n) {
      this.patch = readRack(d.rack);
      this.held.clear();
      this.glide = { from: new Map(), to: new Map(), at: 0, gap: 50, n: d.n };
      this.publish();
    }
    const g = this.glide;
    if (!g || g.n !== d.n) return;
    const nums = (o: Record<string, number[]>) => new Map(Object.entries(o).filter(([, v]) => Array.isArray(v) && v.every(Number.isFinite)));
    const now = performance.now();
    const from = new Map([...g.to.keys()].map((id) => [id, Array.from(this.tension(id))]));
    const gap = Math.min(250, Math.max(30, now - g.at));
    this.glide = { from, to: nums(d.cv), at: now, gap: g.at ? g.gap + (gap - g.gap) * 0.2 : 50, n: d.n };
    for (const m of this.patch.modules) {
      const k = d.k[m.id];
      if (m.def.image && Array.isArray(k)) m.def.knobs.forEach((x, i) => Number.isFinite(k[i]) && (m.p[i] = Math.min(x.max, Math.max(x.min, k[i]))));
    }
  }

  private ensure(): void {
    if (this.remote.trim()) return this.publish();
    const engine = AudioEngine.get();
    const ac = engine.context;
    if (this.node || !this.isConnected || !ac || !engine.master) return this.publish();
    const ws = engine.workletState;
    if (ws === "idle" || ws === "loading") {
      void engine.loadWorklets().then(() => this.ensure());
      return this.publish();
    }
    try {
      if (ws === "failed") throw new Error(engine.workletError ?? "AudioWorklet indisponible");
      this.node = new AudioWorkletNode(ac, "cs-modular", {
        numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2],
        processorOptions: { graph: { ...toGraph(this.patch), n: ++this.sent } },
      });
      this.error = null;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return this.publish();
    }
    this.node.onprocessorerror = () => {
      this.drop();
      if (this.restarts++ < 5) return this.ensure();
      this.error = "le processeur audio s'est arrêté";
      this.publish();
    };
    this.node.port.onmessage = (e: MessageEvent<{ ids: string[]; data: Float32Array; cv?: Float32Array; n?: number }>) => {
      const cv = e.data.cv;
      if (cv) {
        this.tensions = new Map(e.data.ids.map((id, i) => [id, cv.subarray(i * 4, i * 4 + 4)]));
        this.emit();
        return;
      }
      this.heard = e.data.n ?? this.sent;
      if (this.heard === this.sent) this.restarts = 0;
      this.traces = new Map(e.data.ids.map((id, i) => [id, e.data.data.subarray(i * SCOPE, (i + 1) * SCOPE)]));
      for (const f of this.onTraces) f();
    };
    if (!this.out || this.out.context !== ac) {
      this.out = ac.createGain();
      this.out.gain.value = this.level();
      this.route = new AudioRoute(this.out);
      this.connectOutput();
    }
    this.node.connect(this.out);
    this.wired = this.params = "";
    this.push();
  }

  /** Arrête le processeur : débranché, il n'est plus calculé, même s'il ne lit plus ses messages. */
  private drop(): void {
    if (this.watch) clearTimeout(this.watch);
    this.watch = null;
    if (!this.node) return;
    this.node.port.onmessage = this.node.onprocessorerror = null;
    this.node.port.postMessage("stop");
    this.node.disconnect();
    this.node = null;
  }

  /**
   * Un processeur en retard sur le temps réel peut ne plus lire ses messages et jouer l'ancien circuit sans fin.
   * Sans accusé de réception après deux secondes de son, il est remplacé par un neuf qui démarre sur le circuit voulu.
   */
  private expect(): void {
    if (this.watch) clearTimeout(this.watch);
    const ac = this.node?.context;
    const from = ac?.currentTime ?? 0;
    this.watch = setTimeout(() => {
      this.watch = null;
      if (!this.node || this.heard === this.sent) return;
      const running = ac?.state === "running" && ac.currentTime > from + 0.5;
      if (!running || !this.patch.playing) return this.patch.playing ? this.expect() : undefined;
      if (this.restarts >= 5) return;
      this.restarts++;
      this.drop();
      this.ensure();
    }, 2000);
  }

  private connectOutput(): void {
    const master = AudioEngine.get().master;
    if (!this.route || !master) return;
    const ref = (this.output || "master").trim();
    const el = ref === "master" || ref === "none" ? null : resolveAudioElement(this, ref);
    this.route.to(ref === "none" ? null : ((isAudioSink(el) ? el.getAudioInput() : null) ?? master));
  }

  /** Envoie au processeur ce qui a changé : seulement les potards, ou tout le graphe. */
  private push(): void {
    const port = this.node?.port;
    if (port) {
      const g = toGraph(this.patch);
      const wired = JSON.stringify([g.mods.map((m) => [m.id, m.t, m.v]), g.cab]);
      const params = JSON.stringify(g.mods.map((m) => m.p));
      if (wired !== this.wired || params !== this.params) {
        port.postMessage({ ...g, n: ++this.sent });
        this.expect();
      }
      port.postMessage({ k: "play", v: this.patch.playing });
      this.wired = wired;
      this.params = params;
    }
    this.publish();
  }

  private publish(): void {
    const out = (this.outDataProvider || (this.id ? `${this.id}State` : "")).trim();
    const state = this.getState();
    const json = JSON.stringify(state);
    if (!out || json === this.lastState) return;
    this.lastState = json;
    queueMicrotask(() => set(out, state));
  }

  render() {
    return html``;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular": SonicModular;
  }
}
