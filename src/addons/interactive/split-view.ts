import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp } from "../../shared/audio/dp";

const tagName = "sonic-split-view";

export const SPLIT_MODES = ["split", "edit", "visual"] as const;
export type SplitMode = (typeof SPLIT_MODES)[number];
export type SplitViewState = { mode: SplitMode; idle: boolean };

/** Part de l'écran donnée au visuel partagé : au-delà, on passe au visuel seul ; en deçà, à l'édition seule. */
const SHARE_MIN = 0.16;
const SHARE_MAX = 0.75;

/** Où finit une poignée lâchée à cette part de la hauteur de l'écran. */
export function splitAt(share: number): { mode: SplitMode; share: number } {
  const mode = share < 0.1 ? "edit" : share > 0.82 ? "visual" : "split";
  return { mode, share: Math.min(SHARE_MAX, Math.max(SHARE_MIN, share)) };
}

export function splitMode(value: unknown, fallback: SplitMode = "split"): SplitMode {
  return SPLIT_MODES.includes(value as SplitMode) ? (value as SplitMode) : fallback;
}

/**
 * Vue partagée entre un visuel et son édition : les deux (`split`), l'édition seule (`edit`) ou le visuel
 * seul (`visual`). Indépendant du plein écran du navigateur (`sonic-fullscreen`), qui s'ajoute dans tous les modes.
 *
 * Places : `visual` (canvas, vidéo…), `title`, `tools` (barre de commandes, gardée dans les trois modes),
 * `head` (outils d'édition collés sous le visuel), et le contenu par défaut (l'édition, qui défile).
 *
 * En mode `visual`, le titre et la barre s'effacent après `idle-ms` sans geste et reviennent à l'appui ou au
 * clavier ; ils restent tant qu'un `sonic-pop` y est ouvert. Un changement de `flash-from` remontre le titre seul.
 *
 * Avec `size-from`, une poignée sépare les deux : on la tire pour donner plus ou moins de place au visuel, et
 * jusqu'au bout pour n'en garder qu'un (elle reste au bord pour revenir). Flèches au clavier, double appui : taille de départ.
 *
 * En mode `edit`, le visuel reste monté et garde sa taille, seulement caché : enregistrement et diffusion continuent.
 */
@customElement(tagName)
export class SonicSplitView extends LitElement {
  static styles = css`
    :host { display: block; }
    .top { position: sticky; top: 0; z-index: var(--split-z, 20); background: var(--sc-base, #000); }
    .scene { position: relative; height: var(--split-height, clamp(150px, 30svh, 480px)); background: #000; }
    .visual { position: absolute; inset: 0; }
    .title, .tools { transition: opacity .35s, visibility 0s; }
    :host([data-mode="visual"]) .scene { height: 100svh; height: 100dvh; }
    :host([data-mode="visual"]) .head, :host([data-mode="visual"]) .body { display: none; }
    :host([data-mode="edit"]) .scene { height: auto; }
    :host([data-mode="edit"]) .visual { inset: 0 0 auto; height: var(--split-height, clamp(150px, 30svh, 480px)); visibility: hidden; pointer-events: none; }
    :host([data-mode="edit"]) .title { display: none; }
    :host([data-mode="split"]) .tools, :host([data-mode="visual"]) .tools { position: absolute; left: 0; right: 0; bottom: 0; }
    .off { opacity: 0; visibility: hidden; pointer-events: none; transition: opacity .7s, visibility 0s .7s; }
    .asleep { cursor: none; }
    .grip { position: relative; height: 18px; display: grid; place-items: center; cursor: ns-resize; touch-action: none; user-select: none; -webkit-user-select: none; outline: none; -webkit-tap-highlight-color: transparent; transition: opacity .35s; }
    .grip::before { content: ""; position: absolute; inset: -8px 0; }
    .grip::after { content: ""; width: 44px; height: 5px; border-radius: 3px; background: var(--sc-base-content, #fff); opacity: .45; transition: opacity .2s, width .2s; }
    .grip:hover::after, .grip:focus-visible::after, .grip.held::after { opacity: .95; width: 64px; }
    :host([data-mode="visual"]) .grip { position: absolute; left: 0; right: 0; bottom: 0; z-index: 1; }
    :host([data-mode="visual"]) .sized .tools { padding-bottom: 14px; }
    :host([data-mode="visual"]) .sized .title { position: absolute; inset: 0 0 14px; pointer-events: none; }
    .title ::slotted(*) { pointer-events: auto; }
    @media (prefers-reduced-motion: reduce) { .title, .tools, .off { transition: none; } }
  `;

  /** Mode de départ, et repli quand `mode-from` est vide ou inconnu. */
  @property({ type: String }) mode: SplitMode = "split";

  /** Chemin de DataProvider du mode (`split`, `edit`, `visual`). */
  @property({ type: String, attribute: "mode-from" }) modeFrom = "";

  /** Repos avant l'effacement du titre et des outils, en ms (0 : jamais). */
  @property({ type: Number, attribute: "idle-ms" }) idleMs = 3500;

  /** Chemin de DataProvider dont chaque changement remontre le titre. */
  @property({ type: String, attribute: "flash-from" }) flashFrom = "";

  /** Durée du titre remontré, en ms. */
  @property({ type: Number, attribute: "flash-ms" }) flashMs = 5000;

  /** Chemin de DataProvider de la part de l'écran donnée au visuel (0 à 1) : fait paraître la poignée, qui l'écrit avec `mode-from`. */
  @property({ type: String, attribute: "size-from" }) sizeFrom = "";

  /** Chemin de DataProvider du nom de la poignée, lu par les lecteurs d'écran. */
  @property({ type: String, attribute: "size-label-from" }) sizeLabelFrom = "";

  /** État `{mode, idle}` (défaut `<id>State`). */
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  @property({ state: true }) private asked: unknown = undefined;
  @property({ state: true }) private awake = true;
  @property({ state: true }) private flash = false;

  @property({ state: true }) private share: unknown = undefined;
  @property({ state: true }) private sizeLabel = "";
  /** Part suivie pendant qu'on tient la poignée. */
  @property({ state: true }) private held: number | null = null;

  private stopSize: VoidFunction[] = [];
  private grab = { y: 0, share: 0, moved: false };
  private stopMode: VoidFunction | null = null;
  private stopFlash: VoidFunction | null = null;
  private idleTimer = 0;
  private flashTimer = 0;
  private flashed: string | null = null;
  private kept = 0;

  get current(): SplitMode {
    if (this.held !== null) return "split";
    return splitMode(this.asked, splitMode(this.mode));
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("pointerdown", this.wake, true);
    window.addEventListener("keydown", this.wake, true);
    if (this.hasUpdated) {
      this.listenMode();
      this.listenFlash();
      this.listenSize();
      this.wake();
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("pointerdown", this.wake, true);
    window.removeEventListener("keydown", this.wake, true);
    clearTimeout(this.idleTimer);
    clearTimeout(this.flashTimer);
    this.stopMode?.();
    this.stopFlash?.();
    this.stopMode = this.stopFlash = null;
    this.stopSize.forEach((stop) => stop());
    this.stopSize = [];
    this.held = null;
    super.disconnectedCallback();
  }

  private listenMode(): void {
    this.stopMode?.();
    const path = this.modeFrom.trim();
    this.stopMode = path ? listenDp(path, (v) => (this.asked = v)) : null;
    if (!path) this.asked = undefined;
  }

  private listenSize(): void {
    this.stopSize.forEach((stop) => stop());
    this.stopSize = [];
    const size = this.sizeFrom.trim();
    const label = this.sizeLabelFrom.trim();
    if (size) this.stopSize.push(listenDp(size, (v) => (this.share = v)));
    if (label) this.stopSize.push(listenDp(label, (v) => (this.sizeLabel = typeof v === "string" ? v : "")));
  }

  /** Part de l'écran prise par le visuel en ce moment. */
  private shown(): number {
    const mode = this.current;
    if (mode === "visual") return 1;
    if (mode === "edit") return 0;
    if (typeof this.share === "number" && this.share > 0) return splitAt(this.share).share;
    return (this.shadowRoot?.querySelector(".scene")?.getBoundingClientRect().height ?? 0) / window.innerHeight || 0.3;
  }

  private commit(share: number): void {
    const to = splitAt(share);
    const mode = this.modeFrom.trim();
    if (to.mode === "split") {
      set(this.sizeFrom.trim(), Math.round(to.share * 1000) / 1000);
    }
    if (mode) set(mode, to.mode);
    else this.mode = to.mode;
  }

  private onGrab = (e: PointerEvent): void => {
    if (e.button > 0) return;
    this.grab = { y: e.clientY, share: this.shown(), moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    this.addEventListener("pointermove", this.onDrag);
  };

  private onDrag = (e: PointerEvent): void => {
    const dy = e.clientY - this.grab.y;
    if (!this.grab.moved && Math.abs(dy) < 4) return;
    this.grab.moved = true;
    this.held = Math.min(1, Math.max(0, this.grab.share + dy / window.innerHeight));
  };

  private onDrop = (e: PointerEvent): void => {
    this.removeEventListener("pointermove", this.onDrag);
    const share = this.held;
    this.held = null;
    if (share !== null && e.type === "pointerup") this.commit(share);
  };

  private onKey = (e: KeyboardEvent): void => {
    const way = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!way) return;
    e.preventDefault();
    const now = this.shown();
    // depuis un bord, la première flèche rouvre le partage ; au bord du partage, elle le referme
    if (now === 0 || now === 1) return void ((now === 0) === way > 0 && this.commit(now === 0 ? SHARE_MIN : SHARE_MAX));
    const next = now + way * 0.06;
    this.commit(next < SHARE_MIN - 0.03 ? 0 : next > SHARE_MAX + 0.03 ? 1 : next);
  };

  /** Double appui : la taille et le partage de départ. */
  private onReset = (): void => {
    set(this.sizeFrom.trim(), 0);
    if (this.modeFrom.trim()) set(this.modeFrom.trim(), "split");
    else this.mode = "split";
  };

  private listenFlash(): void {
    this.stopFlash?.();
    this.flashed = null;
    const path = this.flashFrom.trim();
    this.stopFlash = path
      ? listenDp(path, (v) => {
          if (v === undefined || v === null || v === "") return;
          const next = JSON.stringify(v);
          const first = this.flashed === null;
          if (next === this.flashed) return;
          this.flashed = next;
          if (first || this.current !== "visual") return;
          this.flash = true;
          clearTimeout(this.flashTimer);
          this.flashTimer = window.setTimeout(() => (this.flash = false), Math.max(0, this.flashMs));
        })
      : null;
  }

  private wake = (): void => {
    this.awake = true;
    clearTimeout(this.idleTimer);
    if (this.current !== "visual" || !(this.idleMs > 0)) return;
    this.idleTimer = window.setTimeout(() => {
      if (this.busy()) this.wake();
      else this.awake = false;
    }, this.idleMs);
  };

  /** Un menu ouvert ou le clavier dans les commandes : elles restent. */
  private busy(): boolean {
    for (const el of this.querySelectorAll(':scope > [slot="title"], :scope > [slot="tools"]')) {
      if (el.querySelector(":focus-visible")) return true;
      for (const pop of [el, ...el.querySelectorAll("sonic-pop")]) if ((pop as { open?: unknown }).open === true) return true;
    }
    return false;
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("modeFrom")) this.listenMode();
    const mode = this.current;
    const before = this.dataset.mode;
    if (before === mode) return;
    if (mode === "visual") this.kept = window.scrollY;
    this.dataset.mode = mode;
    this.flash = false;
    this.wake();
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has("flashFrom")) this.listenFlash();
    if (changed.has("sizeFrom") || changed.has("sizeLabelFrom")) this.listenSize();
    const mode = this.current;
    // retour du visuel seul : l'édition est retrouvée là où elle était
    if (mode !== "visual" && this.kept) {
      const y = this.kept;
      this.kept = 0;
      requestAnimationFrame(() => window.scrollTo(0, y));
    }
    const out = this.outDataProvider.trim() || (this.id ? `${this.id}State` : "");
    const idle = mode === "visual" && !this.awake;
    const key = `${out} ${mode} ${idle}`;
    if (!out || key === this.told) return;
    this.told = key;
    set(out, { mode, idle } satisfies SplitViewState);
  }

  private told = "";

  render() {
    const idle = this.current === "visual" && !this.awake;
    const sized = Boolean(this.sizeFrom.trim());
    const share = this.held ?? (sized && this.current === "split" && typeof this.share === "number" && this.share > 0 ? splitAt(this.share).share : null);
    const height = share === null ? nothing : `--split-height:${this.held === null ? "" : "max(56px,"}${(share * 100).toFixed(2)}svh${this.held === null ? "" : ")"}`;
    return html`
      <div class="top ${sized ? "sized" : ""}" part="top">
        <div class="scene ${idle ? "asleep" : ""}" part="scene" style=${height}>
          <div class="visual"><slot name="visual"></slot></div>
          <div class="tools ${idle ? "off" : ""}"><slot name="tools"></slot></div>
          <div class="title ${idle && !this.flash ? "off" : ""}"><slot name="title"></slot></div>
        </div>
        ${sized
          ? html`<div
              class="grip ${idle ? "off" : ""} ${this.held === null ? "" : "held"}"
              part="grip"
              role="separator"
              aria-orientation="horizontal"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${Math.round((this.held ?? (this.current === "visual" ? 1 : this.current === "edit" ? 0 : (share ?? 0.3))) * 100)}
              aria-label=${this.sizeLabel || nothing}
              title=${this.sizeLabel || nothing}
              tabindex="0"
              @pointerdown=${this.onGrab}
              @pointerup=${this.onDrop}
              @pointercancel=${this.onDrop}
              @keydown=${this.onKey}
              @dblclick=${this.onReset}
            ></div>`
          : nothing}
        <div class="head"><slot name="head"></slot></div>
      </div>
      <div class="body"><slot></slot></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-split-view": SonicSplitView;
  }
}
