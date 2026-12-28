import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { resolveAudioElement } from "../../../shared/audio/engine";
import { dispatch } from "../../interactive";
import { SonicMic } from "../mic";
import { SonicMidi } from "../midi";
import type { MidiMessage } from "../midi/core";
import type { RackModule, RackPorts } from "./core";
import { machine, MACHINES, paramOf, type MachineParam } from "./elektron";
import { SonicModular } from "./modular";
import { Words } from "./words";

const OUT = ["nout", "cout", "bout", "pout", "kout"];
const IN = ["nin", "cin", "bin", "kin", "clock"];

/**
 * Branchements du module choisi dans un `sonic-modular` : appareil MIDI, machine Elektron, piste et réglage, source
 * audio, horloge suivie. Vide quand le module choisi n'en a pas. Envoie `ports` (choix d'appareils) et `knobs`
 * `{id, p}` (plusieurs potards) au store `target`.
 */
@customElement("sonic-modular-ports")
export class SonicModularPorts extends LitElement {
  static styles = css`
    :host { display: block; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; padding: 0 10px 8px; color: var(--sc-base-content, #eee); }
    sonic-menu { display: block; max-height: 46svh; overflow: auto; }
    .note { font-size: 11px; padding: 6px 10px; opacity: 0.75; }
    a { color: inherit; }
    .level { width: 60px; height: 8px; border-radius: 4px; overflow: hidden; background: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .level i { display: block; height: 100%; background: var(--sc-primary, #ff7a45); }
    .state { font-size: 13px; }
  `;

  /** `#id` du `sonic-modular`. */
  @property({ type: String }) engine = "";
  /** `#id` du `sonic-midi`. */
  @property({ type: String }) midi = "";
  /** `#id` du `sonic-mic`. */
  @property({ type: String }) mic = "";
  /** Store qui reçoit `ports` et `knobs`. */
  @property({ type: String }) target = "";
  /** DataProvider où écrire les messages à montrer `{text, status}`. */
  @property({ type: String, attribute: "notice-provider" }) notice = "";

  /** DataProvider des textes traduits `{"texte français": "traduction"}` ; absent = français. */
  @property({ type: String }) words = "";

  @state() private learning = "";

  private readonly tr = new Words(this).t;

  private timer: ReturnType<typeof setInterval> | null = null;
  private source: SonicModular | null = null;
  private port: SonicMidi | null = null;
  private input: SonicMic | null = null;
  private drawn = "";
  private told = "";
  /** Audio demandé pendant cette visite. */
  private asked = false;

  connectedCallback(): void {
    super.connectedCallback();
    this.timer = setInterval(() => this.look(), 120);
  }

  disconnectedCallback(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.port?.onInput.delete(this.onMidi);
    this.source = this.port = this.input = null;
    super.disconnectedCallback();
  }

  /** Suit moteur, appareils et module choisi ; redessine si quelque chose a changé. */
  private look(): void {
    const get = (ref: string) => (ref ? resolveAudioElement(this, ref) : null);
    const [a, b, c] = [get(this.engine), get(this.midi), get(this.mic)];
    this.source = a instanceof SonicModular ? a : null;
    this.input = c instanceof SonicMic ? c : null;
    const port = b instanceof SonicMidi ? b : null;
    if (port !== this.port) {
      this.port?.onInput.delete(this.onMidi);
      this.port = port;
      port?.onInput.add(this.onMidi);
    }
    const rack = this.source?.getRack();
    if (!rack) return;
    const { ports, modules } = rack;
    const has = (list: string[]) => modules.some((m) => list.includes(m.def.type));
    if (port) {
      if (port.input !== ports.in) port.input = ports.in;
      if (port.output !== ports.out) port.output = ports.out;
      // un module MIDI dans le patch : l'accès s'ouvre au premier geste
      if (!port.active && !port.autostart && (ports.sync || has(OUT) || has(IN.slice(0, 4)))) port.autostart = true;
    }
    if (this.input) {
      if (this.input.deviceId !== ports.mic) this.input.deviceId = ports.mic;
      if (!this.input.channels) this.input.channels = 16;
      // le micro ne reste ouvert que si un module l'écoute
      const s = this.input.getState();
      if (!has(["ain"]) && this.asked) {
        this.asked = false;
        this.input.stop();
      }
      if (this.asked && s.error && s.error !== this.told) this.say(s.error[0].toUpperCase() + s.error.slice(1), "error");
      this.told = s.error ?? "";
    }
    const m = this.chosen();
    if (this.learning && m?.id !== this.learning) this.learning = "";
    const midi = port?.getState();
    const mic = this.input?.getState();
    const clock = midi?.clock;
    const key = JSON.stringify([
      m && [m.id, m.def.type, m.base], ports, midi && [midi.status, midi.inputs, midi.outputs, clock?.running, Math.round(clock?.bpm ?? 0)],
      m?.def.type === "ain" && mic && [mic.status, mic.deviceId, mic.devices, Math.round(mic.peak * 20)],
    ]);
    if (key === this.drawn) return;
    this.drawn = key;
    this.requestUpdate();
  }

  private chosen(): RackModule | null {
    const rack = this.source?.getRack();
    const m = rack?.modules.find((x) => x.id === rack.selected);
    return m && (m.def.family === "io" || m.def.type === "clock") ? m : null;
  }

  private onMidi = (m: MidiMessage): void => {
    if (!this.learning || m.kind !== "cc") return;
    this.turn(this.learning, { ch: m.ch, cc: m.cc });
    this.learning = "";
  };

  private turn(id: string, p: Record<string, number>): void {
    if (this.target) dispatch(this.target, { type: "knobs", payload: { id, p } });
  }

  private choose(change: Partial<RackPorts>): void {
    const now = this.source?.getRack().ports;
    if (now && this.target) dispatch(this.target, { type: "ports", payload: { ...now, ...change } });
  }

  private say(text: string, status = "info"): void {
    if (this.notice) set(this.notice, { text, status, n: Date.now() });
  }

  /* ---------------------------------------------------------------- */
  /* Dessin                                                            */
  /* ---------------------------------------------------------------- */

  private pop(id: string, label: string, items: { text: string; on?: boolean; pick: () => void }[], note: unknown = nothing) {
    return html`<sonic-pop placement="bottom" id=${id}>
      <sonic-button size="xs" variant="outline">${label}<sonic-icon slot="suffix" library="iconoir" name="nav-arrow-down"></sonic-icon></sonic-button>
      <div slot="content"><sonic-menu direction="column" align="left" size="sm">${items.map((x) => html`<sonic-menu-item ?active=${!!x.on} @click=${x.pick}>${x.text}</sonic-menu-item>`)}</sonic-menu>${note}</div>
    </sonic-pop>`;
  }

  /** Choix de l'appareil, ou bouton qui ouvre l'accès au MIDI. */
  private device(side: "in" | "out") {
    const port = this.port;
    const s = port?.getState();
    if (!port || !s) return nothing;
    if (s.status === "unsupported") return html`<span class="state">${this.tr("Ce navigateur ne gère pas le MIDI. Essaie Chrome, Edge ou Firefox.")}</span>`;
    if (s.status !== "ready") return html`<sonic-button id="ouvrirMidi" size="xs" type="primary" @click=${() => port.start()}>${s.status === "requesting" ? this.tr("Connexion…") : s.status === "denied" ? this.tr("MIDI refusé : réessayer") : this.tr("Activer le MIDI")}</sonic-button>`;
    const list = side === "in" ? s.inputs : s.outputs;
    if (!list.length) return html`<span class="state">${this.tr("Aucun appareil MIDI branché.")}</span>`;
    const now = this.source!.getRack().ports[side];
    const found = list.find((p) => p.name === now);
    const all = side === "in" ? this.tr("Tous les appareils") : this.tr("Vers tous les appareils");
    return this.pop(side === "in" ? "entree" : "sortie", now === "all" ? all : (found?.name ?? `${now} ${this.tr("(débranché)")}`), [
      { text: all, on: now === "all", pick: () => this.choose({ [side]: "all" }) },
      ...list.map((p) => ({ text: p.name, on: p === found, pick: () => this.choose({ [side]: p.name }) })),
    ]);
  }

  private preset(m: RackModule) {
    const val = (id: string) => m.base[m.def.knobs.findIndex((k) => k.id === id)] ?? 0;
    const dev = val("dev");
    const mac = machine(dev);
    const credit = html`<div class="note">${this.tr("Réglages")} : <a href="https://midi.guide" target="_blank" rel="noopener">midi.guide</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></div>`;
    const menu = this.pop("machine", mac?.name ?? "Machine", [
      { text: this.tr("Autre machine"), on: !mac, pick: () => this.turn(m.id, m.def.type === "cout" ? { dev: 0, sec: 0, msb: -1 } : { dev: 0 }) },
      ...MACHINES.map((text, i) => ({ text, on: i + 1 === dev, pick: () => this.turn(m.id, { dev: i + 1, ...(m.def.type === "cout" ? { ...values(machine(i + 1)!.sections[0].params[0]), sec: 0 } : {}) }) })),
    ], credit);
    if (!mac) return menu;
    const ch = val("ch");
    const track = this.pop("piste", ch <= mac.tracks ? this.tr("Piste %", ch) : this.tr("Canal %", ch), Array.from({ length: mac.tracks }, (_, i) => ({ text: this.tr("Piste %", i + 1), on: ch === i + 1, pick: () => this.turn(m.id, { ch: i + 1 }) })));
    if (m.def.type !== "cout") return [menu, track];
    const s = mac.sections[val("sec")] ?? mac.sections[0];
    const p = paramOf(m);
    return [
      menu, mac.tracks > 1 ? track : nothing,
      this.pop("section", s.name, mac.sections.map((x, i) => ({ text: x.name, on: x === s, pick: () => this.turn(m.id, { sec: i, ...values(x.params[0]), ...(x.channel ? { ch: x.channel + 1 } : {}) }) }))),
      this.pop("reglage", p?.name ?? `CC ${val("cc")}`, s.params.map((x) => ({ text: x.name, on: x === p, pick: () => this.turn(m.id, values(x)) }))),
    ];
  }

  private audio() {
    const mic = this.input;
    const s = mic?.getState();
    if (!mic || !s) return nothing;
    const open = (): void => {
      this.asked = true;
      mic.start();
    };
    if (s.status !== "ready")
      return html`<sonic-button id="ouvrirAudio" size="xs" type="primary" @click=${() => {
        this.say(this.tr("Mets un casque : un micro près des haut-parleurs peut siffler."));
        open();
      }}>${s.status === "requesting" ? this.tr("Connexion…") : s.status === "denied" ? this.tr("Audio refusé : réessayer") : this.tr("Activer l’entrée audio")}</sonic-button>`;
    const now = s.devices.find((d) => d.id === s.deviceId);
    return html`${this.pop("source", now?.label ?? this.tr("Entrée audio"), s.devices.map((d) => ({ text: d.label, on: d === now, pick: () => (this.choose({ mic: d.id }), open()) })))}
      <span class="level" role="meter" aria-label=${this.tr("Niveau")} aria-valuemin="0" aria-valuemax="1" aria-valuenow=${s.peak}><i style=${`width:${Math.min(100, Math.round(s.peak * 20) * 5)}%`}></i></span>
      <sonic-button size="xs" variant="ghost" @click=${() => mic.stop()}>${this.tr("Couper")}</sonic-button>`;
  }

  private clock(m: RackModule) {
    const s = this.port?.getState();
    const { sync } = this.source!.getRack().ports;
    const c = s?.clock;
    const text = c?.bpm ? `${Math.round(c.bpm)} BPM${c.running ? "" : this.tr(", à l’arrêt")}` : this.tr("En attente de l’horloge");
    return html`${m.def.type === "clock" ? html`<sonic-button id="suivre" size="xs" variant=${sync ? "default" : "outline"} type=${sync ? "primary" : "default"} @click=${() => {
        this.choose({ sync: !sync });
        if (!sync) this.port?.start();
      }}>${this.tr("Suivre l’horloge MIDI")}</sonic-button>` : nothing}
      ${sync || m.def.type === "kin" ? html`${this.device("in")}${s?.status === "ready" && s.inputs.length ? html`<span class="state">${text}</span>` : nothing}` : nothing}`;
  }

  render() {
    const m = this.chosen();
    if (!m) return nothing;
    const t = m.def.type;
    return html`<div class="bar">${
      t === "ain" ? this.audio()
      : t === "clock" || t === "kin" ? this.clock(m)
      : OUT.includes(t) ? [t === "nout" || t === "cout" ? this.preset(m) : nothing, this.device("out")]
      : [this.device("in"), t === "cin" && this.port?.getState().status === "ready" ? html`<sonic-button id="apprendre" size="xs" variant="outline" type=${this.learning ? "primary" : "default"} @click=${() => (this.learning = this.learning ? "" : m.id)}>${this.learning ? this.tr("Bouge un contrôle…") : this.tr("Apprendre")}</sonic-button>` : nothing]
    }</div>`;
  }
}

/** Potards de CC OUT pour un réglage de machine. */
const values = (p: MachineParam): Record<string, number> => ({ cc: p.cc, msb: p.msb, min: p.min, max: p.max, bi: p.centered ? 1 : 0 });

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular-ports": SonicModularPorts;
  }
}
