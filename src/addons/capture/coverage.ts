/**
 * Couverture d'un tour d'objet : chaque photo est rangée par cap (secteurs autour de l'objet)
 * et par anneau d'inclinaison (à hauteur, en plongée, au-dessus), d'après l'orientation du téléphone.
 * `alpha` (0..360) donne le cap, `beta` l'inclinaison avant/arrière : 90 = téléphone vertical,
 * regard à l'horizontale ; plus petit = regard vers le bas.
 */

export type Ring = { name: string; label: string; minBeta: number; maxBeta: number };

export const RINGS: Ring[] = [
  { name: "haut", label: "Au-dessus", minBeta: -90, maxBeta: 40 },
  { name: "plongee", label: "En plongée", minBeta: 40, maxBeta: 70 },
  { name: "hauteur", label: "À hauteur", minBeta: 70, maxBeta: 180 },
];

export type Pose = { heading: number | null; pitch: number | null };

export type Coverage = {
  sectors: number;
  rings: { name: string; label: string; filled: number[]; count: number; ratio: number }[];
  /** Part des cases (anneaux × secteurs) qui ont au moins une photo nette. */
  ratio: number;
  /** Secteur du cap courant (null sans orientation). */
  here: number | null;
  /** Prochain secteur vide de l'anneau courant, dans le sens du tour (null : anneau complet ou sans orientation). */
  next: number | null;
};

export function normHeading(a: number): number {
  return ((a % 360) + 360) % 360;
}

export function sectorOf(heading: number, sectors: number): number {
  return Math.floor(normHeading(heading) / (360 / sectors)) % sectors;
}

export function ringOf(pitch: number): number {
  for (let i = 0; i < RINGS.length; i++) if (pitch >= RINGS[i].minBeta && pitch < RINGS[i].maxBeta) return i;
  return RINGS.length - 1;
}

/** Plus petit écart angulaire entre deux caps (0..180). */
export function headingDelta(a: number, b: number): number {
  const d = Math.abs(normHeading(a) - normHeading(b));
  return d > 180 ? 360 - d : d;
}

export function coverage(frames: (Pose & { blurry?: boolean })[], sectors: number, current: Pose | null): Coverage {
  const n = Math.max(4, Math.min(72, Math.round(sectors) || 24));
  const grid = RINGS.map(() => new Array<number>(n).fill(0));
  for (const f of frames) {
    if (f.heading == null || f.pitch == null || f.blurry) continue;
    grid[ringOf(f.pitch)][sectorOf(f.heading, n)]++;
  }
  const rings = RINGS.map((r, i) => {
    const count = grid[i].reduce((s, v) => s + v, 0);
    const done = grid[i].filter((v) => v > 0).length;
    return { name: r.name, label: r.label, filled: grid[i], count, ratio: done / n };
  });
  const filledCells = grid.reduce((s, g) => s + g.filter((v) => v > 0).length, 0);
  let here: number | null = null;
  let next: number | null = null;
  if (current && current.heading != null && current.pitch != null) {
    here = sectorOf(current.heading, n);
    const g = grid[ringOf(current.pitch)];
    for (let k = 0; k < n; k++) {
      const s = (here + k) % n;
      if (!g[s]) { next = s; break; }
    }
  }
  return { sectors: n, rings, ratio: filledCells / (n * RINGS.length), here, next };
}
