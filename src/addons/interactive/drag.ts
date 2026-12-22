import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { dispatch } from "./registry";
import {
  MOUSE_THRESHOLD,
  TOUCH_SLOP,
  dropMessage,
  dropStateFor,
  movedBeyond,
  pickDropZone,
  type DropState,
  type DropZoneInfo,
} from "./drag-core";

/** Zones de dépôt montées dans la page (toutes, quel que soit leur shadow root). */
const zones = new Set<SonicDrop>();

type ZoneLook = "idle" | "available" | DropState;

/**
 * Zone de dépôt d'un `sonic-drag` du même `group`. `drop-id` est envoyé dans le payload (`to`), `label` s'affiche
 * dans l'étiquette du glisser (« → Jeudi · 14 h »), `disabled` refuse le dépôt (créneau occupé) en le montrant.
 */
@customElement("sonic-drop")
export class SonicDrop extends LitElement {
  static styles = css`
    :host {
      display: block;
      position: relative;
    }
  `;

  @property({ type: String, attribute: "drop-id" }) dropId = "";
  @property({ type: String }) group = "";
  @property({ type: String }) label = "";
  @property({ type: Boolean }) disabled = false;
  @property({ type: String, attribute: "disabled-label" }) disabledLabel = "";

  private saved: string | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    zones.add(this);
  }

  disconnectedCallback(): void {
    zones.delete(this);
    this.look("idle");
    super.disconnectedCallback();
  }

  info(): DropZoneInfo {
    const r = this.getBoundingClientRect();
    return { id: this.dropId, group: this.group, disabled: this.disabled, rect: { left: r.left, top: r.top, right: r.right, bottom: r.bottom } };
  }

  /** Apparence pendant un glisser : disponible (pointillé discret), survolée (accent), refusée (danger), origine. */
  look(state: ZoneLook): void {
    if (state === "idle") {
      if (this.saved !== null) this.setAttribute("style", this.saved);
      if (this.saved === "") this.removeAttribute("style");
      this.saved = null;
      return;
    }
    if (this.saved === null) this.saved = this.getAttribute("style") ?? "";
    const base = this.saved ? `${this.saved};` : "";
    const ring = (w: number, kind: string, color: string) => `outline:${w}px ${kind} ${color};outline-offset:-${w + 1}px;`;
    const tint = (color: string, pct: number) => `background:color-mix(in srgb, ${color} ${pct}%, transparent);`;
    const primary = "var(--sc-primary, #2563eb)";
    const danger = "var(--sc-danger, #dc2626)";
    let s = "";
    if (state === "available") s = ring(1, "dashed", `color-mix(in srgb, ${primary} 45%, transparent)`);
    else if (state === "valid") s = ring(2, "solid", primary) + tint(primary, 12);
    else if (state === "blocked") s = ring(2, "solid", danger) + tint(danger, 8) + "cursor:not-allowed;";
    else if (state === "origin") s = ring(1, "dashed", `color-mix(in srgb, var(--sc-base-content, #000) 35%, transparent)`);
    this.setAttribute("style", base + "transition:background .12s,outline-color .12s;" + s);
  }

  render() {
    return html`<slot></slot>`;
  }
}

/** Élément sur le chemin de `el` (en traversant les shadow roots) qui porte le thème Concorde. */
function themeHost(el: Element): HTMLElement {
  let n: Node | null = el;
  while (n) {
    if (n instanceof HTMLElement && n.tagName === "SONIC-THEME") return n;
    const parent: Node | null = (n as Element).parentElement ?? null;
    n = parent ?? ((n.getRootNode() as ShadowRoot).host as Node | undefined) ?? null;
  }
  return document.body;
}

/** Premier ancêtre qui défile horizontalement ou verticalement (pour le défilement automatique près des bords). */
export function scrollParent(el: Element): HTMLElement | null {
  let n: Element | null = el.parentElement;
  while (n) {
    const s = getComputedStyle(n);
    if ((/(auto|scroll)/.test(s.overflowX) && n.scrollWidth > n.clientWidth) || (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight)) return n as HTMLElement;
    n = n.parentElement;
  }
  return null;
}

const EDGE = 48;

/**
 * Rend son contenu déplaçable vers un `sonic-drop` du même `group`. Au dépôt sur une zone libre, envoie
 * `{type, payload: {from: drag-id, to: drop-id}}` au store `target` (et l'évènement `sonic-drop`).
 *
 * - Souris : glisser au-delà de 5 px ; en dessous, le clic passe normalement (le contenu reste cliquable).
 * - Tactile : appui long (`hold-delay`, 250 ms) puis glisser ; un doigt qui bouge avant défile la page.
 * - Pendant le glisser : l'élément d'origine reste en place, estompé ; une étiquette suit le pointeur avec `label`
 *   et la destination (« → Jeudi · 14 h », `blocked-label`, `origin-label`, `hint`) ; les zones disponibles sont
 *   en pointillé, la zone survolée en accent, une zone refusée en rouge.
 * - Échap, relâcher hors d'une zone ou sur une zone refusée : l'étiquette revient à l'origine, rien n'est envoyé.
 * - Défilement automatique de la page et du conteneur qui défile quand le pointeur approche d'un bord.
 */
@customElement("sonic-drag")
export class SonicDrag extends LitElement {
  static styles = css`
    :host {
      display: block;
      -webkit-user-select: none;
      user-select: none;
      -webkit-touch-callout: none;
    }
    :host([disabled]) {
      -webkit-user-select: auto;
      user-select: auto;
    }
  `;

  @property({ type: String, attribute: "drag-id" }) dragId = "";
  @property({ type: String }) group = "";
  @property({ type: String }) label = "";
  /** `drop-id` de la zone qui contient l'élément : survolée, elle affiche `origin-label` au lieu d'un refus. */
  @property({ type: String }) origin = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: String }) target = "";
  @property({ type: String }) type = "drop";
  @property({ type: Number, attribute: "hold-delay" }) holdDelay = 250;
  @property({ type: String }) hint = "Glisse sur un créneau libre";
  @property({ type: String, attribute: "origin-label" }) originLabel = "Position d'origine";
  @property({ type: String, attribute: "blocked-label" }) blockedLabel = "Impossible ici";

  private pointerId: number | null = null;
  private startX = 0;
  private startY = 0;
  private x = 0;
  private y = 0;
  private touch = false;
  private active = false;
  private holdTimer: number | null = null;
  private raf = 0;
  private ghost: HTMLElement | null = null;
  private badge: HTMLElement | null = null;
  private grabDX = 0;
  private grabDY = 0;
  private sourceStyle: string | null = null;
  private zone: SonicDrop | null = null;
  private state: DropState = "none";
  private scroller: HTMLElement | null = null;
  private reduced = false;

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("pointerdown", this.onDown);
    this.addEventListener("dragstart", this.onNativeDrag);
  }

  disconnectedCallback(): void {
    this.removeEventListener("pointerdown", this.onDown);
    this.removeEventListener("dragstart", this.onNativeDrag);
    this.finish(false);
    super.disconnectedCallback();
  }

  private onNativeDrag = (e: Event) => e.preventDefault();

  private onDown = (e: PointerEvent) => {
    if (this.disabled || this.pointerId !== null) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    this.pointerId = e.pointerId;
    this.touch = e.pointerType === "touch";
    this.startX = this.x = e.clientX;
    this.startY = this.y = e.clientY;
    window.addEventListener("pointermove", this.onMove, true);
    window.addEventListener("pointerup", this.onUp, true);
    window.addEventListener("pointercancel", this.onCancel, true);
    window.addEventListener("keydown", this.onKey, true);
    window.addEventListener("touchmove", this.onTouchMove, { capture: true, passive: false });
    if (this.touch) this.holdTimer = window.setTimeout(() => this.activate(), Math.max(0, this.holdDelay));
  };

  /** Une fois le glisser lancé au doigt, la page ne doit plus défiler sous lui. */
  private onTouchMove = (e: TouchEvent) => {
    if (this.active && e.cancelable) e.preventDefault();
  };

  private onMove = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    this.x = e.clientX;
    this.y = e.clientY;
    const dx = this.x - this.startX;
    const dy = this.y - this.startY;
    if (!this.active) {
      if (this.touch) {
        if (movedBeyond(dx, dy, TOUCH_SLOP)) this.reset();
      } else if (movedBeyond(dx, dy, MOUSE_THRESHOLD)) this.activate();
      return;
    }
    e.preventDefault();
    this.follow();
  };

  private onUp = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    this.finish(this.active && this.state === "valid");
  };

  /** Le navigateur reprend le geste (défilement avant la fin de l'appui long) : abandon sans rien envoyer. */
  private onCancel = (e: PointerEvent) => {
    if (e.pointerId !== this.pointerId) return;
    if (this.active) this.finish(false);
    else this.reset();
  };

  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && this.active) {
      e.preventDefault();
      this.finish(false);
    }
  };

  private activate(): void {
    if (this.active || this.pointerId === null) return;
    this.holdTimer = null;
    this.active = true;
    this.reduced = matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const r = this.getBoundingClientRect();
    this.grabDX = this.startX - r.left;
    this.grabDY = this.startY - r.top;
    this.scroller = scrollParent(this);
    // L'élément d'origine reste en place, estompé et cerné : on voit d'où l'on part.
    this.sourceStyle = this.getAttribute("style");
    this.setAttribute("style", `${this.sourceStyle ? this.sourceStyle + ";" : ""}opacity:.38;outline:1.5px dashed color-mix(in srgb, var(--sc-base-content, #000) 40%, transparent);outline-offset:-2px;`);
    this.buildGhost(r);
    for (const z of zones) if (z.group === this.group) z.look(z.dropId === this.origin ? "origin" : z.disabled ? "idle" : "available");
    document.documentElement.style.cursor = "grabbing";
    if (navigator.vibrate && this.touch) navigator.vibrate(12);
    this.follow();
    this.raf = requestAnimationFrame(this.tick);
  }

  private buildGhost(r: DOMRect): void {
    const cs = getComputedStyle(this);
    const v = (name: string, fallback: string) => cs.getPropertyValue(name).trim() || fallback;
    const ghost = document.createElement("div");
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText = [
      "position:fixed;left:0;top:0;z-index:2147483000;pointer-events:none;box-sizing:border-box",
      `width:${Math.max(120, r.width)}px;min-height:${r.height}px`,
      `padding:8px 10px;border-radius:${v("--sc-rounded", "6px")}`,
      `background:${v("--sc-base", "#fff")};color:${v("--sc-base-content", "#111")}`,
      `font-family:${cs.fontFamily};font-size:13px;font-weight:600;line-height:1.3`,
      "box-shadow:0 12px 32px -8px rgb(0 0 0 / .35),0 0 0 1px rgb(0 0 0 / .08)",
      this.reduced ? "" : "transform-origin:top left;transition:opacity .15s",
    ].join(";");
    const title = document.createElement("div");
    title.textContent = this.label || this.textContent?.trim().slice(0, 60) || "";
    title.style.cssText = "white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
    const badge = document.createElement("div");
    badge.style.cssText = "margin-top:6px;font-size:12px;font-weight:500;display:inline-block;padding:2px 6px;border-radius:4px";
    ghost.append(title, badge);
    themeHost(this).appendChild(ghost);
    this.ghost = ghost;
    this.badge = badge;
  }

  private tick = () => {
    if (!this.active) return;
    // Défilement automatique près des bords : la page, puis le conteneur qui défile (agenda large, liste).
    const vy = this.y < EDGE ? -12 : this.y > innerHeight - EDGE ? 12 : 0;
    if (vy) window.scrollBy(0, vy);
    const sc = this.scroller;
    let moved = vy !== 0;
    if (sc) {
      const b = sc.getBoundingClientRect();
      const vx = this.x < b.left + EDGE ? -14 : this.x > b.right - EDGE ? 14 : 0;
      const vy2 = this.y < b.top + EDGE ? -12 : this.y > b.bottom - EDGE ? 12 : 0;
      if (vx || vy2) {
        sc.scrollBy(vx, vy2);
        moved = true;
      }
    }
    if (moved) this.follow();
    this.raf = requestAnimationFrame(this.tick);
  };

  /** Place l'étiquette sous le pointeur et met à jour la zone survolée (apparence + message). */
  private follow(): void {
    if (!this.ghost || !this.badge) return;
    const tilt = this.reduced ? "" : " rotate(1.5deg) scale(1.02)";
    this.ghost.style.transform = `translate(${this.x - this.grabDX}px, ${this.y - this.grabDY}px)${tilt}`;
    const list = [...zones].filter((z) => z.group === this.group && z.isConnected);
    const info = pickDropZone(list.map((z) => z.info()), this.x, this.y, this.group);
    const zone = info ? (list.find((z) => z.dropId === info.id) ?? null) : null;
    const state = dropStateFor(info, this.origin);
    if (zone !== this.zone || state !== this.state) {
      const prev = this.zone;
      if (prev) prev.look(prev.dropId === this.origin ? "origin" : prev.disabled ? "idle" : "available");
      if (zone) zone.look(state === "valid" ? "valid" : state === "blocked" ? "blocked" : "origin");
      this.zone = zone;
      this.state = state;
      const blocked = (zone?.disabledLabel || "").trim() || this.blockedLabel;
      this.badge.textContent = dropMessage(state, zone?.label ?? "", { hint: this.hint, origin: this.originLabel, blocked });
      const tone = state === "valid" ? "var(--sc-primary, #2563eb)" : state === "blocked" ? "var(--sc-danger, #dc2626)" : "";
      this.badge.style.background = tone ? `color-mix(in srgb, ${tone} 14%, transparent)` : "color-mix(in srgb, currentColor 8%, transparent)";
      this.badge.style.color = tone || "inherit";
    }
  }

  /** Fin du geste : `drop` vrai = dépôt valide (action envoyée) ; sinon retour à l'origine. */
  private finish(drop: boolean): void {
    const wasActive = this.active;
    const zone = this.zone;
    const ghost = this.ghost;
    if (drop && zone) {
      const payload = { from: this.dragId, to: zone.dropId };
      if (this.target && this.type) dispatch(this.target, { type: this.type, payload });
      this.dispatchEvent(new CustomEvent("sonic-drop", { detail: payload, bubbles: true, composed: true }));
    }
    if (ghost) {
      const back = drop && zone ? zone.getBoundingClientRect() : this.getBoundingClientRect();
      if (this.reduced) ghost.remove();
      else {
        ghost.style.transition = "transform .16s ease-out, opacity .16s ease-out";
        ghost.style.transform = `translate(${back.left}px, ${back.top}px)`;
        ghost.style.opacity = "0";
        window.setTimeout(() => ghost.remove(), 180);
      }
    }
    for (const z of zones) z.look("idle");
    if (this.sourceStyle !== null) this.setAttribute("style", this.sourceStyle);
    else if (wasActive) this.removeAttribute("style");
    if (wasActive) {
      document.documentElement.style.cursor = "";
      // Le relâchement d'un glisser ne doit pas aussi « cliquer » l'élément (ouvrir sa fenêtre, par exemple).
      const swallow = (e: Event) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 400);
    }
    this.reset();
  }

  private reset(): void {
    if (this.holdTimer !== null) clearTimeout(this.holdTimer);
    if (this.raf) cancelAnimationFrame(this.raf);
    this.holdTimer = null;
    this.raf = 0;
    this.pointerId = null;
    this.active = false;
    this.ghost = null;
    this.badge = null;
    this.zone = null;
    this.state = "none";
    this.sourceStyle = null;
    this.scroller = null;
    window.removeEventListener("pointermove", this.onMove, true);
    window.removeEventListener("pointerup", this.onUp, true);
    window.removeEventListener("pointercancel", this.onCancel, true);
    window.removeEventListener("keydown", this.onKey, true);
    window.removeEventListener("touchmove", this.onTouchMove, true);
  }

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-drag": SonicDrag;
    "sonic-drop": SonicDrop;
  }
}
