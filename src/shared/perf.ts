/**
 * Relevé de durées pour `sonic-perf` : les composants coûteux (store, shader) y déposent leurs
 * temps, `sonic-perf` les vide à chaque échantillon. Sans `sonic-perf` actif, `perfMark` ne fait rien.
 */
export type PerfStat = { n: number; sum: number; max: number };

const stats = new Map<string, PerfStat>();
let holders = 0;

/** Vrai quand au moins un `sonic-perf` écoute : sert à ne rien mesurer autrement. */
export function perfActive(): boolean {
  return holders > 0;
}

/** Ajoute une durée (ms) au relevé `name`. */
export function perfMark(name: string, ms: number): void {
  if (holders === 0 || !Number.isFinite(ms) || ms < 0) return;
  const s = stats.get(name);
  if (s) {
    s.n++;
    s.sum += ms;
    if (ms > s.max) s.max = ms;
  } else stats.set(name, { n: 1, sum: ms, max: ms });
}

/** Active le relevé ; la fonction rendue le libère. */
export function perfAcquire(): () => void {
  holders++;
  let done = false;
  return () => {
    if (done) return;
    done = true;
    holders = Math.max(0, holders - 1);
    if (holders === 0) stats.clear();
  };
}

/** Rend les relevés accumulés depuis le dernier appel et repart de zéro. */
export function perfDrain(): Map<string, PerfStat> {
  const out = new Map(stats);
  stats.clear();
  return out;
}
