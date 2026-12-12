/**
 * Netteté d'une photo : variance du laplacien (filtre 4-voisins) sur une image en niveaux de gris,
 * réduite au préalable (256 px de large). Une photo floue (bougé, mise au point ratée) a peu de
 * transitions franches : sa variance est faible. Valeurs indicatives à 256 px : < 40 floue, > 120 nette.
 */
export function laplacianVariance(gray: Uint8Array | Uint8ClampedArray | number[], w: number, h: number): number {
  if (w < 3 || h < 3 || gray.length < w * h) return 0;
  let sum = 0, sum2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w] - 4 * gray[i];
      sum += l;
      sum2 += l * l;
      n++;
    }
  }
  const mean = sum / n;
  return Math.max(0, sum2 / n - mean * mean);
}

/** RGBA → luminance (Rec. 601). */
export function toGray(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number): Uint8Array {
  const g = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (rgba[j] * 299 + rgba[j + 1] * 587 + rgba[j + 2] * 114) / 1000;
  return g;
}

/** Luminosité moyenne 0..255 (une photo trop sombre gêne la reconstruction autant qu'une floue). */
export function meanLevel(gray: Uint8Array): number {
  if (!gray.length) return 0;
  let s = 0;
  for (let i = 0; i < gray.length; i++) s += gray[i];
  return s / gray.length;
}
