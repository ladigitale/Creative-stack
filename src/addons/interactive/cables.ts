import { LitElement, css, html, nothing, svg } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { listenDp } from "../../shared/audio/dp";
import { autoColor, cablePath, nearest, nodeOf, readLinks, safeColor, wouldLoop, type CableLink, type JackSide, type Point } from "./cables-core";
import { MOUSE_THRESHOLD, movedBeyond } from "./drag-core";
import { scrollParent } from "./drag";
import { dispatch } from "./registry";

/** Prises et zones de câblage montées dans la page (quel que soit leur shadow root), reliées par `group`. */
const jacks = new Set<SonicJack>();
const layers = new Set<SonicCables>();

type JackLook = "" | "ready" | "aim" | "refused" | "dim" | "held";

function layerOf(j: SonicJack): SonicCables | undefined {
  for (const l of layers) if (l.group === j.group) return l;
  return undefined;
}

/** Vrai si le centre de la prise est bien à l'écran, pas caché sous un en-tête collant. */
function reachable(j: SonicJack, p: Point): boolean {
  if (typeof document.elementFromPoint !== "function") return true;
  let el = document.elementFromPoint(p.x, p.y);
  while (el && el !== j && el.shadowRoot) {
    const inner: Element | null = el.shadowRoot.elementFromPoint?.(p.x, p.y) ?? null;
    if (!inner || inner === el) break;
    el = inner;
  }
  let n: Node | null = el;
  while (n) {
    if (n === j) return true;
    n = n.parentNode ?? (n as ShadowRoot).host ?? null;
  }
  return false;
}

/**
 * Prise d'un module, dans un `sonic-cables` du même `group`. `kind="out"` : sortie, `kind="in"` : entrée.
 * `jack-id` identifie la prise dans les liaisons ; ce qui précède le premier point est le module (`vcf.cutoff`).
 * Sans `jack-id`, la prise garde sa place mais ne s'affiche pas. Le contenu slotté légende la prise.
 */
@customElement("sonic-jack")
export class SonicJack extends LitElement {
  static styles = css`
    :host { display: inline-block; vertical-align: middle; }
    :host([absent]) { visibility: hidden; }
    button {
      all: unset; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
      min-width: var(--sonic-jack-width, 32px); min-height: var(--sonic-jack-height, 44px);
      cursor: grab; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
      font-size: 10px; line-height: 1; transition: opacity 0.15s;
    }
    i {
      box-sizing: border-box; display: block; width: 18px; height: 18px; border-radius: 50%;
      border: 3px solid var(--c); background: var(--sc-base, #fff);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    :host([kind="in"]) i { border-color: color-mix(in srgb, var(--sc-base-content, #111) 45%, transparent); }
    :host([kind="in"][plugged]) i { border-color: var(--c); }
    :host([plugged]) i { background: var(--c); }
    button:focus-visible i { outline: 2px solid var(--sc-primary, #2563eb); outline-offset: 3px; }
    button:hover i { transform: scale(1.15); }
    [data-look="ready"] i { box-shadow: 0 0 0 4px color-mix(in srgb, var(--sc-primary, #2563eb) 35%, transparent); }
    [data-look="aim"] i { transform: scale(1.35); box-shadow: 0 0 0 5px var(--sc-primary, #2563eb); }
    [data-look="held"] i { transform: scale(1.2); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 45%, transparent); }
    [data-look="refused"], [data-look="dim"] { opacity: 0.3; }
    @media (prefers-reduced-motion: reduce) { button, i { transition: none; } }
  `;

  @property({ type: String, attribute: "jack-id" }) jackId = "";
  @property({ type: String, reflect: true }) kind: "in" | "out" = "in";
  @property({ type: String }) group = "";
  /** Nom lu par les lecteurs d'écran et affiché au bout du câble (« 3 · Kaléidoscope »). */
  @property({ type: String }) label = "";
  /** Couleur des câbles qui partent de cette sortie (défaut : une couleur stable par module). */
  @property({ type: String }) color = "";
  /** Côté par lequel le câble sort (`left`, `right`, `up`, `down`) ; sans valeur, il pend. */
  @property({ type: String }) side: JackSide = "";
  /** Entrée qui accepte plusieurs câbles (sinon un nouveau câble est censé remplacer l'ancien). */
  @property({ type: Boolean }) multiple = false;
  /** Nature du signal (`image`, `son`…) : seules deux prises de même nature se relient. Vide : nature ordinaire. */
  @property({ type: String }) signal = "";
  @property({ type: Boolean }) disabled = false;
  @property({ type: String, attribute: "disabled-label" }) disabledLabel = "";

  @state() look: JackLook = "";
  @state() tint = "";

  connectedCallback(): void {
    super.connectedCallback();
    jacks.add(this);
    layerOf(this)?.refresh();
  }

  disconnectedCallback(): void {
    jacks.delete(this);
    layerOf(this)?.lost(this);
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>): void {
    this.toggleAttribute("absent", !this.jackId);
    if (["jackId", "group", "kind", "side", "color"].some((k) => changed.has(k))) layerOf(this)?.refresh();
  }

  /** Centre de la prise, en pixels de la fenêtre. */
  center(): Point {
    const r = (this.renderRoot.querySelector("i") ?? this).getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /** Marque la prise branchée et lui donne la couleur de son câble. */
  mark(plugged: boolean, tint: string): void {
    this.toggleAttribute("plugged", plugged);
    this.tint = tint;
  }

  private onKey(e: KeyboardEvent): void {
    if (e.key !== "Delete" && e.key !== "Backspace") return;
    e.preventDefault();
    layerOf(this)?.unplugAll(this);
  }

  render() {
    const c = safeColor(this.tint) || safeColor(this.color) || autoColor(this.jackId);
    return html`<button
      type="button"
      style="--c:${c}"
      data-look=${this.look || nothing}
      aria-label=${`${this.kind === "out" ? "Sortie" : "Entrée"} ${this.label || this.jackId}`}
      aria-pressed=${this.look === "held" ? "true" : "false"}
      ?disabled=${!this.jackId}
      @pointerdown=${(e: PointerEvent) => layerOf(this)?.press(this, e)}
      @click=${() => layerOf(this)?.tap(this)}
      @keydown=${(e: KeyboardEvent) => this.onKey(e)}
    ><i part="socket"></i><slot></slot></button>`;
  }
}

/** Câble en main : prise tenue, sens cherché, et entrée d'où il vient d'être débranché. */
type Held = { fixed: SonicJack; seek: "in" | "out"; moved: string };

const EDGE = 48;

/**
 * Zone de câblage : enveloppe des modules qui contiennent des `sonic-jack` du même `group` et dessine les
 * liaisons lues dans le DataProvider `links` (`[{from, to, color?}]`). Ne modifie jamais la liste elle-même :
 * envoie `plug` `{from, to, moved?}` ou `unplug` `{from, to}` au store `target`, dont le réducteur décide.
 *
 * - Glisser d'une prise à l'autre, dans un sens ou dans l'autre. Le câble s'accroche à la prise la plus proche.
 * - Glisser depuis une entrée branchée : le câble se débranche ; le lâcher ailleurs le déplace, dans le vide l'enlève.
 * - Toucher une prise puis une autre, ou clavier : Entrée sur chacune ; Suppr débranche ; Échap abandonne.
 * - `acyclic` refuse une liaison qui fermerait une boucle, et le dit au bout du câble.
 */
@customElement("sonic-cables")
export class SonicCables extends LitElement {
  static styles = css`
    :host { display: block; position: relative; }
    svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; z-index: 3; }
    path { fill: none; stroke-linecap: round; }
    .under { stroke: rgb(0 0 0 / 0.45); stroke-width: calc(var(--sonic-cable-width, 4px) + 3px); }
    .wire { stroke-width: var(--sonic-cable-width, 4px); }
    .flow { stroke: rgb(255 255 255 / 0.75); stroke-width: calc(var(--sonic-cable-width, 4px) / 2.5); stroke-dasharray: 2 16; animation: flow 0.9s linear infinite; }
    .cable { opacity: var(--sonic-cable-opacity, 0.9); }
    .refused .wire { stroke-dasharray: 5 7; }
    @keyframes flow { to { stroke-dashoffset: -18; } }
    @media (prefers-reduced-motion: reduce) { .flow { animation: none; } }
    .tip {
      position: absolute; z-index: 4; pointer-events: none; white-space: nowrap;
      padding: 5px 9px; border-radius: 6px; font-size: 12px; font-weight: 600; line-height: 1.2;
      background: var(--sc-base-content, #111); color: var(--sc-base, #fff);
    }
    .tip.refused { background: var(--sc-danger, #dc2626); color: #fff; }
  `;

  /** Prises en cours de pose : les câbles se retirent, puis se dessinent en une fois. */
  @property({ attribute: false }) paused = false;

  @property({ type: String }) group = "";
  /** DataProvider (chemin pointé accepté) de la liste `[{from, to, color?}]`. */
  @property({ type: String }) links = "";
  /** Store qui reçoit `plug` et `unplug`. */
  @property({ type: String }) target = "";
  @property({ type: Boolean }) acyclic = false;
  /** Points lumineux qui avancent de la sortie vers l'entrée. */
  @property({ type: Boolean }) flow = false;
  @property({ type: String, attribute: "loop-label" }) loopLabel = "Ça ferait une boucle";
  @property({ type: String, attribute: "signal-label" }) signalLabel = "Prises incompatibles";
  @property({ type: String, attribute: "blocked-label" }) blockedLabel = "Impossible ici";

  @state() private wires: { key: string; d: string; color: string }[] = [];
  @state() private loose: { d: string; color: string; tip: string; tipX: number; tipY: number; refused: boolean } | null = null;

  @state() private notice: { text: string; x: number; y: number } | null = null;

  private noticeTimer = 0;
  private list: CableLink[] = [];
  private stop: (() => void) | null = null;
  private resize: ResizeObserver | null = null;
  private raf = 0;
  private held: Held | null = null;
  private pressed: { jack: SonicJack; id: number; x: number; y: number } | null = null;
  private dragging = false;
  private x = 0;
  private y = 0;
  private aim: SonicJack | null = null;
  private scroller: HTMLElement | null = null;
  private scrollRaf = 0;

  connectedCallback(): void {
    super.connectedCallback();
    layers.add(this);
    this.bind();
    if (typeof ResizeObserver === "function") {
      this.resize = new ResizeObserver(this.refresh);
      this.resize.observe(this);
    }
    window.addEventListener("resize", this.refresh);
    window.addEventListener("scroll", this.refresh, { capture: true, passive: true });
  }

  disconnectedCallback(): void {
    this.release();
    layers.delete(this);
    this.stop?.();
    this.stop = null;
    this.resize?.disconnect();
    window.removeEventListener("resize", this.refresh);
    window.removeEventListener("scroll", this.refresh, true);
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    clearTimeout(this.noticeTimer);
    this.notice = null;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("links") && changed.get("links") !== undefined) this.bind();
    if (changed.has("group") || (changed.has("paused") && !this.paused)) this.refresh();
  }

  protected willUpdate(changed: Map<string, unknown>): void {
    if (changed.has("paused") && this.paused) this.wires = [];
  }

  private bind(): void {
    this.stop?.();
    this.stop = null;
    const path = this.links?.trim();
    if (!path) return;
    this.stop = listenDp(path, (v) => {
      this.list = readLinks(v);
      this.refresh();
    });
  }

  private mine(): SonicJack[] {
    return [...jacks].filter((j) => j.group === this.group && j.jackId);
  }

  private colorOf(l: CableLink, from?: SonicJack): string {
    return l.color || safeColor(from?.color) || autoColor(l.from);
  }

  /** Redessine à la prochaine image (données, prises ou mise en page changées). */
  refresh = (): void => {
    if (this.raf || this.paused || !this.isConnected) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      if (!this.paused) this.draw();
    });
  };

  private draw(): void {
    const all = this.mine();
    const outs = new Map(all.filter((j) => j.kind === "out").map((j) => [j.jackId, j]));
    const ins = new Map(all.filter((j) => j.kind !== "out").map((j) => [j.jackId, j]));
    const box = this.getBoundingClientRect();
    const local = (p: Point): Point => ({ x: p.x - box.left, y: p.y - box.top });
    const tints = new Map<SonicJack, string>();
    const wires: typeof this.wires = [];
    for (const l of this.list) {
      const a = outs.get(l.from);
      const b = ins.get(l.to);
      if (!a || !b) continue;
      const color = this.colorOf(l, a);
      if (this.held?.moved && this.dragging && l.to === this.held.moved && l.from === this.held.fixed.jackId) continue;
      tints.set(a, color);
      tints.set(b, color);
      wires.push({ key: `${l.from}>${l.to}`, d: cablePath(local(a.center()), local(b.center()), a.side, b.side), color });
    }
    for (const j of all) j.mark(tints.has(j), tints.get(j) ?? "");
    if (JSON.stringify(wires) !== JSON.stringify(this.wires)) this.wires = wires;
    this.drawLoose(box);
  }

  private drawLoose(box: DOMRect): void {
    const h = this.held;
    if (!h || !this.dragging) {
      this.loose = null;
      return;
    }
    const why = this.aim ? this.refusal(this.aim) : "";
    const end = this.aim && !why ? this.aim.center() : { x: this.x, y: this.y };
    const a = h.fixed.center();
    const local = (p: Point): Point => ({ x: p.x - box.left, y: p.y - box.top });
    const out = h.seek === "in" ? h.fixed : this.aim && !why ? this.aim : null;
    this.loose = {
      d: cablePath(local(a), local(end), h.fixed.side, this.aim && !why ? this.aim.side : ""),
      color: out ? safeColor(out.color) || autoColor(out.jackId) : "var(--sc-primary, #2563eb)",
      tip: why || (this.aim ? this.aim.label || this.aim.jackId : ""),
      tipX: Math.min(1, Math.max(0, (this.x - box.left) / Math.max(1, box.width))) * 100,
      tipY: this.y - box.top - 30,
      refused: !!why,
    };
  }

  /** Raison du refus de relier la prise tenue à `j` (vide : accepté). */
  private refusal(j: SonicJack): string {
    const h = this.held!;
    if (j.disabled) return j.disabledLabel || this.blockedLabel;
    if (j.signal !== h.fixed.signal) return this.signalLabel;
    if (!this.acyclic) return "";
    const [from, input] = h.seek === "in" ? [h.fixed, j] : [j, h.fixed];
    const left = this.list.filter((l) => !(l.from === h.fixed.jackId && l.to === h.moved) && (input.multiple || l.to !== input.jackId));
    return wouldLoop(left, nodeOf(from.jackId), nodeOf(input.jackId)) ? this.loopLabel : "";
  }

  /** Prend un câble : le bout déjà branché d'une entrée, sinon un câble neuf depuis cette prise. */
  private hold(j: SonicJack): void {
    const plugged = j.kind === "in" ? [...this.list].reverse().find((l) => l.to === j.jackId) : undefined;
    const source = plugged && this.mine().find((o) => o.kind === "out" && o.jackId === plugged.from);
    this.held = source ? { fixed: source, seek: "in", moved: j.jackId } : { fixed: j, seek: j.kind === "out" ? "in" : "out", moved: "" };
    this.looks();
    window.addEventListener("keydown", this.onKey, true);
  }

  private looks(): void {
    const h = this.held;
    for (const j of this.mine()) {
      if (!h) j.look = "";
      else if (j === h.fixed) j.look = "held";
      else if (j.kind !== h.seek) j.look = "dim";
      else if (this.refusal(j)) j.look = "refused";
      else j.look = j === this.aim ? "aim" : "ready";
    }
  }

  private send(type: "plug" | "unplug", payload: Record<string, string>): void {
    if (this.target) dispatch(this.target, { type, payload });
    this.dispatchEvent(new CustomEvent(`sonic-${type}`, { detail: payload, bubbles: true, composed: true }));
  }

  /** Branche la prise tenue sur `j`, si c'est permis et nouveau. */
  private connect(j: SonicJack): void {
    const h = this.held;
    if (!h || j.kind !== h.seek || this.refusal(j)) return;
    const from = h.seek === "in" ? h.fixed.jackId : j.jackId;
    const to = h.seek === "in" ? j.jackId : h.fixed.jackId;
    if (this.list.some((l) => l.from === from && l.to === to)) return;
    this.send("plug", h.moved ? { from, to, moved: h.moved } : { from, to });
  }

  /** Toucher ou Entrée : la première prise prend un câble, la seconde le branche. */
  tap(j: SonicJack): void {
    if (!j.jackId || this.dragging) return;
    const h = this.held;
    if (h && j.kind === h.seek && j.jackId !== h.moved) {
      const why = this.refusal(j);
      if (why) {
        this.say(why, j);
        return;
      }
      this.connect(j);
      this.release();
    } else if (h && (j === h.fixed || j.jackId === h.moved)) this.release();
    else if (!j.disabled) {
      this.release();
      this.hold(j);
    }
  }

  /** Refus après un toucher : la raison s'affiche un instant au-dessus de la prise. */
  private say(text: string, j: SonicJack): void {
    const c = j.center();
    const box = this.getBoundingClientRect();
    this.notice = { text, x: Math.min(1, Math.max(0, (c.x - box.left) / Math.max(1, box.width))) * 100, y: c.y - box.top - 18 };
    clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(() => (this.notice = null), 1800);
  }

  unplugAll(j: SonicJack): void {
    this.release();
    for (const l of this.list.filter((x) => (j.kind === "out" ? x.from : x.to) === j.jackId)) this.send("unplug", { from: l.from, to: l.to });
  }

  /** Appui sur une prise : devient un glisser au-delà de quelques pixels, sinon reste un toucher. */
  press(j: SonicJack, e: PointerEvent): void {
    if (this.pressed || !j.jackId || j.disabled || (e.pointerType === "mouse" && e.button !== 0)) return;
    this.pressed = { jack: j, id: e.pointerId, x: e.clientX, y: e.clientY };
    window.addEventListener("pointermove", this.onMove, true);
    window.addEventListener("pointerup", this.onUp, true);
    window.addEventListener("pointercancel", this.onCancel, true);
  }

  private onMove = (e: PointerEvent): void => {
    const p = this.pressed;
    if (!p || e.pointerId !== p.id) return;
    this.x = e.clientX;
    this.y = e.clientY;
    if (!this.dragging) {
      if (!movedBeyond(this.x - p.x, this.y - p.y, MOUSE_THRESHOLD)) return;
      this.held = null;
      this.dragging = true;
      this.hold(p.jack);
      this.scroller = scrollParent(this);
      document.documentElement.style.cursor = "grabbing";
      this.scrollRaf = requestAnimationFrame(this.autoScroll);
    }
    e.preventDefault();
    this.seek();
  };

  private seek(): void {
    const h = this.held;
    if (!h) return;
    const near = this.mine()
      .filter((j) => j.kind === h.seek && j !== h.fixed)
      .map((jack) => ({ jack, ...jack.center() }))
      .filter((c) => Math.hypot(c.x - this.x, c.y - this.y) < 60 && reachable(c.jack, c));
    const aim = nearest(near, this.x, this.y)?.jack ?? null;
    if (aim !== this.aim) {
      this.aim = aim;
      this.looks();
    }
    this.refresh();
  }

  private autoScroll = (): void => {
    if (!this.dragging) return;
    const dy = this.y < EDGE ? -10 : this.y > innerHeight - EDGE ? 10 : 0;
    if (dy) window.scrollBy(0, dy);
    const sc = this.scroller;
    if (sc) {
      const b = sc.getBoundingClientRect();
      sc.scrollBy(this.x < b.left + EDGE ? -10 : this.x > b.right - EDGE ? 10 : 0, this.y < b.top + EDGE ? -10 : this.y > b.bottom - EDGE ? 10 : 0);
    }
    if (dy || sc) this.seek();
    this.scrollRaf = requestAnimationFrame(this.autoScroll);
  };

  private onUp = (e: PointerEvent): void => {
    if (e.pointerId !== this.pressed?.id) return;
    if (!this.dragging) {
      this.unlisten();
      return;
    }
    const h = this.held;
    if (this.aim) this.connect(this.aim);
    else if (h?.moved) this.send("unplug", { from: h.fixed.jackId, to: h.moved });
    // Le relâchement ne doit pas aussi compter comme un toucher.
    const swallow = (ev: Event) => {
      ev.stopPropagation();
      ev.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    window.setTimeout(() => window.removeEventListener("click", swallow, true), 60);
    this.release();
  };

  private onCancel = (e: PointerEvent): void => {
    if (e.pointerId === this.pressed?.id) this.release();
  };

  private onKey = (e: KeyboardEvent): void => {
    if (e.key !== "Escape") return;
    e.preventDefault();
    e.stopPropagation();
    this.release();
  };

  /** Prise retirée de la page : le câble qui en partait est abandonné. */
  lost(j: SonicJack): void {
    if (this.held && (this.held.fixed === j || this.pressed?.jack === j)) this.release();
    if (this.aim === j) this.aim = null;
    this.refresh();
  }

  private unlisten(): void {
    this.pressed = null;
    window.removeEventListener("pointermove", this.onMove, true);
    window.removeEventListener("pointerup", this.onUp, true);
    window.removeEventListener("pointercancel", this.onCancel, true);
  }

  private release(): void {
    this.unlisten();
    window.removeEventListener("keydown", this.onKey, true);
    cancelAnimationFrame(this.scrollRaf);
    if (this.dragging) document.documentElement.style.cursor = "";
    this.dragging = false;
    this.held = null;
    this.aim = null;
    this.scroller = null;
    this.looks();
    this.refresh();
  }

  private cable(d: string, color: string, refused = false) {
    return svg`<g class=${refused ? "cable refused" : "cable"}>
      <path class="under" d=${d}></path><path class="wire" d=${d} style="stroke:${color}"></path>
      ${this.flow ? svg`<path class="flow" d=${d}></path>` : nothing}
    </g>`;
  }

  render() {
    const l = this.loose;
    // x en % de la largeur, décalé d'autant : l'étiquette ne dépasse jamais des bords.
    const tip = l?.tip ? { text: l.tip, x: l.tipX, y: l.tipY, refused: l.refused } : this.notice ? { ...this.notice, refused: true } : null;
    return html`<slot></slot>
      <svg aria-hidden="true">${this.wires.map((w) => this.cable(w.d, w.color))}${l ? this.cable(l.d, l.color, l.refused) : nothing}</svg>
      ${tip ? html`<div class=${tip.refused ? "tip refused" : "tip"} role="status" style="left:${tip.x}%;top:${tip.y}px;transform:translate(-${tip.x}%,-100%)">${tip.text}</div>` : nothing}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-cables": SonicCables;
    "sonic-jack": SonicJack;
  }
}
