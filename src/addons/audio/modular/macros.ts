import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { resolveAudioElement } from "../../../shared/audio/engine";
import { dispatch } from "../../interactive";
import { SonicMidi } from "../midi";
import type { MidiMessage } from "../midi/core";
import { DEF, aim, formatKnob, fromTurn, toTurn } from "./defs";
import { curve, CURVES, ENDS, macroName, MAX_MACROS, MAX_TARGETS, midiName, type Macro, type MacroTarget } from "./macro";
import { SonicModular } from "./modular";
import { Words } from "./words";

/** Course complète d'un potard (px). */

/**
 * Macros d'un `sonic-modular` : une rangée de potards qui règlent chacun plusieurs potards du rack (minimum, maximum
 * et courbe par réglage) et suivent n'importe quel contrôle MIDI appris. `focus` : une seule macro à la fois, en grand,
 * avec ce qu'elle donne à chaque bout ; à ouvrir au moment de modeler le son, dans un menu ou une modale. Envoie `macros` (liste complète) au store `target`.
 */
@customElement("sonic-modular-macros")
export class SonicModularMacros extends LitElement {
  static styles = css`
    :host { display: block; color: var(--sc-base-content, #eee); --edge: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(36px, 1fr)); max-width: 760px; }
    .cell { display: flex; flex-direction: column; align-items: center; min-width: 0; }
    .knob { cursor: grab; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; padding: 3px 2px 0; }
    .knob svg { width: 32px; height: 32px; display: block; touch-action: none; }
    button { all: unset; box-sizing: border-box; cursor: pointer; }
    button:focus-visible, .knob:focus-visible { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: -2px; border-radius: 4px; }
    button[disabled] { opacity: 0.4; cursor: default; }
    .name { width: 100%; height: 26px; line-height: 24px; text-align: center; font-size: calc(10px * var(--sonic-text-scale, 1)); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 1px; border-bottom: 2px solid transparent; }
    .cell.on .name { border-color: var(--sc-primary, #ff7a45); font-weight: 700; }
    .track { fill: none; stroke: var(--edge); stroke-width: 3; }
    .arc { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 3; }
    .cap { fill: color-mix(in srgb, var(--sc-base-content, #eee) 22%, var(--sc-base, #111)); }
    .hand { stroke: var(--sc-base-content, #eee); stroke-width: 2.2; stroke-linecap: round; }
    .edit { border-top: 1px solid var(--edge); padding: 6px 10px 8px; max-height: 34svh; overflow: auto; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
    .bar strong { flex: 1 1 60px; font-size: calc(13px * var(--sonic-text-scale, 1)); }
    .row { display: grid; grid-template-columns: minmax(0, 1fr) 52px 52px 60px 44px 30px; align-items: center; gap: 2px; margin-top: 4px; font-size: calc(11px * var(--sonic-text-scale, 1)); text-align: center; }
    .row > span:first-child { text-align: left; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 700; }
    .row .knob { display: flex; flex-direction: column; align-items: center; padding: 0; }
    .row .knob svg { width: 26px; height: 26px; }
    .row .knob span { font-size: calc(10px * var(--sonic-text-scale, 1)); white-space: nowrap; }
    .shape { display: block; width: 52px; height: 34px; border: 1px solid var(--edge); border-radius: 4px; }
    .shape svg { width: 100%; height: 100%; display: block; }
    .shape path { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 1.8; }
    .shape circle { fill: var(--sc-base-content, #eee); }
    .one { padding: 10px 12px 8px; }
    .chips { display: flex; flex-wrap: wrap; gap: 4px; }
    .big { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 10px; margin: 8px 0 4px; font-size: calc(14px * var(--sonic-text-scale, 1)); }
    .big > span:first-child { text-align: right; }
    .big .knob { touch-action: none; padding: 0; }
    .big .knob svg { width: min(38vw, 150px); height: auto; aspect-ratio: 1; }
    .big .track, .big .arc { stroke-width: 2; }
    .foot { display: flex; justify-content: space-between; gap: 6px; }
    .x { height: 34px; font-size: 18px; line-height: 34px; text-align: center; }
  `;

  /** `#id` du `sonic-modular`. */
  @property({ type: String }) engine = "";
  /** `#id` du `sonic-midi` ; sans lui, pas de contrôle MIDI. */
  @property({ type: String }) midi = "";
  /** Store qui reçoit `macros`. */
  @property({ type: String }) target = "";
  /** DataProvider où écrire les messages à montrer `{text, status}`. */
  @property({ type: String, attribute: "notice-provider" }) notice = "";

  /** DataProvider des textes traduits `{"texte français": "traduction"}` ; absent = français. */
  @property({ type: String }) words = "";

  /** Une macro à la fois, en grand. */
  @property({ type: Boolean, attribute: "focus" }) single = false;

  @state() private chosen = "";
  @state() private open = "";
  @state() private learning = false;
  @state() private picking = false;

  private readonly tr = new Words(this).t;
  private source: SonicModular | null = null;
  private input: SonicMidi | null = null;
  private raf = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private rack: unknown = null;
  private off: (() => void) | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.raf = requestAnimationFrame(this.look);
  }

  disconnectedCallback(): void {
    cancelAnimationFrame(this.raf);
    this.source?.mark("", null);
    this.source?.onMacro.delete(this.onMacro);
    this.input?.onInput.delete(this.onMidi);
    this.source = this.input = null;
    this.off?.();
    if (this.timer) this.save();
    super.disconnectedCallback();
  }

  /** Suit le patch du moteur : une comparaison par image. */
  private look = (): void => {
    this.raf = requestAnimationFrame(this.look);
    const el = this.engine ? resolveAudioElement(this, this.engine) : null;
    const src = el instanceof SonicModular ? el : null;
    if (src !== this.source) {
      this.source?.onMacro.delete(this.onMacro);
      this.source = src;
      src?.onMacro.add(this.onMacro);
    }
    const midi = this.midi ? resolveAudioElement(this, this.midi) : null;
    const input = midi instanceof SonicMidi ? midi : null;
    if (input !== this.input) {
      this.input?.onInput.delete(this.onMidi);
      this.input = input;
      input?.onInput.add(this.onMidi);
      this.requestUpdate();
    }
    const rack = src?.getRack() ?? null;
    if (rack === this.rack) return;
    this.rack = rack;
    // des contrôles déjà appris : l'accès MIDI se rouvre au premier geste
    if (input && !input.active && !input.autostart && this.list().some((x) => x.midi)) input.autostart = true;
    this.requestUpdate();
  };

  private list(): Macro[] {
    return this.source?.getRack().macros ?? [];
  }

  private onMacro = (moved: Macro | null): void => {
    this.requestUpdate();
    if (moved) this.saveSoon();
  };

  private saveSoon(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.save(), 400);
  }

  private save(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.send(this.list());
  }

  private send(list: Macro[]): void {
    if (this.target) dispatch(this.target, { type: "macros", payload: list.map((x) => ({ v: x.v, auto: x.auto, midi: x.midi, on: x.auto ? [] : x.on.map((t) => ({ ...t })) })) });
  }

  private say(text: string, status = "info"): void {
    if (this.notice) set(this.notice, { text, status, n: Date.now() });
  }

  /** Change une macro ; `on` changé : elle devient manuelle. */
  private edit(id: string, change: Partial<Macro>): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.send(this.list().map((x) => (x.id === id ? { ...x, ...("on" in change ? { auto: false } : {}), ...change } : x)));
  }

  private editTarget(x: Macro, i: number, change: Partial<MacroTarget>): void {
    this.edit(x.id, { on: x.on.map((t, j) => ({ ...clean(t), ...(j === i ? change : {}) })) });
  }

  /* ---------------------------------------------------------------- */
  /* Choix d'un potard, MIDI                                           */
  /* ---------------------------------------------------------------- */

  private show(id: string): void {
    this.open = this.open === id ? "" : id;
    this.learning = false;
    this.pick(false);
  }

  private pick(on: boolean): void {
    this.picking = on;
    this.source?.mark(this.open, on ? this.onPick : null);
  }

  private onPick = (id: string, index: number): void => {
    const x = this.list().find((m) => m.id === this.open);
    const m = this.source?.getRack().modules.find((y) => y.id === id);
    if (!x || !m) return;
    const k = m.def.knobs[index].id;
    const on = x.on.map(clean);
    const at = on.findIndex((t) => t.m === id && t.t === m.def.type && t.k === k);
    if (at >= 0) on.splice(at, 1);
    else if (on.length >= MAX_TARGETS) return this.say(this.tr("% réglages au plus par macro.", MAX_TARGETS), "warning");
    else if (m.by[index] && !m.by[index]!.x.auto) return this.say(this.tr("Ce réglage est déjà tenu par la macro %.", m.by[index]!.x.id), "warning");
    else {
      // plage de départ autour du réglage en place
      const t = toTurn(m.def.knobs[index], m.base[index]);
      on.push({ m: id, t: m.def.type, k, a: Math.max(0, t - 0.25), b: Math.min(1, t + 0.25), s: 0, c: 0 });
    }
    this.edit(x.id, { on });
  };

  private learn(): void {
    if (this.learning) {
      this.learning = false;
      return;
    }
    const m = this.input;
    if (!m) return;
    m.start();
    this.learning = true;
    this.say(this.tr("Bouge un contrôle de ton appareil MIDI."));
    this.off?.();
    // l'accès est refusé ou absent : le dire plutôt qu'attendre
    const check = setInterval(() => {
      const s = m.getState();
      if (!this.learning) return this.off?.();
      if (s.status === "unsupported" || s.status === "denied" || s.status === "error") {
        this.learning = false;
        this.say(s.status === "unsupported" ? this.tr("Ce navigateur ne gère pas le MIDI. Essaie Chrome, Edge ou Firefox.") : s.status === "denied" ? this.tr("L’accès au MIDI est refusé dans ce navigateur.") : (s.error ?? this.tr("MIDI indisponible")), "error");
      } else if (s.status === "ready" && !s.inputs.length) {
        this.learning = false;
        this.say(this.tr("Aucun appareil MIDI branché."), "warning");
      }
    }, 400);
    this.off = () => {
      clearInterval(check);
      this.off = null;
    };
  }

  private onMidi = (m: MidiMessage): void => {
    const [ref, v] = control(m);
    if (!ref) return;
    // une note relâchée ne s'apprend pas : c'est la fin du geste qui a ouvert l'apprentissage
    if (this.learning && this.open && m.kind !== "noteOff") {
      this.learning = false;
      this.edit(this.open, { midi: ref });
      return;
    }
    for (const x of this.list()) if (x.midi === ref) this.source?.moveMacro(x.id, v);
  };

  /* ---------------------------------------------------------------- */
  /* Potards                                                           */
  /* ---------------------------------------------------------------- */

  private drag(e: PointerEvent, from: number, turn: (v: number, done: boolean) => void): void {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const { clientX: x, clientY: y, pointerId: id } = e;
    const r = (e.currentTarget as HTMLElement).querySelector("svg")!.getBoundingClientRect();
    let v = from;
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      if (!moved && Math.hypot(ev.clientX - x, ev.clientY - y) < 4) return;
      moved = true;
      v = aim(ev.clientX, ev.clientY, r.x + r.width / 2, r.y + r.height / 2, v);
      turn(v, false);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== id) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (moved) turn(v, true);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  private knob(v: number, label: string, text: string, reset: number, turn: (v: number, done: boolean) => void, zero = 0) {
    const ang = (t: number) => (Math.min(1, Math.max(0, t)) * 270 - 135) * (Math.PI / 180);
    const pt = (t: number, r: number) => `${(16 + Math.sin(t) * r).toFixed(2)} ${(16 - Math.cos(t) * r).toFixed(2)}`;
    const arc = (p: number, q: number) => `M${pt(p, 13)}A13 13 0 ${q - p > Math.PI ? 1 : 0} 1 ${pt(q, 13)}`;
    const a = ang(v);
    const z = ang(zero);
    const key = (e: KeyboardEvent) => {
      const d = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key];
      if (!d) return;
      e.preventDefault();
      turn(Math.min(1, Math.max(0, v + d)), true);
    };
    return html`<div class="knob" role="slider" tabindex="0" title=${`${label} : ${text}`} aria-label=${label} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${Math.round(v * 100)} aria-valuetext=${text}
      @pointerdown=${(e: PointerEvent) => this.drag(e, v, turn)} @dblclick=${() => turn(reset, true)} @keydown=${key}
    >${svg`<svg viewBox="0 0 32 32" aria-hidden="true"><path class="track" d=${arc(-2.356, 2.356)}></path><path class="arc" d=${arc(Math.min(a, z), Math.max(a, z))}></path><circle class="cap" cx="16" cy="16" r="9.5"></circle><path class="hand" d=${`M${pt(a, 3)}L${pt(a, 9)}`}></path></svg>`}</div>`;
  }

  /** Réglage tenu dans l'éditeur, pas encore enregistré. */
  private held: { i: number; t: Partial<MacroTarget> } | null = null;

  private row(x: Macro, t: MacroTarget, i: number) {
    const rack = this.source?.getRack();
    const m = rack?.modules.find((y) => y.id === t.m && y.def.type === t.t);
    const d = DEF.get(t.t);
    const k = d?.knobs.find((y) => y.id === t.k);
    if (!d || !k) return nothing;
    const now = { ...clean(t), ...(this.held?.i === i ? this.held.t : {}) };
    const label = `${this.tr(d.name)} ${this.tr(k.label)}`;
    const turn = (key: "a" | "b" | "c") => (v: number, done: boolean) => {
      const n = Math.round((key === "c" ? v * 2 - 1 : v) * 1000) / 1000;
      this.held = done ? null : { i, t: { [key]: n } };
      if (done) this.editTarget(x, i, { [key]: n });
      this.requestUpdate();
    };
    const line = Array.from({ length: 41 }, (_, j) => `${j ? "L" : "M"}${3 + (j / 40) * 46} ${30 - curve(j / 40, now.s, now.c) * 26}`).join("");
    return html`<div class="row" style=${m ? "" : "opacity:.45"}>
      <span title=${m ? label : `${label} ${this.tr("(absent de ce patch)")}`}>${label}</span>
      ${this.end(now.a, `${label}, ${this.tr("minimum")}`, formatKnob(k, fromTurn(k, now.a)), turn("a"))}
      ${this.end(now.b, `${label}, ${this.tr("maximum")}`, formatKnob(k, fromTurn(k, now.b)), turn("b"))}
      <sonic-pop placement="bottom"><button class="shape" type="button" aria-label=${`${this.tr("Forme")} : ${this.tr(CURVES[now.s])}`}>${svg`<svg viewBox="0 0 52 34" aria-hidden="true"><path d=${line}></path><circle cx=${3 + x.v * 46} cy=${30 - curve(x.v, now.s, now.c) * 26} r="2.6"></circle></svg>`}</button>
        <sonic-menu slot="content" direction="column" align="left" size="sm">${CURVES.map((c, s) => html`<sonic-menu-item ?active=${s === now.s} @click=${() => this.editTarget(x, i, { s })}>${this.tr(c)}</sonic-menu-item>`)}</sonic-menu></sonic-pop>
      ${this.knob((now.c + 1) / 2, `${label}, ${this.tr("courbure")}`, `${Math.round(now.c * 100)} %`, 0.5, turn("c"), 0.5)}
      <button class="x" type="button" aria-label=${this.tr("Retirer %", label)} @click=${() => this.edit(x.id, { on: x.on.filter((_, j) => j !== i).map(clean) })}>×</button>
    </div>`;
  }

  private end(v: number, label: string, text: string, turn: (v: number, done: boolean) => void) {
    return html`<div>${this.knob(v, label, text, v, turn)}<span>${text}</span></div>`;
  }

  private editor(x: Macro) {
    return html`<div class="edit">
      <div class="bar">
        <strong>Macro ${x.id}</strong>
        ${this.input ? html`<sonic-button size="xs" variant="outline" type=${this.learning ? "primary" : "default"} @click=${() => this.learn()}>${this.learning ? this.tr("Bouge un contrôle…") : x.midi ? midiName(x.midi, this.tr) : this.tr("Apprendre MIDI")}</sonic-button>` : nothing}
        ${x.midi && !this.learning ? html`<sonic-button size="xs" variant="ghost" @click=${() => this.edit(x.id, { midi: "" })}>${this.tr("Oublier le MIDI")}</sonic-button>` : nothing}
        <sonic-button size="xs" variant=${this.picking ? "default" : "outline"} type=${this.picking ? "primary" : "default"} @click=${() => this.pick(!this.picking)}>${this.picking ? this.tr("Touche un potard du rack") : this.tr("Choisir les potards")}</sonic-button>
        ${x.auto || Number(x.id) > 8 ? nothing : html`<sonic-button size="xs" variant="ghost" @click=${() => this.edit(x.id, { auto: true, v: 0.5, on: undefined as never })}>${this.tr("Automatique")}</sonic-button>`}
        ${this.list().length < MAX_MACROS ? html`<sonic-button size="xs" variant="ghost" @click=${() => this.add()}>${this.tr("Nouvelle macro")}</sonic-button>` : nothing}
        <button class="x" type="button" style="width:30px;margin-left:auto" aria-label=${this.tr("Fermer")} @click=${() => this.show(x.id)}>×</button>
      </div>
      ${x.on.length ? html`<div class="row"><span></span><span>Min</span><span>Max</span><span>${this.tr("Courbe")}</span><span>${this.tr("Pente")}</span><span></span></div>` : nothing}
      ${x.on.map((t, i) => this.row(x, t, i))}
    </div>`;
  }

  private add(): void {
    const list = this.list();
    this.send([...list, { id: String(list.length + 1), v: 0, auto: false, midi: "", on: [] }]);
    this.show(String(list.length + 1));
  }

  /** Vue concentrée : le choix, puis un seul grand potard entre ses deux extrêmes. */
  private one(list: Macro[]) {
    const useful = list.filter((x) => x.on.length);
    const x = useful.find((m) => m.id === this.chosen) ?? useful[0];
    if (!x) return nothing;
    const name = macroName(x);
    const [low, high] = x.auto ? (ENDS[name] ?? ["", ""]) : ["", ""];
    const home = x.auto ? 0.5 : 0;
    return html`<div class="one">
      <div class="chips">${useful.map((m) => html`<sonic-button size="xs" variant=${m === x ? "default" : "ghost"} type=${m === x ? "primary" : "default"} aria-pressed=${m === x ? "true" : "false"} @click=${() => ((this.chosen = m.id), this.open && this.show(m.id))}>${this.tr(macroName(m))}</sonic-button>`)}</div>
      <div class="big"><span>${this.tr(low)}</span>${this.knob(x.v, this.tr(name), `${Math.round(x.v * 100)} %`, home, (v) => this.source?.moveMacro(x.id, v), home)}<span>${this.tr(high)}</span></div>
      <div class="foot">
        <sonic-button size="xs" variant="ghost" ?disabled=${Math.abs(x.v - home) < 0.005} @click=${() => this.source?.moveMacro(x.id, home)}>${this.tr("Revenir au départ")}</sonic-button>
        <sonic-button size="xs" variant="ghost" @click=${() => this.show(x.id)}>${this.tr("Réglages")}</sonic-button>
      </div>
    </div>`;
  }

  render() {
    const list = this.list();
    if (this.single) {
      const x = list.find((m) => m.id === this.open);
      return html`${this.one(list)}${x ? this.editor(x) : nothing}`;
    }
    const open = list.find((x) => x.id === this.open);
    return html`<div class="strip">${repeat(list, (x) => x.id, (x) => {
        const name = this.tr(macroName(x));
        return html`<div class=${x.id === this.open ? "cell on" : "cell"} style=${x.on.length ? "" : "opacity:.5"}>
          ${this.knob(x.v, `Macro ${x.id} ${name}`, `${Math.round(x.v * 100)} %`, x.auto ? 0.5 : 0, (v) => this.source?.moveMacro(x.id, v), x.auto ? 0.5 : 0)}
          <button class="name" type="button" aria-expanded=${x.id === this.open ? "true" : "false"} title=${`Macro ${x.id} : ${name}`} @click=${() => this.show(x.id)}>${name}</button>
        </div>`;
      })}</div>${open ? this.editor(open) : nothing}`;
  }
}

/** Bornes ramenées dans la course (les macros automatiques débordent). */
const clean = (t: MacroTarget): MacroTarget => ({ ...t, a: Math.min(1, Math.max(0, t.a)), b: Math.min(1, Math.max(0, t.b)) });

/** Message MIDI → contrôle et valeur 0..1. */
function control(m: MidiMessage): [string, number] {
  switch (m.kind) {
    case "cc": return [`cc.${m.ch}.${m.cc}`, m.value];
    case "noteOn": return [`note.${m.ch}.${m.note}`, m.vel];
    case "noteOff": return [`note.${m.ch}.${m.note}`, 0];
    case "bend": return [`bend.${m.ch}`, (m.value + 1) / 2];
    case "pressure": return [`press.${m.ch}`, m.value];
    default: return ["", 0];
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular-macros": SonicModularMacros;
  }
}
