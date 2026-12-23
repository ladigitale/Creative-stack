import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { listenDp } from "../../shared/audio/dp";
import { extensionFor, ONNX_MIME } from "../../shared/media/record";
import { encodeOnnx } from "../../shared/onnx";

const tagName = "sonic-media-download";

/**
 * Lien de téléchargement d'un média produit dans la page (photo, prise audio, export vidéo) ou d'un texte
 * qu'elle a calculé (SVG d'un plan, G-code, CSV…).
 * `source` = chemin DP d'un SonicMediaRef (`exportState.last`, `camState.snapshot`…), d'un texte, ou d'un objet
 * `{svg}`, `{gcode}` (texte ou lignes), `{text, mime?, name?}`, `{onnx, name?}` (réseau décrit en JSON).
 * Seules les URL `blob:` sont acceptées, et les textes deviennent un fichier `blob:` créé ici : on ne télécharge
 * que ce que la page a créé, jamais une adresse venue des données.
 */
const MAX_TEXT = 20 * 1024 * 1024;

type Ref = { url: string; mime: string; name?: string };

/** Texte à enregistrer lu dans la valeur d'un DataProvider, avec son type déduit ; `null` si ce n'en est pas un. */
export function textPayload(v: unknown, mime = ""): { text: string; mime: string; name?: string } | null {
  let text: string | null = null, kind = "", name: string | undefined;
  if (typeof v === "string") text = v;
  else if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o.url === "string") return null;
    if (typeof o.svg === "string") { text = o.svg; kind = "image/svg+xml"; }
    else if (typeof o.gcode === "string" || Array.isArray(o.gcode)) {
      text = Array.isArray(o.gcode) ? o.gcode.map(String).join("\n") + "\n" : String(o.gcode);
      kind = "text/x-gcode";
    } else if (typeof o.text === "string") text = o.text;
    if (typeof o.mime === "string" && o.mime) kind = o.mime;
    if (typeof o.name === "string" && o.name) name = o.name;
  }
  if (text === null || !text.length || text.length > MAX_TEXT) return null;
  if (!kind) kind = /^\s*(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*<svg[\s>]/i.test(text) ? "image/svg+xml" : "text/plain";
  return { text, mime: mime || kind, name };
}

@customElement(tagName)
export class SonicMediaDownload extends LitElement {
  static styles = css`
    :host {
      display: contents;
    }
    a {
      color: inherit;
      font: inherit;
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      padding: 0.6em 1.2em;
      border-radius: 999px;
      border: 1px solid currentColor;
      text-decoration: none;
    }
  `;

  @property({ type: String })
  source = "";

  /** Nom du fichier, sans extension (déduite du format). Absent : nom porté par le média (`name`), sinon « creation ». */
  @property({ type: String })
  filename = "";

  @property({ type: String })
  label = "Télécharger";

  /** Type du fichier pour une source texte (sinon déduit : `image/svg+xml`, `text/x-gcode`, `text/plain`). */
  @property({ type: String })
  mime = "";

  /**
   * Téléchargement automatique : chaque NOUVEAU média publié dans `source` (url différente de la précédente)
   * est téléchargé tout de suite ; la valeur présente au branchement ne l'est pas. Sans lien affiché :
   * un bouton à côté déclenche la production (ex. `save` d'un sonic-shader), le fichier part dès qu'il est prêt.
   */
  @property({ type: Boolean })
  auto = false;

  /**
   * Comme `auto`, mais seulement pour le média demandé par un clic sur le contenu (slot) : le clic arme le
   * téléchargement, une action autour produit le média, le PROCHAIN publié dans `source` part. Plusieurs boutons
   * peuvent ainsi partager une même production (télécharger, partager) sans que chacun ne parte à chaque fois.
   */
  @property({ type: Boolean })
  wait = false;

  private pendingUntil = 0;
  /** Vrai pendant le clic du lien temporaire : il remonte jusqu'ici et ne doit pas réarmer `wait`. */
  private selfClick = false;
  private onClick = (): void => { if (this.wait && !this.selfClick) this.pendingUntil = Date.now() + 20000; };

  private seen: string | null | undefined = undefined;

  @state()
  private ref: Ref | null = null;

  /** URL `blob:` créée ici pour une source texte, libérée au texte suivant et au débranchement. */
  private ownUrl: string | null = null;
  private ownText: string | null = null;
  private onnxError = "";

  private unsub: (() => void) | null = null;

  connectedCallback(): void {
    super.connectedCallback();
    // En capture : armé avant qu’une action du contenu ne produise le média, même dans le même clic.
    this.addEventListener("click", this.onClick, true);
    if (this.hasUpdated) this.listen();
  }

  disconnectedCallback(): void {
    this.removeEventListener("click", this.onClick, true);
    this.unsub?.();
    this.unsub = null;
    if (this.ownUrl && this.ref?.url === this.ownUrl) this.ref = null;
    this.releaseText();
    this.seen = undefined;
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string | number | symbol, unknown>): void {
    if (changed.has("source")) this.listen();
  }

  private listen(): void {
    this.unsub?.();
    this.unsub = this.source
      ? listenDp(this.source, (v) => {
          const r = v as { url?: unknown; mime?: unknown; name?: unknown } | null;
          this.ref = r && typeof r === "object" && typeof r.url === "string" && /^blob:/.test(r.url)
            ? { url: r.url, mime: String(r.mime ?? ""), name: typeof r.name === "string" ? r.name : undefined }
            : this.fromOnnx(v) ?? this.fromText(v);
          if (this.ownUrl && this.ref?.url !== this.ownUrl) this.releaseText();
          const url = this.ref?.url ?? null;
          const first = this.seen === undefined;
          const fresh = url !== this.seen;
          this.seen = url;
          if (this.auto && !first && fresh && this.ref) this.download(this.ref);
          else if (this.wait && !first && fresh && this.ref && Date.now() < this.pendingUntil) {
            this.pendingUntil = 0;
            this.download(this.ref);
          }
        })
      : null;
  }

  private fromText(v: unknown): Ref | null {
    const t = textPayload(v, this.mime);
    if (!t || typeof URL.createObjectURL !== "function") return null;
    return { url: this.ownFile(t.text, t.mime, () => t.text), mime: t.mime, name: t.name };
  }

  /** `{onnx: {...}}` : fichier binaire encodé ici ; description invalide = pas de fichier, raison en console. */
  private fromOnnx(v: unknown): Ref | null {
    const o = v as { onnx?: unknown; name?: unknown } | null;
    if (!o || typeof o !== "object" || !o.onnx || typeof o.onnx !== "object" || typeof URL.createObjectURL !== "function") return null;
    try {
      const url = this.ownFile(JSON.stringify(o.onnx), ONNX_MIME, () => encodeOnnx(o.onnx));
      this.onnxError = "";
      return { url, mime: ONNX_MIME, name: typeof o.name === "string" ? o.name : undefined };
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      if (message !== this.onnxError) console.warn(`[sonic-media-download] ${message}`);
      this.onnxError = message;
      return null;
    }
  }

  /** Fichier `blob:` d'un contenu ; le même contenu garde la même URL. */
  private ownFile(content: string, mime: string, build: () => BlobPart): string {
    const key = `${mime}\u0000${content}`;
    if (!this.ownUrl || this.ownText !== key) {
      const blob = new Blob([build()], { type: mime });
      const old = this.ownUrl;
      this.ownUrl = URL.createObjectURL(blob);
      this.ownText = key;
      if (old) URL.revokeObjectURL(old);
    }
    return this.ownUrl;
  }

  /** Libère le fichier texte créé ici (source passée à autre chose, composant débranché). */
  private releaseText(): void {
    if (!this.ownUrl) return;
    if (typeof URL.revokeObjectURL === "function") URL.revokeObjectURL(this.ownUrl);
    this.ownUrl = null;
    this.ownText = null;
  }

  private fileName(mime: string, name?: string): string {
    const own = name ? name.replace(/\.[a-z0-9]{1,5}$/i, "") : "";
    return `${(this.filename || own || "creation").replace(/[^\w.-]+/g, "-")}.${extensionFor(mime)}`;
  }

  /** Lance le téléchargement d'un média (lien temporaire, hors du DOM visible). */
  download(ref: { url: string; mime: string; name?: string } | null = this.ref): void {
    if (!ref) return;
    const a = document.createElement("a");
    a.href = ref.url;
    a.download = this.fileName(ref.mime, ref.name);
    a.style.display = "none";
    (this.shadowRoot ?? this).appendChild(a);
    this.selfClick = true;
    a.click();
    this.selfClick = false;
    a.remove();
  }

  render() {
    if (this.wait) return html`<slot></slot>`;
    if (!this.ref || this.auto) return nothing;
    const name = this.fileName(this.ref.mime, this.ref.name);
    return html`<a part="link" href=${this.ref.url} download=${name}><slot>${this.label}</slot></a>`;
  }
}

export default SonicMediaDownload;
