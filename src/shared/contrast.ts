/**
 * Contraste WCAG 2 : luminance relative, rapport de contraste, couleur de texte lisible sur un fond.
 * Équivalent de la fonction CSS `contrast-color()` (pas encore dans tous les navigateurs), utilisable partout,
 * y compris dans les expressions JSONata (`$contrastColor`, `$contrastRatio`).
 */

/** `#rgb`, `#rrggbb`, `#rrggbbaa` (alpha ignoré) ou `rgb(r, g, b)` → [r, g, b] 0..1, sinon `null`. */
export function parseColor(v: unknown): [number, number, number] | null {
  if (typeof v !== "string") return null;
  const s = v.trim().toLowerCase();
  const rgb = /^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})/.exec(s);
  if (rgb) {
    const c = [rgb[1], rgb[2], rgb[3]].map((x) => Math.min(255, Number(x)) / 255);
    return c as [number, number, number];
  }
  let h = s.replace(/^#/, "");
  if (/^[0-9a-f]{3,4}$/.test(h)) h = h.slice(0, 3).split("").map((c) => c + c).join("");
  if (/^[0-9a-f]{8}$/.test(h)) h = h.slice(0, 6);
  if (!/^[0-9a-f]{6}$/.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
}

const lin = (u: number) => (u <= 0.04045 ? u / 12.92 : ((u + 0.055) / 1.055) ** 2.4);

/** Luminance relative WCAG (0 noir … 1 blanc) ; 0 si la couleur est illisible. */
export function luminance(color: string): number {
  const c = parseColor(color);
  if (!c) return 0;
  const [r, g, b] = c.map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapport de contraste WCAG entre deux couleurs (1..21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * Couleur de texte pour le fond `bg` : la première des `candidates` qui atteint `min` (défaut 4,5, WCAG AA),
 * sinon la plus contrastée. Sans candidates : noir ou blanc, comme `contrast-color()`.
 */
export function contrastColor(bg: string, candidates?: string[] | string | null, min = 4.5): string {
  const list = (Array.isArray(candidates) ? candidates : typeof candidates === "string" ? [candidates] : [])
    .filter((c): c is string => typeof c === "string" && parseColor(c) !== null);
  const pool = list.length ? list : ["#000000", "#ffffff"];
  if (list.length) {
    const ok = pool.find((c) => contrastRatio(c, bg) >= min);
    if (ok) return ok;
  }
  return pool.reduce((best, c) => (contrastRatio(c, bg) > contrastRatio(best, bg) ? c : best));
}
