/**
 * Calcul d'un jeu de gestes peint, commun au Web Worker (`painterly-worker-entry.ts`) et au repli sur le fil
 * principal : choix de la manière, puis document de gestes sérialisé (le JSON publié en URL `blob:`).
 */
import { watercolorImage } from "./aquarelle";
import { hatchImage } from "./hatch";
import { illustrateImage } from "./illustrate";
import { paintImage, type PaintHooks, type PainterlyOptions, type PaintSource } from "./painterly";

export type PainterlyOutput = {
  /** Jeu de gestes `{width, height, strokes}` en JSON. */
  doc: string;
  width: number;
  height: number;
  strokes: number;
  layers: { radius: number; strokes: number }[];
  /** Écart moyen restant (0..1). */
  error: number;
  /** Part de l'image couverte par le sujet (absent : peint sans sujet). */
  subject?: number;
};

export function runPainterly(src: PaintSource, opts: PainterlyOptions, hooks: PaintHooks = {}): PainterlyOutput {
  const res = opts.style === "huile" ? paintImage(src, opts, hooks) : opts.style === "hachures" ? hatchImage(src, opts, hooks) : opts.style === "aquarelle" ? watercolorImage(src, opts, hooks) : illustrateImage(src, opts, hooks);
  return {
    doc: JSON.stringify({ width: res.width, height: res.height, strokes: res.strokes }),
    width: res.width, height: res.height, strokes: res.strokes.length, layers: res.layers, error: res.error,
    ...(res.subject !== undefined ? { subject: res.subject } : {}),
  };
}
