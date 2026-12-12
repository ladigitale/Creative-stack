/**
 * Moteur de `sonic-typst` : compilateur Typst (typst.ts, Apache-2.0) et moteur de rendu SVG, en WebAssembly.
 * Le code de liaison est recopié sans évaluation de code dans `vendor/` (scripts/vendor-typst.mjs) ; les deux
 * fichiers `.wasm` (environ 11 Mo compressés pour le compilateur) et les polices viennent de jsDelivr, à
 * version figée, au premier usage. Un seul compilateur par page, partagé par les composants.
 */
import initCompiler, { TypstCompilerBuilder, type TypstCompiler } from "./vendor/typst_ts_web_compiler.js";
import initRenderer, { CreateSessionOptions, TypstRendererBuilder, type TypstRenderer } from "./vendor/typst_ts_renderer.js";

/** Version de typst.ts (égale aux devDependencies `@myriaddreamin/typst-ts-*`) ; elle embarque Typst 0.13. */
export const TYPST_TS_VERSION = "0.7.0";
const NPM = "https://cdn.jsdelivr.net/npm/@myriaddreamin/";
export const TYPST_COMPILER_WASM = `${NPM}typst-ts-web-compiler@${TYPST_TS_VERSION}/pkg/typst_ts_web_compiler_bg.wasm`;
export const TYPST_RENDERER_WASM = `${NPM}typst-ts-renderer@${TYPST_TS_VERSION}/pkg/typst_ts_renderer_bg.wasm`;

const ASSETS = "https://cdn.jsdelivr.net/gh/typst/typst-assets@v0.13.1/files/fonts/";
const DEV_ASSETS = "https://cdn.jsdelivr.net/gh/typst/typst-dev-assets@v0.13.1/files/fonts/";

/**
 * Polices chargées (licence SIL OFL) : Libertinus Serif (défaut de Typst), New Computer Modern Math (formules),
 * DejaVu Sans Mono (code), IBM Plex Sans (sans empattement : `#set text(font: "IBM Plex Sans")`).
 */
export const TYPST_FONTS: readonly string[] = [
  ...["Regular", "Bold", "Italic", "BoldItalic"].map((s) => `${ASSETS}LibertinusSerif-${s}.otf`),
  `${ASSETS}NewCMMath-Regular.otf`,
  `${ASSETS}DejaVuSansMono.ttf`,
  `${ASSETS}DejaVuSansMono-Bold.ttf`,
  ...["Regular", "Medium", "Bold", "Light"].map((s) => `${DEV_ASSETS}IBMPlexSans-${s}.ttf`),
];

/** Familles disponibles, pour la documentation et l'état publié. */
export const TYPST_FAMILIES = ["Libertinus Serif", "New Computer Modern Math", "DejaVu Sans Mono", "IBM Plex Sans"] as const;

/** Ce qu'un chargeur fournit : les octets (ou l'URL) des deux WebAssembly et des polices. */
export type TypstAssets = {
  compiler: BufferSource | string;
  renderer: BufferSource | string;
  fonts: Uint8Array[];
};
export type TypstLoader = () => Promise<TypstAssets>;

/** Diagnostic de compilation, ligne et colonne comptées à partir de 1 dans le texte de l'auteur. */
export type TypstDiagnostic = { severity: "error" | "warning"; line: number; column: number; message: string; path: string };

/** Résultat d'une compilation. */
export type TypstOutput = {
  pdf: Uint8Array | null;
  svg: string | null;
  pages: number;
  title: string | null;
  diagnostics: TypstDiagnostic[];
};

export type TypstCompileRequest = {
  /** Texte Typst de l'auteur. */
  source: string;
  /** Lignes ajoutées avant le texte de l'auteur (pour recaler les diagnostics). */
  prelude?: string;
  /** `sys.inputs` (chaînes). */
  inputs?: Record<string, string>;
  /** Fichiers lisibles par `image("logo.png")`, `read("data.csv")`… (chemins sans « / » initial). */
  files?: Record<string, Uint8Array>;
  /** Produire l'aperçu SVG. */
  svg?: boolean;
  /** Produire le PDF. */
  pdf?: boolean;
};

const MAIN = "/main.typ";
/** Formats de `get_artifact` (typst.ts) : 0 = vecteur pour le moteur de rendu, 1 = PDF ; diagnostics complets = 3. */
const VECTOR = 0;
const PDF = 1;
const FULL_DIAGNOSTICS = 3;
/** Parties du SVG : corps, définitions, styles ; jamais le JavaScript d'interaction. */
const SVG_PARTS = 1 | 2 | 4;

const cdnLoader: TypstLoader = async () => {
  const fonts = await Promise.all(
    TYPST_FONTS.map(async (url) => {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`police indisponible (HTTP ${r.status}) : ${url.split("/").pop()}`);
      return new Uint8Array(await r.arrayBuffer());
    }),
  );
  return { compiler: TYPST_COMPILER_WASM, renderer: TYPST_RENDERER_WASM, fonts };
};

/** Lit « l:c-l:c » (lignes et colonnes à partir de 0). */
function parseRange(range: string): { line: number; column: number } {
  const m = /^(\d+):(\d+)/.exec(range ?? "");
  return m ? { line: Number(m[1]), column: Number(m[2]) } : { line: 0, column: 0 };
}

function diagnosticsOf(raw: unknown, preludeLines: number): TypstDiagnostic[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 50).map((d: { severity?: string; range?: string; message?: string; path?: string }) => {
    const { line, column } = parseRange(String(d.range ?? ""));
    const main = !d.path || d.path === MAIN;
    return {
      severity: /warn/i.test(String(d.severity)) ? "warning" : "error",
      line: main ? Math.max(1, line + 1 - preludeLines) : line + 1,
      column: column + 1,
      message: String(d.message ?? "erreur"),
      path: main ? "" : String(d.path).replace(/^\//, ""),
    };
  });
}

/** Compilateur et moteur de rendu de la page. */
export class TypstEngine {
  private shadows = new Set<string>();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private compiler: TypstCompiler,
    private renderer: TypstRenderer,
  ) {}

  /** Compile (une compilation à la fois : le compilateur est partagé). */
  compile(req: TypstCompileRequest): Promise<TypstOutput> {
    const run = this.queue.then(() => this.run(req));
    this.queue = run.catch(() => undefined);
    return run;
  }

  private run(req: TypstCompileRequest): TypstOutput {
    const prelude = req.prelude ?? "";
    const preludeLines = prelude ? prelude.split("\n").length - 1 : 0;
    const c = this.compiler;
    c.reset();
    for (const p of this.shadows) c.unmap_shadow(p);
    this.shadows.clear();
    for (const [name, bytes] of Object.entries(req.files ?? {})) {
      const p = `/${name.replace(/^\/+/, "")}`;
      c.map_shadow(p, bytes);
      this.shadows.add(p);
    }
    c.add_source(MAIN, prelude + req.source);
    const world = c.snapshot(undefined, MAIN, Object.entries(req.inputs ?? {}));
    try {
      const out: TypstOutput = { pdf: null, svg: null, pages: 0, title: null, diagnostics: [] };
      const vector = world.get_artifact(VECTOR, FULL_DIAGNOSTICS) as { result?: Uint8Array; diagnostics?: unknown };
      out.diagnostics = diagnosticsOf(vector.diagnostics, preludeLines);
      if (!vector.result) return out;
      try {
        out.title = world.title(0) ?? null;
      } catch {
        out.title = null;
      }
      if (req.pdf !== false) {
        const pdf = world.get_artifact(PDF, FULL_DIAGNOSTICS) as { result?: Uint8Array };
        out.pdf = pdf.result ?? null;
      }
      const opts = new CreateSessionOptions();
      opts.format = "vector";
      opts.artifact_content = vector.result;
      const session = this.renderer.create_session(opts);
      try {
        out.pages = session.pages_info.page_count;
        if (req.svg !== false) out.svg = this.renderer.svg_data(session, SVG_PARTS);
      } finally {
        session.free();
      }
      return out;
    } finally {
      world.free();
    }
  }
}

let loader: TypstLoader = cdnLoader;
let shared: Promise<TypstEngine> | null = null;

/** Moteur Typst de la page (chargé une fois). */
export function loadTypst(): Promise<TypstEngine> {
  shared ??= (async () => {
    const assets = await loader();
    await Promise.all([initCompiler({ module_or_path: assets.compiler }), initRenderer({ module_or_path: assets.renderer })]);
    const builder = new TypstCompilerBuilder();
    builder.set_dummy_access_model();
    for (const font of assets.fonts) await builder.add_raw_font(font);
    const compiler = await builder.build();
    const renderer = await new TypstRendererBuilder().build();
    return new TypstEngine(compiler, renderer);
  })().catch((e) => {
    shared = null;
    throw new Error(`chargement du moteur Typst impossible (réseau ou CSP) : ${String((e as Error)?.message ?? e)}`);
  });
  return shared;
}

/** Remplace le chargeur (tests : fichiers locaux). */
export function setTypstLoader(l: TypstLoader | null): void {
  loader = l ?? cdnLoader;
  shared = null;
}
