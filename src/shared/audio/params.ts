/**
 * Automation des AudioParam sans saut.
 *
 * `cancelScheduledValues(t)` retire aussi une rampe qui finit après `t` : entre l'événement
 * précédent et `t`, la valeur reste alors figée, puis saute (clic). C'est le cas dès qu'on
 * programme à l'avance la fin d'une note pendant sa décroissance.
 */

/** Fige `p` à la valeur qu'il aurait au temps `t` (cancelAndHoldAtTime si disponible). */
export function holdParam(p: AudioParam, t: number): void {
  const hold = (p as AudioParam & { cancelAndHoldAtTime?: (t: number) => AudioParam }).cancelAndHoldAtTime;
  if (typeof hold === "function") {
    hold.call(p, t);
    return;
  }
  // repli (Firefox) : exact si rien n'est programmé entre maintenant et `t`
  p.cancelScheduledValues(t);
  p.setValueAtTime(p.value, t);
}

/** Rampe linéaire de la valeur au temps `t` vers `v`, atteinte en `rampS` secondes. */
export function rampParam(p: AudioParam, v: number, t: number, rampS: number): void {
  holdParam(p, t);
  if (rampS > 0) p.linearRampToValueAtTime(v, t + rampS);
  else p.setValueAtTime(v, t);
}
