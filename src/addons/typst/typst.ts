import { LitElement, css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { loadTypst, TYPST_FAMILIES, TYPST_TS_VERSION, type TypstDiagnostic } from "./engine";

/** Fichier produit, au format attendu par `sonic-media-download source="…pdf"`. */
export type TypstFile = { url: string; name: string; mime: string; size: number };

export type TypstState = {
  status: "idle" | "loading" | "compiling" | "ready" | "error";
  error: string | null;
  diagnostics: TypstDiagnostic[];
  warnings: string[];
  title: string | null;
  pages: number;
  /** PDF de la dernière compilation réussie (`blob:`). */
  pdf: TypstFile | null;
  /** Vrai quand le texte actuel ne compile pas : aperçu et PDF sont ceux de la dernière version valide. */
  stale: boolean;
  ms: number;
  runs: number;
  engine: string;
  fonts: readonly string[];
};

const IDLE: TypstState = {
  status: "idle", error: null, diagnostics: [], warnings: [], title: null, pages: 0, pdf: null, stale: false, ms: 0, runs: 0,
  engine: `typst.ts ${TYPST_TS_VERSION}`, fonts: TYPST_FAMILIES,
};

/** Taille maximale du texte Typst. */
export const MAX_SOURCE = 1_000_000;
/** Fichiers annexes (images, CSV…) : nombre et taille. */
export const MAX_FILES = 24;
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** Ligne ajoutée avant le texte : `data` = contenu du DataProvider `inputs` (JSON), `none` sinon. */
export const TYPST_PRELUDE = '#let data = json(bytes(sys.inputs.at("data", default: "null")))\n';

/** Texte Typst d'une valeur de DataProvider : chaîne, ou objet {text|typst|source|data}. */
export function typstTextOf(v: unknown): string | null {
  if (typeof v === "string") return v.trim() ? v : null;
  if (Array.isArray(v) && typeof v[0] === "string") return typstTextOf(v[0]);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    for (const k of ["text", "typst", "source", "data"]) if (typeof o[k] === "string" && (o[k] as string).trim()) return o[k] as string;
  }
  return null;
}

/** URL lisible d'une valeur (`blob:`, `https:`, `data:`), ou `{url}`. */
export function fileUrlOf(v: unknown): string | null {
  const u = typeof v === "string" ? v : v && typeof v === "object" ? (v as { url?: unknown }).url : null;
  return typeof u === "string" && /^(blob:|https:|data:)/i.test(u) ? u : null;
}

/** Nom de fichier sûr (sans extension). */
export function safeBaseName(s: string | null | undefined): string {
  const base = String(s ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || "document";
}

/** Chemin d'un fichier annexe : lettres, chiffres, `-_./`, sans remontée. */
export function safeFilePath(name: string): string | null {
  const p = name.replace(/^\/+/, "");
  if (!/^[\w][\w./-]{0,120}$/.test(p) || p.split("/").includes("..")) return null;
  return p;
}

/** Message court d'un diagnostic. */
export function describeDiagnostic(d: TypstDiagnostic): string {
  return `${d.path ? `${d.path}, ` : ""}ligne ${d.line}, colonne ${d.column} : ${d.message}`;
}

/**
 * `sonic-typst` : un document Typst (texte de mise en page, formules, tableaux) compilé dans le navigateur,
 * affiché en aperçu et exporté en PDF.
 *
 * - Texte : attribut `data` ou DataProvider `source` (chaîne, `{text}`, ou fichier ouvert `{url}`).
 * - Données : DataProvider `inputs` → variable `data` du document (`#data.nom`, `#for l in data.lignes […]`).
 * - Fichiers : DataProvider `files` `{"logo.png": url | {url} | {text}}` → `image("logo.png")`, `csv("t.csv")`.
 * - État dans `out-data-provider` ; le PDF dans `…State.pdf` pour `sonic-media-download source="…pdf"`.
 * - Paquets `@preview` indisponibles (pas d'accès réseau du compilateur).
 */
@customElement("sonic-typst")
export class SonicTypst extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .doc {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    img {
      display: block;
      width: 100%;
      max-width: var(--typst-max-width, 100%);
      height: auto;
      background: #fff;
      box-shadow: var(--typst-shadow, 0 1px 3px rgb(0 0 0 / 0.18), 0 8px 24px rgb(0 0 0 / 0.08));
      border-radius: 2px;
    }
  `;

  /** Texte Typst. */
  @property({ type: String }) data = "";
  /** DataProvider du texte (chaîne, `{text}`) ou d'un fichier ouvert (`{url}`) : prioritaire sur `data`. */
  @property({ type: String }) source = "";
  /** DataProvider des données du document, lues par la variable `data`. */
  @property({ type: String }) inputs = "";
  /** DataProvider des fichiers annexes `{nom: url | {url} | {text}}`. */
  @property({ type: String }) files = "";
  /** Nom du PDF sans extension (défaut : titre du document, sinon « document »). */
  @property({ type: String }) name = "";
  /** Afficher l'aperçu (défaut vrai). */
  @property({ type: Boolean }) preview = true;
  /** Délai (ms) avant de recompiler après un changement. */
  @property({ type: Number }) debounce = 250;
  @property({ type: String }) label = "Document";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";

  @state() private image = "";

  stateValue: TypstState = { ...IDLE };
  private unsubs: Array<() => void> = [];
  private timer: ReturnType<typeof setTimeout> | null = null;
  private seq = 0;
  private urls: string[] = [];
  private fileCache = new Map<string, Uint8Array>();
  private gone = false;

  connectedCallback(): void {
    super.connectedCallback();
    this.gone = false;
  }

  disconnectedCallback(): void {
    this.gone = true;
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    if (this.timer) clearTimeout(this.timer);
    this.revoke(this.urls);
    this.urls = [];
    super.disconnectedCallback();
  }

  getState(): TypstState {
    return this.stateValue;
  }

  protected updated(c: Map<string | number | symbol, unknown>): void {
    if (c.has("source") || c.has("inputs") || c.has("files")) this.listen();
    else if (["data", "name", "preview"].some((k) => c.has(k))) this.schedule(0);
  }

  private listen(): void {
    this.unsubs.forEach((u) => u());
    this.unsubs = [];
    for (const dp of [this.source, this.inputs, this.files]) if (dp) this.unsubs.push(listenDp(dp, () => this.schedule()));
    this.schedule(0);
  }

  /** Recompile après `debounce` ms (0 = au prochain tour). */
  schedule(ms = this.debounce): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.timer = null;
      void this.compile();
    }, Math.max(0, Number(ms) || 0));
  }

  private patch(p: Partial<TypstState>): void {
    this.stateValue = { ...this.stateValue, ...p };
    if (this.outDataProvider) set(this.outDataProvider, this.stateValue);
  }

  private async readText(): Promise<string | null> {
    if (this.source) {
      const v = plain(get(this.source));
      const t = typstTextOf(v);
      if (t) return t;
      const url = fileUrlOf(v);
      if (url) {
        const r = await fetch(url);
        if (!r.ok) throw new Error(`fichier Typst illisible (HTTP ${r.status})`);
        return await r.text();
      }
    }
    return this.data.trim() ? this.data : null;
  }

  private async readFiles(): Promise<{ files: Record<string, Uint8Array>; warnings: string[] }> {
    const files: Record<string, Uint8Array> = {};
    const warnings: string[] = [];
    if (!this.files) return { files, warnings };
    const v = plain(get(this.files));
    if (!v || typeof v !== "object" || Array.isArray(v)) return { files, warnings };
    const entries = Object.entries(v as Record<string, unknown>).slice(0, MAX_FILES);
    await Promise.all(
      entries.map(async ([name, value]) => {
        const p = safeFilePath(name);
        if (!p) {
          warnings.push(`fichier ignoré (nom) : ${name.slice(0, 40)}`);
          return;
        }
        const text = value && typeof value === "object" && typeof (value as { text?: unknown }).text === "string" ? (value as { text: string }).text : null;
        if (text !== null) {
          files[p] = new TextEncoder().encode(text);
          return;
        }
        const url = fileUrlOf(value);
        if (!url) {
          warnings.push(`fichier ignoré (ni url ni text) : ${p}`);
          return;
        }
        const cached = this.fileCache.get(url);
        if (cached) {
          files[p] = cached;
          return;
        }
        try {
          const r = await fetch(url);
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const bytes = new Uint8Array(await r.arrayBuffer());
          if (bytes.byteLength > MAX_FILE_BYTES) throw new Error("plus de 10 Mo");
          this.fileCache.set(url, bytes);
          files[p] = bytes;
        } catch (e) {
          warnings.push(`fichier ${p} illisible : ${String((e as Error)?.message ?? e)}`);
        }
      }),
    );
    return { files, warnings };
  }

  private async compile(): Promise<void> {
    const seq = ++this.seq;
    const t0 = performance.now();
    let text: string | null;
    try {
      text = await this.readText();
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    if (seq !== this.seq || this.gone) return;
    if (!text) {
      this.setImage("");
      this.patch({ ...IDLE, runs: this.stateValue.runs });
      return;
    }
    if (text.length > MAX_SOURCE) {
      this.fail(new Error("texte Typst trop long (1 Mo au plus)"));
      return;
    }
    const first = this.stateValue.status === "idle" || (this.stateValue.status === "error" && !this.stateValue.runs);
    this.patch({ status: first ? "loading" : "compiling" });
    let engine;
    try {
      engine = await loadTypst();
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    const { files, warnings } = await this.readFiles();
    if (seq !== this.seq || this.gone) return;
    const inputs = this.inputs ? plain(get(this.inputs)) : null;
    let out;
    try {
      out = await engine.compile({
        source: text, prelude: TYPST_PRELUDE, inputs: { data: JSON.stringify(inputs ?? null) }, files, svg: this.preview, pdf: true,
      });
    } catch (e) {
      if (seq === this.seq) this.fail(e);
      return;
    }
    if (seq !== this.seq || this.gone) return;
    const errors = out.diagnostics.filter((d) => d.severity === "error");
    const warn = [...warnings, ...out.diagnostics.filter((d) => d.severity === "warning").map(describeDiagnostic)].slice(0, 12);
    if (errors.length || !out.pdf) {
      this.patch({
        status: "error", error: errors.length ? describeDiagnostic(errors[0]) : "compilation sans résultat",
        diagnostics: out.diagnostics, warnings: warn, stale: !!this.stateValue.pdf, ms: Math.round(performance.now() - t0),
      });
      return;
    }
    const old = this.urls;
    this.urls = [];
    const base = safeBaseName(this.name || out.title);
    const pdfUrl = this.blobUrl(out.pdf, "application/pdf");
    if (out.svg) this.setImage(this.blobUrl(new TextEncoder().encode(out.svg), "image/svg+xml"));
    else this.setImage("");
    this.revoke(old.filter((u) => u !== this.image));
    this.patch({
      status: "ready", error: null, diagnostics: out.diagnostics, warnings: warn, title: out.title, pages: out.pages,
      pdf: { url: pdfUrl, name: `${base}.pdf`, mime: "application/pdf", size: out.pdf.byteLength }, stale: false,
      ms: Math.round(performance.now() - t0), runs: this.stateValue.runs + 1,
    });
  }

  private blobUrl(bytes: Uint8Array, mime: string): string {
    const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime }));
    this.urls.push(url);
    return url;
  }

  private setImage(url: string): void {
    this.image = url;
  }

  private revoke(urls: string[]): void {
    for (const u of urls) {
      try {
        URL.revokeObjectURL(u);
      } catch {
        /* rien */
      }
    }
  }

  private fail(e: unknown): void {
    this.patch({ status: "error", error: String((e as Error)?.message ?? e), stale: !!this.stateValue.pdf });
  }

  render() {
    if (!this.preview || !this.image) return nothing;
    return html`<div class="doc"><img part="page" src=${this.image} alt=${this.stateValue.title || this.label} /></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "sonic-typst": SonicTypst;
  }
}
