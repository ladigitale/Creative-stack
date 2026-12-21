/**
 * Choix des images d'une vidéo pour la photogrammétrie : on mesure beaucoup d'instants candidats
 * (netteté, vignette en niveaux de gris), puis on garde l'image la plus nette de chaque tranche de
 * temps et on écarte celles où la caméra n'a presque pas bougé depuis la précédente gardée.
 */

export type Candidate = {
  /** Instant dans la vidéo (s). */
  t: number;
  /** Variance du laplacien à 256 px (null : non mesurée). */
  sharpness: number | null;
  /** Vignette en niveaux de gris (même taille pour tous les candidats), pour mesurer le mouvement. */
  thumb: Uint8Array | null;
};

export type KeyframeOptions = {
  /** Images voulues (une par tranche de temps). */
  count: number;
  /** Une tranche dont le meilleur candidat est sous ce seuil est sautée (0 : jamais). */
  minSharpness: number;
  /** Écart moyen minimal (0..255) avec la dernière image gardée (0 : pas de tri sur le mouvement). */
  minChange: number;
};

export type KeyframeChoice = {
  /** Indices des candidats gardés, dans l'ordre du temps. */
  picked: number[];
  /** Tranches sautées car toutes floues. */
  blurry: number;
  /** Images écartées car presque identiques à la précédente (caméra immobile). */
  still: number;
};

/** Instants candidats : `n` milieux de tranches égales, en évitant la toute fin (souvent noire ou illisible). */
export function candidateTimes(duration: number, n: number): number[] {
  if (!Number.isFinite(duration) || duration <= 0 || n < 1) return [];
  const end = Math.max(duration * 0.5, duration - 0.05);
  const step = end / n;
  return Array.from({ length: n }, (_, i) => Math.round((i + 0.5) * step * 1000) / 1000);
}

/** Écart moyen absolu entre deux vignettes de même taille (0..255) ; Infinity si incomparables. */
export function meanAbsDiff(a: Uint8Array | null, b: Uint8Array | null): number {
  if (!a || !b || a.length !== b.length || !a.length) return Infinity;
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}

/** Réduit une image en niveaux de gris à `tw` px de large (moyenne par blocs). */
export function shrinkGray(gray: Uint8Array, w: number, h: number, tw: number): { data: Uint8Array; width: number; height: number } {
  const width = Math.max(1, Math.min(w, Math.round(tw)));
  const height = Math.max(1, Math.round((h * width) / Math.max(1, w)));
  const data = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor((y * h) / height), y1 = Math.max(y0 + 1, Math.floor(((y + 1) * h) / height));
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor((x * w) / width), x1 = Math.max(x0 + 1, Math.floor(((x + 1) * w) / width));
      let s = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { s += gray[yy * w + xx]; n++; }
      data[y * width + x] = n ? Math.round(s / n) : 0;
    }
  }
  return { data, width, height };
}

/** Garde la meilleure image de chaque tranche, puis écarte les quasi-doublons (caméra immobile). */
export function pickKeyframes(cands: Candidate[], opts: KeyframeOptions): KeyframeChoice {
  const n = cands.length;
  const count = Math.max(1, Math.min(n, Math.round(opts.count) || 1));
  const minSharp = Math.max(0, Number(opts.minSharpness) || 0);
  const minChange = Math.max(0, Number(opts.minChange) || 0);
  const best: number[] = [];
  let blurry = 0;
  for (let k = 0; k < count; k++) {
    const from = Math.floor((k * n) / count), to = Math.floor(((k + 1) * n) / count);
    let pick = -1, score = -Infinity;
    for (let i = from; i < to; i++) {
      const s = cands[i].sharpness ?? 0;
      if (s > score) { score = s; pick = i; }
    }
    if (pick < 0) continue;
    // une mesure absente (navigateur sans canvas lisible) ne fait pas sauter la tranche
    if (minSharp > 0 && cands[pick].sharpness != null && score < minSharp) { blurry++; continue; }
    best.push(pick);
  }
  const picked: number[] = [];
  let still = 0;
  for (const i of best) {
    const prev = picked.length ? cands[picked[picked.length - 1]] : null;
    if (prev && minChange > 0 && meanAbsDiff(prev.thumb, cands[i].thumb) < minChange) { still++; continue; }
    picked.push(i);
  }
  return { picked, blurry, still };
}
