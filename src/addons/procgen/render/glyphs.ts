/**
 * Atlas de caractères de l'effet `ascii` : de vrais caractères ASCII, rendus par le navigateur dans une police
 * monospace (Canvas 2D `fillText`), rangés du moins encré au plus encré d'après leur encrage mesuré. Le shader
 * (`postglsl.ts`) y lit le glyphe de chaque case : la densité de la case choisit le caractère.
 */

/** Jeux de caractères (ASCII imprimable seulement ; l'espace est toujours le premier, case vide). */
export const GLYPH_SETS: Record<string, string> = {
  standard: " .:-=+*#%@",
  complet: " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~",
  lettres: " ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
  capitales: " ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  chiffres: " 0123456789",
  binaire: " 01",
  code: " .,:;(){}[]<>=+-*/&|!?#$%_",
};
export const GLYPH_SET_IDS = Object.keys(GLYPH_SETS);

/** Polices (piles CSS de polices système monospace). */
export const GLYPH_FONTS: Record<string, string> = {
  mono: `500 FSIZE ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, "Liberation Mono", monospace`,
  "mono-gras": `700 FSIZE ui-monospace, "DejaVu Sans Mono", Menlo, Consolas, "Liberation Mono", monospace`,
  machine: `400 FSIZE "Courier New", Courier, "Nimbus Mono PS", "Liberation Mono", monospace`,
};
export const GLYPH_FONT_IDS = Object.keys(GLYPH_FONTS);

/** Case d'un caractère dans l'atlas (px) : proportions d'une case de terminal (largeur ≈ 0,6 × hauteur). */
export const ATLAS_CELL = { w: 48, h: 80, size: 66 };
export const ATLAS_COLS = 16;
/** Largeur d'une case à l'écran, en fraction de sa hauteur. */
export const GLYPH_ASPECT = ATLAS_CELL.w / ATLAS_CELL.h;

/** Caractères du jeu, sans doublon, l'espace en tête. */
export function glyphChars(set: string): string[] {
  const s = GLYPH_SETS[set] ?? GLYPH_SETS.standard;
  return [" ", ...[...new Set(s.split(""))].filter((c) => c !== " ")];
}

/** Rang des caractères du moins au plus encré (tri stable ; l'espace reste en tête). */
export function orderByInk(chars: string[], ink: number[]): string[] {
  return chars
    .map((c, i) => ({ c, k: c === " " ? -1 : ink[i], i }))
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .map((x) => x.c);
}

/** Taille de la grille de l'atlas pour `count` caractères. */
export const atlasGrid = (count: number) => ({ cols: Math.min(ATLAS_COLS, count), rows: Math.ceil(count / ATLAS_COLS) });

type Canvas2D = HTMLCanvasElement | OffscreenCanvas;
type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function canvas(w: number, h: number): Canvas2D {
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/**
 * Atlas (blanc sur transparent) des caractères du jeu dans la police donnée, rangés par encrage croissant, en
 * grille de `ATLAS_COLS` colonnes, ligne 0 en haut. Renvoie aussi l'ordre retenu et l'encrage du plus encré.
 */
export function buildGlyphAtlas(set: string, font: string): { canvas: Canvas2D; chars: string[]; cols: number; rows: number; inkMax: number } | null {
  const { w, h, size } = ATLAS_CELL;
  const css = (GLYPH_FONTS[font] ?? GLYPH_FONTS.mono).replace("FSIZE", `${size}px`);
  const draw = (ctx: Ctx2D, c: string, x: number, y: number) => {
    ctx.font = css;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.fillText(c, x + w / 2, y + h / 2 + size * 0.04);
  };
  // encrage de chaque caractère (couverture moyenne de sa case)
  const chars = glyphChars(set);
  const probe = canvas(w, h);
  const pctx = probe.getContext("2d", { willReadFrequently: true } as CanvasRenderingContext2DSettings) as Ctx2D | null;
  if (!pctx) return null;
  const ink = chars.map((c) => {
    pctx.clearRect(0, 0, w, h);
    draw(pctx, c, 0, 0);
    const a = pctx.getImageData(0, 0, w, h).data;
    let s = 0;
    for (let i = 3; i < a.length; i += 4) s += a[i];
    return s / (255 * w * h);
  });
  const ordered = orderByInk(chars, ink);
  const { cols, rows } = atlasGrid(ordered.length);
  const out = canvas(cols * w, rows * h);
  const ctx = out.getContext("2d") as Ctx2D | null;
  if (!ctx) return null;
  ordered.forEach((c, i) => draw(ctx, c, (i % cols) * w, Math.floor(i / cols) * h));
  return { canvas: out, chars: ordered, cols, rows, inkMax: Math.max(0, ...ink) };
}
