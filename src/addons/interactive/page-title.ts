import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { listenDp } from "../../shared/audio/dp";

const tagName = "sonic-page-title";

/** Titre d'onglet : la valeur, puis le nom de la page ; le nom seul quand la valeur est vide ou le répète. */
export function pageTitle(value: unknown, name: string): string {
  const text = (typeof value === "string" || typeof value === "number" ? String(value) : "").replace(/\s+/g, " ").trim().slice(0, 120);
  return !text || text === name ? name : name ? `${text} — ${name}` : text;
}

/** Le titre de l'onglet suit un DataProvider (morceau en cours, score, nombre d'alertes). L'ancien revient au retrait. */
@customElement(tagName)
export class SonicPageTitle extends LitElement {
  /** Chemin de DataProvider du titre, ex. `titre.nom`. */
  @property({ type: String }) from = "";
  /** Nom de la page, ajouté après ; par défaut, le titre qu'elle avait. */
  @property({ type: String }) name = "";

  private initial: string | null = null;
  private value: unknown = undefined;
  private stop: VoidFunction | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    if (this.hasUpdated) this.listen();
  }

  disconnectedCallback(): void {
    this.stop?.();
    this.stop = null;
    if (this.initial !== null) document.title = this.initial;
    this.initial = null;
    super.disconnectedCallback();
  }

  protected updated(): void {
    this.listen();
  }

  private listen(): void {
    this.stop?.();
    const path = this.from.trim();
    this.stop = path
      ? listenDp(path, (v) => {
          this.value = v;
          this.show();
        })
      : null;
  }

  private show(): void {
    const next = pageTitle(this.value, this.name.trim() || this.initial || document.title);
    if (this.initial === null) {
      if (next === document.title) return;
      this.initial = document.title;
    }
    document.title = next;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-page-title": SonicPageTitle;
  }
}
