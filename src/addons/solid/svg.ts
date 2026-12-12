/** SVG (dessin, fichier, texte) → calques de contours pleins en millimètres, Y vers le haut, pour `{"svg": …}`. */
import { flatten, parsePath } from "../vector/index";
import { parseSvgDocument } from "../vectorize/index";
import type { Poly2, SolidInputs } from "./model";

export function svgLayers(text: string): NonNullable<SolidInputs["svg"]> {
  const doc = parseSvgDocument(text, { precision: 2000 });
  const wMm = doc.physical?.widthMm, hMm = doc.physical?.heightMm;
  const k = wMm && doc.width > 0 ? wMm / doc.width : hMm && doc.height > 0 ? hMm / doc.height : 25.4 / 96;
  const layers: { color: string; rings: Poly2[] }[] = [];
  for (const p of doc.paths) {
    const segs = parsePath(p.d);
    if (!segs) continue;
    const rings = flatten(segs, 0.25 / k)
      .filter((r) => r.ring.length >= 3)
      .map((r) => r.ring.map(([x, y]) => [x * k, (doc.height - y) * k] as [number, number]));
    if (rings.length) layers.push({ color: String(p.color ?? "").toLowerCase(), rings });
  }
  return { layers, width: doc.width * k, height: doc.height * k };
}
