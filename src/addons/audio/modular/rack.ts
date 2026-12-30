import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { guard } from "lit/directives/guard.js";
import { repeat } from "lit/directives/repeat.js";
import { listenDp } from "../../../shared/audio/dp";
import { resolveAudioElement } from "../../../shared/audio/engine";
import { dispatch, nodeOf, type SonicCables } from "../../interactive";
import { arrange, flowOrder, readRack, type Rack, type RackModule } from "./core";
import { aim, formatKnob, fromTurn, toTurn, type Knob, type SignalKind } from "./defs";
import { paramOf } from "./elektron";
import { unmacro } from "./macro";
import { SonicModular } from "./modular";
import { Words } from "./words";

const COLORS: Record<SignalKind, string> = { audio: "#ff7a45", cv: "#58c4ff", pitch: "#5fe0a0", gate: "#ffd166", image: "#ff5fb4" };
/** Dessin des formes d'onde classiques, sous leur prise. */
const SHAPES: Record<string, string> = { SIN: "M1 6C4-2 7-2 10 6S16 14 19 6", TRI: "M1 6L5.5 1L14.5 11L19 6", SAW: "M1 11L10 1V11L19 1V11", SQR: "M1 11V1H10V11H19V1" };
/** Unité de largeur d'une façade (px) : un potard ou une prise. */
const HP = 40;
const FACE_H = 262;
/** Course complète d'un potard (px). */

/** Plus petite largeur (en unités) où potards et prises tiennent dans la hauteur d'une façade. */
export function faceUnits(m: RackModule): number {
  const { ins, outs, name } = m.def;
  const knobs = m.def.knobs.filter((k) => !k.hide);
  const rows = (n: number, u: number) => Math.ceil(n / u);
  let u = name.length > 5 || m.def.image ? 2 : 1;
  while (26 + (m.def.image ? 58 : 30) + rows(knobs.length, u) * 45 + (rows(ins.length, u) + rows(outs.length, u)) * 38 > FACE_H) u++;
  return u;
}

/** Façades posées par groupe quand un patch neuf arrive. */
const STEP = 14;

/**
 * Façades du rack : écran, potards et prises de chaque module, câbles à tirer. N'écrit jamais le patch :
 * envoie `plug` / `unplug` (voir `sonic-cables`), `knob` `{id, k, v}` et `select` `{id}` au store `target`.
 * `arrange` range les façades pour raccourcir les câbles.
 */
@customElement("sonic-modular-rack")
export class SonicModularRack extends LitElement {
  static styles = css`
    :host { display: block; --edge: color-mix(in srgb, var(--sc-base-content, #eee) 16%, transparent); }
    .rack { display: flex; flex-wrap: wrap; align-content: flex-start; }
    .face { contain: layout style;
      position: relative; box-sizing: border-box; height: ${FACE_H}px; display: flex; flex-direction: column; align-items: stretch;
      background: var(--sc-base-100, #1d2027); border: 1px solid var(--edge); border-width: 1px 1px 1px 0; color: var(--sc-base-content, #eee);
    }
    .face.on { background: var(--sc-base-200, #2a2e38); }
    .name {
      all: unset; box-sizing: border-box; flex: none; cursor: pointer; height: 26px; line-height: 26px; text-align: center; font-size: calc(11px * var(--sonic-text-scale, 1)); font-weight: 700;
      letter-spacing: 0.02em; white-space: nowrap; overflow: hidden;
    }
    .name:focus-visible, .knob:focus-visible { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: -2px; }
    canvas { display: block; flex: none; height: 30px; margin: 0 3px; width: calc(100% - 6px); background: #08090c; border-radius: 3px; }
    .image canvas { height: 58px; }
    .row { display: flex; flex-wrap: wrap; justify-content: center; }
    .knobs { flex: 1; align-content: center; }
    .knob {
      box-sizing: border-box; width: ${HP - 1}px; height: 45px; display: flex; flex-direction: column; align-items: center; justify-content: center;
      cursor: grab; touch-action: pan-y; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
    }
    /* sur le cadran le doigt tourne, sur le nom il fait défiler */
    .knob svg { width: 100%; height: 28px; display: block; touch-action: none; }
    .knob span { font-size: calc(9px * var(--sonic-text-scale, 1)); line-height: 13px; white-space: nowrap; }
    .knob span.nom { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
    .knob.turning span { max-width: none; font-weight: 700; font-size: calc(11px * var(--sonic-text-scale, 1)); color: var(--sc-primary, #ff7a45); background: var(--sc-base, #111); padding: 0 3px; border-radius: 3px; z-index: 5; position: relative; }
    .knob.held .cap { stroke: var(--sc-primary, #ff7a45); stroke-width: 2; }
    .knob.mine { background: color-mix(in srgb, var(--sc-primary, #ff7a45) 26%, transparent); border-radius: 4px; }
    .picking .knob { cursor: pointer; }
    .picking .knob .cap { stroke: var(--sc-base-content, #eee); stroke-width: 1.5; stroke-dasharray: 3 2; }
    .track { fill: none; stroke: var(--edge); stroke-width: 3; }
    .arc { fill: none; stroke: var(--sc-primary, #ff7a45); stroke-width: 3; }
    .cap { fill: color-mix(in srgb, var(--sc-base-content, #eee) 22%, var(--sc-base, #111)); }
    .hand { stroke: var(--sc-base-content, #eee); stroke-width: 2.2; stroke-linecap: round; }
    .outs { background: color-mix(in srgb, var(--sc-base-content, #eee) 9%, transparent); }
    sonic-jack { --sonic-jack-width: ${HP - 1}px; --sonic-jack-height: 38px; }
    sonic-jack span { font-size: calc(9px * var(--sonic-text-scale, 1)); }
    .wave { display: block; width: 18px; height: 10px; margin: 0 auto; }
    .wave path { fill: none; stroke: var(--sc-base-content, #eee); stroke-width: 1.6; stroke-linejoin: round; }
    sonic-cables { --sonic-cable-width: 3.5px; --sonic-cable-opacity: 0.78; }
  `;

  /** `#id` du `sonic-modular` (écrans et réglage en direct). */
  @property({ type: String }) engine = "";
  /** DataProvider du patch, le même que celui du moteur. */
  @property({ type: String }) rack = "";
  /** Store qui reçoit plug, unplug, knob et select. */
  @property({ type: String }) target = "";
  @property({ type: Boolean }) arrange = false;
  /** DataProvider des textes traduits `{"texte français": "traduction"}` ; absent = français. */
  @property({ type: String }) words = "";

  @state() private patch: Rack = readRack(null);
  @state() private order: string[] = [];
  /** Potard tenu : valeur affichée à la place de son nom. */
  @state() private held: { id: string; i: number; v: number } | null = null;

  private readonly tr = new Words(this).t;
  private stop: (() => void) | null = null;
  private resize: ResizeObserver | null = null;
  private width = 0;
  private layout = "";
  private drag: { pid: number; x: number; y: number; cx: number; cy: number; t: number; m: RackModule; i: number; moved: boolean; macro: string } | null = null;
  private source: SonicModular | null = null;
  private wheelTimer = 0;
  private known: Set<string> | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.bind();
    if (typeof IntersectionObserver === "function") {
      this.watch = new IntersectionObserver((e) => {
        this.seen = e[e.length - 1].isIntersecting;
        const next = this.seen ? this.kept : null;
        if (!next) return;
        this.kept = null;
        this.show(next);
      }, { rootMargin: "300px" });
      this.watch.observe(this);
    }
    if (typeof ResizeObserver === "function") {
      this.resize = new ResizeObserver(() => {
        const w = Math.floor(this.clientWidth);
        if (w !== this.width) {
          this.width = w;
          this.sort();
        }
      });
      this.resize.observe(this);
    }
  }

  disconnectedCallback(): void {
    this.stop?.();
    this.stop = null;
    clearTimeout(this.later);
    cancelAnimationFrame(this.laying);
    this.laid = Infinity;
    this.watch?.disconnect();
    this.seen = true;
    this.resize?.disconnect();
    this.source?.onTraces.delete(this.paint);
    this.source?.onMacro.delete(this.onMacro);
    clearTimeout(this.macroTimer);
    this.source = null;
    this.endTurn();
    clearTimeout(this.wheelTimer);
    super.disconnectedCallback();
  }

  private bind(): void {
    this.stop?.();
    this.stop = null;
    if (!this.rack.trim()) return;
    this.stop = listenDp(this.rack.trim(), (v) => {
      const next = readRack(v);
      clearTimeout(this.later);
      this.kept = null;
      const kept = new Set(this.patch.modules.map((m) => m.id + m.def.type));
      const fresh = next.modules.filter((m) => !kept.has(m.id + m.def.type)).length;
      // patch neuf : le son et l'image d'abord, les façades ensuite ; d'autres patchs arrivés entre-temps ne sont pas dessinés
      if (this.hasUpdated && this.patch.modules.length && fresh > 40) this.later = window.setTimeout(() => (this.seen ? this.show(next) : (this.kept = next)), 250);
      else this.show(next);
    });
  }

  private later = 0;
  /** Rack hors de l'écran : le patch neuf attend d'être regardé pour être dessiné. */
  private seen = true;
  private kept: Rack | null = null;
  private watch: IntersectionObserver | null = null;
  /** Patch neuf : ses façades se posent d'un coup, sans mesurer ni animer des centaines d'éléments. */
  private whole = false;
  /** Façades déjà posées : un patch neuf arrive par petits groupes, l'image et les gestes passent entre deux. */
  @state() private laid = Infinity;
  private laying = 0;
  private old = new Map<string, RackModule>();
  private lay = (): void => {
    if (this.isConnected && this.laid < this.order.length) {
      this.laid += STEP;
      this.laying = requestAnimationFrame(() => (this.laying = requestAnimationFrame(this.lay)));
      return;
    }
    this.laid = Infinity;
    this.old = new Map();
  };
  private show(patch: Rack): void {
    const kept = new Set(this.patch.modules.map((m) => m.id + m.def.type));
    this.whole = patch.modules.filter((m) => !kept.has(m.id + m.def.type)).length > 40;
    if (this.whole && this.hasUpdated && this.patch.modules.length) {
      this.old = new Map(this.patch.modules.map((m) => [m.id, m]));
      this.laid = STEP;
      cancelAnimationFrame(this.laying);
      this.laying = requestAnimationFrame(this.lay);
    }
    this.patch = patch;
    this.sort();
  }

  private links(): [string, string][] {
    return this.patch.cables.map((c) => [nodeOf(c.from), nodeOf(c.to)]);
  }

  /** Recalcule l'ordre des façades quand un module, un câble ou la largeur change. */
  private sort(): void {
    const ids = this.patch.modules.map((m) => m.id);
    const key = JSON.stringify([ids, this.links(), this.width, this.arrange]);
    if (key === this.layout) return;
    this.layout = key;
    if (!this.arrange) {
      this.order = ids;
      return;
    }
    const present = new Set(ids);
    const kept = this.order.filter((id) => present.has(id));
    // patch neuf : repart du sens du signal ; sinon l'ordre en place sert de départ (peu de mouvement)
    const base = kept.length * 2 < ids.length ? flowOrder(this.patch) : kept;
    const start = [...base, ...ids.filter((id) => !base.includes(id))];
    const w = new Map(this.patch.modules.map((m) => [m.id, faceUnits(m) * HP]));
    const out = this.patch.modules.find((m) => m.def.type === "out");
    this.order = arrange(start, w, this.links(), Math.max(HP * 3, this.width), FACE_H, out?.id);
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("arrange")) this.sort();
    if (changed.has("order") && this.hasUpdated && !this.whole) this.was = this.spots();
  }

  private was: Map<string, DOMRect> | null = null;
  private spots(): Map<string, DOMRect> {
    return new Map(this.faces().map((f) => [f.dataset.id!, f.getBoundingClientRect()]));
  }
  private faces(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".face")];
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("rack") && changed.get("rack") !== undefined) this.bind();
    this.attach();
    if (this.was) this.glide(this.was);
    this.was = null;
    this.whole = false;
    if (changed.has("patch")) this.reveal();
    if (this.laid >= this.order.length) this.paint();
  }

  /** Module ajouté puis choisi : l'amène à l'écran. */
  private reveal(): void {
    const ids = new Set(this.patch.modules.map((m) => m.id));
    const sel = this.patch.selected;
    const fresh = this.known && ids.has(sel) && !this.known.has(sel) && ids.size === this.known.size + 1;
    this.known = ids;
    if (fresh) this.faces().find((f) => f.dataset.id === sel)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  /** Les façades glissent vers leur nouvelle place, les câbles suivent. */
  private glide(before: Map<string, DOMRect>): void {
    const cables = this.renderRoot.querySelector<SonicCables>("sonic-cables");
    cables?.refresh();
    if (typeof matchMedia !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const moves: Animation[] = [];
    for (const f of this.faces()) {
      const a = before.get(f.dataset.id!);
      if (!a || typeof f.animate !== "function") continue;
      const b = f.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (Math.abs(dx) + Math.abs(dy) < 2) continue;
      moves.push(f.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" }));
    }
    if (!moves.length) return;
    let moving = true;
    const follow = () => {
      cables?.refresh();
      if (moving && this.isConnected) requestAnimationFrame(follow);
    };
    follow();
    // dernier tracé une fois les façades posées, même si l'appareil a sauté des images
    void Promise.allSettled(moves.map((m) => m.finished)).then(() => {
      moving = false;
      requestAnimationFrame(() => cables?.refresh());
    });
  }

  private attach(): void {
    const el = this.engine ? resolveAudioElement(this, this.engine) : null;
    const src = el instanceof SonicModular ? el : null;
    if (src === this.source) return;
    this.source?.onTraces.delete(this.paint);
    this.source?.onMacro.delete(this.onMacro);
    this.source = src;
    src?.onTraces.add(this.paint);
    src?.onMacro.add(this.onMacro);
  }

  private macroTimer = 0;
  /** Une macro bouge : les potards qu'elle tient suivent, une dizaine de fois par seconde. */
  private onMacro = (): void => {
    if (this.macroTimer) return;
    this.macroTimer = window.setTimeout(() => {
      this.macroTimer = 0;
      const now = new Map(this.source?.getRack().modules.map((m) => [m.id, m]));
      for (const m of this.patch.modules) {
        const n = now.get(m.id);
        if (n && n.def === m.def) m.by.forEach((b, i) => {
          if (!b) return;
          m.p[i] = n.p[i];
          b.x.v = n.by[i]?.x.v ?? b.x.v;
        });
      }
      this.requestUpdate();
    }, 80);
  };

  /** Dessine les écrans visibles. */
  private paint = (): void => {
    this.attach();
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    this.source?.faces.clear();
    if (!this.seen || this.laid < this.order.length) return;
    for (const f of this.faces()) {
      const c = f.querySelector("canvas");
      const r = f.getBoundingClientRect();
      if (r.top > innerHeight) break;
      if (!c || r.bottom < 0 || !r.width) continue;
      const image = f.classList.contains("image");
      const w = Math.round((r.width - 7) * dpr);
      const h = Math.round((image ? 58 : 30) * dpr);
      if (c.width !== w || c.height !== h) {
        c.width = w;
        c.height = h;
      }
      if (image) {
        this.source?.faces.set(f.dataset.id!, c);
        continue;
      }
      const g = c.getContext?.("2d");
      const t = this.source?.trace(f.dataset.id!);
      if (!g) continue;
      g.clearRect(0, 0, w, h);
      if (!t) continue;
      g.strokeStyle = f.dataset.color || COLORS.audio;
      g.lineWidth = 1.4 * dpr;
      g.lineJoin = "round";
      g.beginPath();
      for (let i = 0; i < t.length; i++) {
        const y = h / 2 - Math.max(-1.15, Math.min(1.15, t[i])) * h * 0.4;
        if (i) g.lineTo((i / (t.length - 1)) * w, y);
        else g.moveTo(0, y);
      }
      g.stroke();
    }
  };

  /* ---------------------------------------------------------------- */
  /* Potards : ils visent le doigt ou la souris                          */
  /* ---------------------------------------------------------------- */

  private press(e: PointerEvent, m: RackModule, i: number): void {
    if (this.drag || (e.pointerType === "mouse" && e.button !== 0)) return;
    const r = (e.currentTarget as HTMLElement).querySelector("svg")!.getBoundingClientRect();
    this.drag = { pid: e.pointerId, x: e.clientX, y: e.clientY, cx: r.x + r.width / 2, cy: r.y + r.height / 2, t: toTurn(m.def.knobs[i], m.p[i]), m, i, moved: false, macro: "" };
    // potard tenu par une macro : le tourner bouge la macro
    const by = m.by[i];
    if (by && !by.x.auto) Object.assign(this.drag, { macro: by.x.id, t: by.x.v });
    window.addEventListener("pointermove", this.onMove);
    window.addEventListener("pointerup", this.onUp);
    window.addEventListener("pointercancel", this.onUp);
  }

  private onMove = (e: PointerEvent): void => {
    const d = this.drag;
    if (!d || e.pointerId !== d.pid) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) return;
    d.moved = true;
    d.t = aim(e.clientX, e.clientY, d.cx, d.cy, d.t);
    if (d.macro) return this.source?.moveMacro(d.macro, d.t);
    this.turnTo(d.m, d.i, fromTurn(d.m.def.knobs[d.i], d.t));
  };

  private onUp = (e: PointerEvent): void => {
    const d = this.drag;
    if (e.pointerId !== d?.pid) return;
    this.endTurn();
    if (e.type === "pointerup" && !d.moved) this.source?.picking?.(d.m.id, d.i);
  };

  private endTurn(): void {
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerup", this.onUp);
    window.removeEventListener("pointercancel", this.onUp);
    this.drag = null;
    if (this.held) this.commit();
    this.held = null;
  }

  private turnTo(m: RackModule, i: number, v: number): void {
    this.held = { id: m.id, i, v };
    this.source?.turn(m.id, i, v);
  }

  private commit(): void {
    const h = this.held;
    const m = h && this.patch.modules.find((x) => x.id === h.id);
    if (!h || !m) return;
    const by = m.by[h.i];
    const base = by?.x.auto ? unmacro(by.x, m.def.knobs[h.i], h.v) : h.v;
    m.base[h.i] = base;
    m.p[h.i] = h.v; // affichage immédiat ; le store renvoie la même valeur
    if (this.target) dispatch(this.target, { type: "knob", payload: { id: m.id, k: m.def.knobs[h.i].id, v: base } });
  }

  /** Réglage d'un coup (clavier, molette, double-clic). */
  private step(m: RackModule, i: number, v: number): void {
    const by = m.by[i];
    if (by && !by.x.auto) return this.source?.moveMacro(by.x.id, by.x.v + (v < m.p[i] ? -0.02 : v > m.p[i] ? 0.02 : 0) * (by.t.b < by.t.a ? -1 : 1));
    this.turnTo(m, i, v);
    clearTimeout(this.wheelTimer);
    this.wheelTimer = window.setTimeout(() => {
      this.commit();
      this.held = null;
    }, 350);
  }

  private onKey(e: KeyboardEvent, m: RackModule, i: number): void {
    const k = m.def.knobs[i];
    const dir = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!dir && e.key !== "Home" && e.key !== "Delete") return;
    e.preventDefault();
    const now = this.held?.id === m.id && this.held.i === i ? this.held.v : m.p[i];
    this.step(m, i, !dir ? k.def : k.step >= 1 ? fromTurn(k, toTurn(k, now + dir * k.step)) : fromTurn(k, toTurn(k, now) + dir * 0.02));
  }

  private knob(m: RackModule, k: Knob, i: number) {
    const held = this.held?.id === m.id && this.held.i === i ? this.held : null;
    const v = held ? held.v : m.p[i];
    const a = (toTurn(k, v) * 270 - 135) * (Math.PI / 180);
    const zero = (toTurn(k, k.min < 0 && k.max > 0 ? 0 : k.min) * 270 - 135) * (Math.PI / 180);
    const pt = (t: number, r: number) => `${(16 + Math.sin(t) * r).toFixed(2)} ${(16 - Math.cos(t) * r).toFixed(2)}`;
    const arc = (from: number, to: number) => {
      const [p, q] = from < to ? [from, to] : [to, from];
      return `M${pt(p, 13)}A13 13 0 ${q - p > Math.PI ? 1 : 0} 1 ${pt(q, 13)}`;
    };
    const text = k.names ? this.tr(formatKnob(k, v)) : formatKnob(k, v);
    const by = m.by[i];
    const manual = by && !by.x.auto;
    return html`<div class=${`knob${held ? " turning" : ""}${manual ? " held" : ""}${by && by.x.id === this.source?.focused ? " mine" : ""}`} role="slider" tabindex="0" title=${`${this.tr(k.label)} : ${text}${manual ? ` · macro ${by.x.id}` : ""}`}
      aria-label=${`${this.tr(m.def.name)} ${this.tr(k.label)}`} aria-valuemin=${k.min} aria-valuemax=${k.max} aria-valuenow=${v} aria-valuetext=${text}
      @pointerdown=${(e: PointerEvent) => this.press(e, m, i)} @dblclick=${() => this.step(m, i, k.def)} @keydown=${(e: KeyboardEvent) => this.onKey(e, m, i)}
    >${svg`<svg viewBox="0 0 32 32" aria-hidden="true"><path class="track" d=${arc(-2.356, 2.356)}></path><path class="arc" d=${arc(zero, a)}></path><circle class="cap" cx="16" cy="16" r="9.5"></circle><path class="hand" d=${`M${pt(a, 3)}L${pt(a, 9)}`}></path></svg>`}<span class=${k.names && !held ? "nom" : ""}>${held || k.names ? text : this.tr(k.label)}</span></div>`;
  }

  private face(m: RackModule) {
    const { def } = m;
    const on = m.id === this.patch.selected;
    const name = this.tr(def.name);
    const label = (x: string) => `${name} · ${x}`;
    return html`<section class=${`face${on ? " on" : ""}${def.image ? " image" : ""}`} data-id=${m.id} data-color=${COLORS[def.outs[0]?.kind ?? "audio"]} style="width:${faceUnits(m) * HP}px" aria-label=${name}>
      <button class="name" type="button" title=${this.tr(def.hint)} aria-pressed=${on ? "true" : "false"} @click=${() => this.target && dispatch(this.target, { type: "select", payload: { id: m.id } })}>${paramOf(m)?.name ?? name}</button>
      <canvas aria-hidden="true"></canvas>
      <div class="row knobs">${def.knobs.map((k, i) => (k.hide ? nothing : this.knob(m, k, i)))}</div>
      ${def.ins.length ? html`<div class="row">${def.ins.map((j) => html`<sonic-jack group=${this.group()} kind="in" .jackId=${`${m.id}.${j.id}`} .label=${label(this.tr(j.label))} .signal=${j.kind ?? ""} .color=${j.kind ? COLORS[j.kind] : ""}><span>${this.tr(j.label)}</span></sonic-jack>`)}</div>` : nothing}
      ${def.outs.length ? html`<div class="row outs">${def.outs.map((j) => html`<sonic-jack group=${this.group()} kind="out" .jackId=${`${m.id}.${j.id}`} .label=${label(this.tr(j.label))} .signal=${j.kind === "image" ? "image" : ""} .color=${COLORS[j.kind]}>${SHAPES[j.label] ? svg`<svg class="wave" viewBox="0 0 20 12" aria-hidden="true"><path d=${SHAPES[j.label]}></path></svg>` : html`<span>${this.tr(j.label)}</span>`}</sonic-jack>`)}</div>` : nothing}
    </section>`;
  }

  private group(): string {
    return `modular:${this.rack}`;
  }

  render() {
    const by = new Map(this.patch.modules.map((m) => [m.id, m]));
    // pose en cours : les façades suivantes montrent encore l'ancien patch, celles déjà posées ne sont pas recalculées
    const laying = this.laid < this.order.length;
    const list = this.order.map((id, i) => (i < this.laid ? by.get(id) : this.old.get(id))).filter((m): m is RackModule => !!m);
    return html`<sonic-cables .paused=${laying} signal-label=${this.tr("Une image va sur une prise rose")} group=${this.group()} links=${this.rack ? `${this.rack}.cables` : ""} target=${this.target}>
      <div class=${this.source?.picking ? "rack picking" : "rack"}>${repeat(list, (m) => m.id, (m) => guard([laying ? m : {}], () => this.face(m)))}</div>
    </sonic-cables>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-modular-rack": SonicModularRack;
  }
}
