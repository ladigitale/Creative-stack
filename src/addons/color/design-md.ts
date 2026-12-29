/**
 * Lecture d'un DESIGN.md (en-tête YAML de jetons : `colors`, `typography`, `rounded`, `components`) pour en tirer les
 * couleurs, les arrondis et les noms de polices d'une marque. Fonctions pures.
 *
 * Le texte vient d'une personne ou d'un agent : il n'est jamais évalué, et il n'en sort que des couleurs
 * `#rrggbb`, des longueurs simples et des noms de police en lettres et chiffres.
 */
import { parseHex, toHex } from "./core";

export const MAX_DESIGN_LENGTH = 200_000;

type Tree = Map<string, string | Tree>;

export type DesignTokens = {
  name: string;
  /** Fond, texte, accent, texte sur l'accent. */
  canvas: string;
  ink?: string;
  primary?: string;
  onPrimary?: string;
  secondary?: string;
  onSecondary?: string;
  /** Surface de l'autre mode (sombre pour une marque claire, et inversement) et son texte. */
  altCanvas?: string;
  altInk?: string;
  info?: string;
  success?: string;
  warning?: string;
  danger?: string;
  /** Arrondis en longueurs CSS (`8px`) : surfaces, grandes surfaces, boutons. */
  rounded?: string;
  roundedLg?: string;
  roundedButton?: string;
  fonts: { headings?: string; body?: string; mono?: string };
};

export type DesignResult = { tokens: DesignTokens; error: "" } | { tokens: null; error: string };

/** `canvas-soft`, `canvasSoft` et `canvas_soft` désignent la même clé. */
const norm = (k: string) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/_/g, "-").toLowerCase();

/** Valeur scalaire : guillemets retirés, commentaire de fin de ligne ignoré (` # …`, jamais le `#` d'une couleur). */
function scalar(raw: string): string {
  const s = raw.trim();
  const q = /^(["'])(.*?)\1\s*(?:#.*)?$/.exec(s);
  if (q) return q[2];
  if (/^#[0-9a-f]{3,8}\b/i.test(s)) return s.split(/\s/)[0];
  return s.replace(/\s+#.*$/, "");
}

/** Sous-ensemble de YAML suffisant pour des jetons : objets imbriqués par indentation et scalaires sur une ligne. */
function parseTree(yaml: string): Tree {
  const root: Tree = new Map();
  const stack: { indent: number; node: Tree }[] = [{ indent: -1, node: root }];
  for (const line of yaml.split("\n")) {
    if (!line.trim() || /^\s*(#|- )/.test(line)) continue;
    const m = /^(\s*)(["']?)([\w.-]+)\2\s*:(?:\s+(.*))?$/.exec(line);
    if (!m) continue;
    const indent = m[1].length;
    while (stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].node;
    const value = (m[4] ?? "").trim();
    // `clé: # commentaire` ouvre un objet, `clé: #1a1410` est une couleur écrite sans guillemets.
    if (value && (!value.startsWith("#") || /^#[0-9a-f]{3,8}(\s|$)/i.test(value))) parent.set(norm(m[3]), scalar(value));
    else {
      const node: Tree = new Map();
      parent.set(norm(m[3]), node);
      stack.push({ indent, node });
    }
  }
  return root;
}

const sub = (t: Tree | undefined, k: string): Tree | undefined => {
  const v = t?.get(k);
  return v instanceof Map ? v : undefined;
};

/** Valeur d'une clé, en suivant les renvois `{colors.primary}` (4 au plus : une boucle s'arrête). */
function resolve(root: Tree, v: string | Tree | undefined): string | undefined {
  for (let i = 0; i < 4 && typeof v === "string"; i++) {
    const ref = /^\{([\w.-]+)\}$/.exec(v);
    if (!ref) return v;
    let at: string | Tree | undefined = root;
    for (const part of ref[1].split(".")) at = at instanceof Map ? at.get(norm(part)) : undefined;
    v = at;
  }
  return undefined;
}

const CANVAS = ["canvas", "background", "base", "surface", "neutral"];
const INK = ["ink", "on-background", "on-canvas", "on-surface", "base-content", "foreground", "text"];
const LIGHT = { canvas: ["canvas-light", "surface-light", "surface-canvas-light", "inverse-canvas"], ink: ["on-light", "ink-light", "inverse-ink"] };
const DARK = { canvas: ["canvas-dark", "surface-dark", "surface-canvas-dark", "canvas-night", "inverse-canvas"], ink: ["on-dark", "ink-dark", "inverse-ink"] };

/** Longueur CSS simple ; une pastille (`9999px`, `full`) devient 999px, borne acceptée par `sonic-css-vars`. */
function length(v: string | undefined): string | undefined {
  const m = /^([0-9]+(?:\.[0-9]+)?)(px|rem|em)?$/.exec((v ?? "").trim());
  if (!m) return undefined;
  const n = Number(m[1]);
  if (n === 0) return "0px";
  if (!m[2]) return undefined;
  return `${Math.min(999, Math.round(n * 1000) / 1000)}${m[2]}`;
}

/** Première famille d'une pile de polices, si c'est un nom simple. */
function family(v: string | undefined): string | undefined {
  const f = (v ?? "").split(",")[0].replace(/["']/g, "").trim();
  return /^[\p{L}\p{N}][\p{L}\p{N} .+-]{0,59}$/u.test(f) ? f : undefined;
}

/** Jetons d'un DESIGN.md (en-tête entre deux lignes `---`, ou YAML seul). Sans fond ou sans autre couleur : une erreur à afficher. */
export function parseDesignMd(text: unknown): DesignResult {
  const fail = (error: string): DesignResult => ({ tokens: null, error });
  if (typeof text !== "string" || !text.trim()) return fail("DESIGN.md vide");
  if (text.length > MAX_DESIGN_LENGTH) return fail("DESIGN.md trop long");
  const src = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trimStart();
  const front = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(src);
  const root = parseTree(front ? front[1] : src);

  let colors = sub(root, "colors");
  if (!colors) return fail("Aucun jeton « colors » dans l'en-tête du DESIGN.md");
  // Un groupe de couleurs par thème (`colors: { nord: {…}, dark: {…} }`) : le premier est celui par défaut.
  if (![...colors.values()].some((v) => typeof v === "string")) colors = [...colors.values()].find((v): v is Tree => v instanceof Map) ?? colors;

  const color = (...keys: string[]): string | undefined => {
    for (const k of keys) {
      const rgb = parseHex(resolve(root, colors!.get(k)));
      if (rgb) return toHex(rgb);
    }
    return undefined;
  };
  // Marque sans fond par défaut, un par mode : le clair d'abord, avec `ink`.
  const canvas = color(...CANVAS) ?? color(...LIGHT.canvas) ?? color(...DARK.canvas);
  const ink = color(...INK);
  const primary = color("primary", "accent", "brand");
  if (!canvas || !(ink || primary)) return fail("Il faut au moins un fond (canvas) et un texte (ink) ou un accent (primary) en #rrggbb");

  const lum = (hex: string) => parseHex(hex)!.reduce((s, u, i) => s + u * [0.3, 0.59, 0.11][i], 0);
  const light = lum(canvas) > 0.5;
  const other = light ? DARK : LIGHT;
  const altCanvas = other.canvas.map((k) => color(k)).find((c) => c && lum(c) > 0.5 !== light);

  const rounded = sub(root, "rounded") ?? sub(root, "radii") ?? sub(root, "radius");
  const radius = (...keys: string[]) => keys.map((k) => length(resolve(root, rounded?.get(k)))).find((v) => v !== undefined);
  const button = sub(sub(root, "components"), "button-primary");

  const typography = sub(root, "typography");
  const font = (match: RegExp): string | undefined => {
    for (const [k, v] of typography ?? []) {
      if (!match.test(k)) continue;
      const f = family(v instanceof Map ? resolve(root, v.get("font-family")) : resolve(root, v));
      if (f) return f;
    }
    return undefined;
  };

  const tokens: DesignTokens = {
    name: (resolve(root, root.get("name")) ?? "").replace(/-design-analysis$/i, "").slice(0, 80),
    canvas, ink, primary,
    onPrimary: color("on-primary", "primary-content"),
    secondary: color("secondary", "accent"),
    onSecondary: color("on-secondary", "secondary-content"),
    altCanvas,
    altInk: altCanvas && color(...other.ink),
    info: color("info", "semantic-info"),
    success: color("success", "semantic-success"),
    warning: color("warning", "semantic-warning"),
    danger: color("danger", "error", "semantic-error", "semantic-danger"),
    rounded: radius("md", "base", "default", "sm"),
    roundedLg: radius("lg", "xl", "md"),
    roundedButton: length(resolve(root, button?.get("rounded"))),
    fonts: { headings: font(/^(display|headline|heading|title|hero|h1)/), body: font(/^(body|ui|text|paragraph)/), mono: font(/(mono|code)/) },
  };
  return { tokens, error: "" };
}
