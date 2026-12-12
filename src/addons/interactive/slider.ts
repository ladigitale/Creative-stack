import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import HTML from "@supersoniks/concorde/core/utils/HTML";
import { dp } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp } from "../../shared/audio/dp";

/**
 * Curseur de réglage : libellé, valeur affichée (unité) et glissière qui écrit un **nombre** dans un DataProvider
 * (`formDataProvider` + `name`, chemin pointé accepté : `name="photo.lum"`), et suit la valeur si elle change
 * ailleurs. Contrairement à `sonic-input type="range"` (qui écrit une chaîne), la valeur reste numérique : les
 * réducteurs et expressions JSONata peuvent calculer dessus.
 */
@customElement("sonic-slider")
export class SonicSlider extends LitElement {
  static styles = css`
    :host { display: block; min-width: 0; }
    .head { display: flex; align-items: baseline; gap: 8px; margin-bottom: 2px; }
    .lab { flex: 1; min-width: 0; font-size: var(--sonic-slider-label-size, 12.5px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .val { font: 600 12px/1 var(--sonic-slider-value-font, ui-monospace, monospace); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .unit { opacity: 0.6; font-size: 10px; white-space: pre; }
    input { width: 100%; margin: 0; height: 28px; accent-color: var(--sc-primary, currentColor); cursor: pointer; touch-action: pan-y; }
    input:disabled { cursor: default; opacity: 0.5; }
  `;

  /** DataProvider écrit (défaut : celui de l'ancêtre `formDataProvider` / `dataProvider`). */
  @property({ type: String }) formDataProvider = "";
  /** Clé écrite, chemin pointé accepté. */
  @property({ type: String }) name = "";
  @property({ type: String }) label = "";
  @property({ type: String }) unit = "";
  @property({ type: Number }) min = 0;
  @property({ type: Number }) max = 100;
  @property({ type: Number }) step = 1;
  /** Décimales affichées (défaut : celles du pas). */
  @property({ type: Number }) decimals = -1;
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Sans séparateur de milliers (année, code) : 2024 et non 2 024. */
  @property({ type: Boolean, attribute: "no-grouping" }) noGrouping = false;
  /** Valeur montrée tant que le DataProvider n'en a pas (défaut d'un paramètre jamais réglé). */
  @property({ type: Number }) value = NaN;
  /**
   * Affichage seulement : valeur montrée = valeur × `display-factor` + `display-offset` (une fraction 0..1 montrée en
   * pour cent avec `display-factor="100"`, un quart de tour en degrés avec `90`). La valeur écrite, `min`, `max` et
   * `step` restent dans l'unité du DataProvider.
   */
  @property({ type: Number, attribute: "display-factor" }) displayFactor = 1;
  @property({ type: Number, attribute: "display-offset" }) displayOffset = 0;

  @state() private current: number | null = null;
  private stop: (() => void) | null = null;
  private path = "";

  connectedCallback(): void {
    super.connectedCallback();
    this.bind();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop?.();
    this.stop = null;
  }

  protected updated(changed: Map<string, unknown>): void {
    if (changed.has("formDataProvider") || changed.has("name")) this.bind();
  }

  private providerId(): string {
    const own = this.formDataProvider?.trim();
    if (own) return own;
    return HTML.getAncestorAttributeValue(this, "formDataProvider") || HTML.getAncestorAttributeValue(this, "dataProvider") || "";
  }

  private bind(): void {
    const id = this.providerId();
    const key = this.name?.trim();
    const path = id && key ? `${id}.${key}` : "";
    if (path === this.path && this.stop) return;
    this.stop?.();
    this.stop = null;
    this.path = path;
    if (!path) return;
    this.stop = listenDp(path, (v) => {
      const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
      this.current = Number.isFinite(n) ? n : null;
    });
  }

  private clamp(v: number): number {
    const lo = Math.min(this.min, this.max), hi = Math.max(this.min, this.max);
    return Math.min(hi, Math.max(lo, v));
  }

  private onInput(e: Event): void {
    const n = Number((e.target as HTMLInputElement).value);
    if (!Number.isFinite(n) || !this.path) return;
    const v = this.clamp(n);
    this.current = v;
    (dp(this.path) as unknown as { set: (v: unknown) => void }).set(v);
    this.dispatchEvent(new CustomEvent("sonic-slider", { detail: { value: v }, bubbles: true, composed: true }));
  }

  private factor(): number {
    return Number.isFinite(this.displayFactor) && this.displayFactor !== 0 ? this.displayFactor : 1;
  }

  private offset(): number {
    return Number.isFinite(this.displayOffset) ? this.displayOffset : 0;
  }

  /** Décimales affichées : `decimals`, sinon celles du pas mis à l'échelle de l'affichage (0,05 × 100 → 0). */
  private digits(): number {
    if (this.decimals >= 0) return Math.min(6, this.decimals);
    const s = String(Number(Math.abs(this.step * this.factor()).toPrecision(12)));
    const i = s.indexOf(".");
    return i < 0 ? 0 : Math.min(6, s.length - i - 1);
  }

  /** Espace avant l'unité : insécable fine (« 10 % », « 6 têtes »), aucune pour les signes collés au nombre (« 45° »). */
  private gap(): string {
    return /^[°′″']/.test(this.unit) ? "" : "\u202f";
  }

  render() {
    const known = this.current ?? (Number.isFinite(this.value) ? this.value : null);
    const v = known === null ? this.clamp(this.min) : this.clamp(known);
    const d = this.digits();
    // + 0 : pas de « -0 » affiché quand l'échelle arrondit une petite valeur négative.
    const num = Number((v * this.factor() + this.offset()).toFixed(d)) + 0;
    const shown = known === null ? "–" : num.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: !this.noGrouping });
    const unit = this.unit ? this.gap() + this.unit : "";
    return html`
      <div class="head" part="head">
        ${this.label ? html`<span class="lab" part="label">${this.label}</span>` : nothing}
        <span class="val" part="value">${shown}${this.unit ? html`<span class="unit">${unit}</span>` : nothing}</span>
      </div>
      <input part="input" type="range" .min=${String(this.min)} .max=${String(this.max)} .step=${String(this.step)} .value=${String(v)}
        ?disabled=${this.disabled} aria-label=${this.label || this.name} aria-valuetext=${shown + unit} @input=${(e: Event) => this.onInput(e)} />
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-slider": SonicSlider;
  }
}
