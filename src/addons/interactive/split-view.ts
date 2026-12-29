import { LitElement, css, html, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp } from "../../shared/audio/dp";

const tagName = "sonic-split-view";

export const SPLIT_MODES = ["split", "edit", "visual"] as const;
export type SplitMode = (typeof SPLIT_MODES)[number];
export type SplitViewState = { mode: SplitMode; idle: boolean };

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

  /** État `{mode, idle}` (défaut `<id>State`). */
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  @property({ state: true }) private asked: unknown = undefined;
  @property({ state: true }) private awake = true;
  @property({ state: true }) private flash = false;

  private stopMode: VoidFunction | null = null;
  private stopFlash: VoidFunction | null = null;
  private idleTimer = 0;
  private flashTimer = 0;
  private flashed: string | null = null;
  private kept = 0;

  get current(): SplitMode {
    return splitMode(this.asked, splitMode(this.mode));
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("pointerdown", this.wake, true);
    window.addEventListener("keydown", this.wake, true);
    if (this.hasUpdated) {
      this.listenMode();
      this.listenFlash();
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
    super.disconnectedCallback();
  }

  private listenMode(): void {
    this.stopMode?.();
    const path = this.modeFrom.trim();
    this.stopMode = path ? listenDp(path, (v) => (this.asked = v)) : null;
    if (!path) this.asked = undefined;
  }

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
    return html`
      <div class="top" part="top">
        <div class="scene ${idle ? "asleep" : ""}" part="scene">
          <div class="visual"><slot name="visual"></slot></div>
          <div class="tools ${idle ? "off" : ""}"><slot name="tools"></slot></div>
          <div class="title ${idle && !this.flash ? "off" : ""}"><slot name="title"></slot></div>
        </div>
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
