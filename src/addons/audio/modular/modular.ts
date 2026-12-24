import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine, AudioRoute, resolveAudioElement } from "../../../shared/audio/engine";
import { isAudioSink, type SonicAudioSource } from "../../../shared/audio/contracts";
import { listenDp } from "../../../shared/audio/dp";
import { readRack, toGraph, type Rack } from "./core";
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
  private lastState = "";
  private tensions = new Map<string, Float32Array>();
  /** Potard tenu, pas encore dans le patch. */
  private held = new Map<string, number[]>();
  /** Écrans de façade à remplir par `sonic-modular-screen` (modules d'image visibles). */
  readonly faces = new Map<string, HTMLCanvasElement>();
  private traces = new Map<string, Float32Array>();
  /** Appelé à chaque relevé des écrans (~25 fois par seconde). */
  readonly onTraces = new Set<() => void>();

  connectedCallback(): void {
    super.connectedCallback();
    this.bind();
    this.unsubscribe = AudioEngine.get().onChange(() => this.ensure());
    this.ensure();
  }

  disconnectedCallback(): void {
    this.stop?.();
    this.stop = null;
    this.unsubscribe?.();
    this.unsubscribe = null;
    this.node?.port.postMessage("stop");
    this.node?.disconnect();
    this.out?.disconnect();
    this.node = this.out = this.route = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("rack") && changed.get("rack") !== undefined) this.bind();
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
    if (!this.rack.trim()) return;
    this.stop = listenDp(this.rack.trim(), (v) => {
      this.patch = readRack(v);
      this.held.clear();
      this.push();
    });
  }

  private ensure(): void {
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
      this.node = new AudioWorkletNode(ac, "cs-modular", { numberOfInputs: 0, numberOfOutputs: 1, outputChannelCount: [2] });
      this.error = null;
    } catch (e) {
      this.error = e instanceof Error ? e.message : String(e);
      return this.publish();
    }
    this.node.onprocessorerror = () => {
      this.error = "le processeur audio s'est arrêté";
      this.publish();
    };
    this.node.port.onmessage = (e: MessageEvent<{ ids: string[]; data: Float32Array; cv?: Float32Array }>) => {
      const cv = e.data.cv;
      if (cv) {
        this.tensions = new Map(e.data.ids.map((id, i) => [id, cv.subarray(i * 4, i * 4 + 4)]));
        return;
      }
      this.traces = new Map(e.data.ids.map((id, i) => [id, e.data.data.subarray(i * SCOPE, (i + 1) * SCOPE)]));
      for (const f of this.onTraces) f();
    };
    this.out = ac.createGain();
    this.out.gain.value = this.level();
    this.node.connect(this.out);
    this.route = new AudioRoute(this.out);
    this.connectOutput();
    this.wired = this.params = "";
    this.push();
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
      if (wired !== this.wired || params !== this.params) port.postMessage(g);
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
