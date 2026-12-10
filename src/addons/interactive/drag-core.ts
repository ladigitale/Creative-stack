/** Logique pure du glisser-déposer (`sonic-drag` / `sonic-drop`) : choix de la zone survolée et message affiché. */

export type DropRect = { left: number; top: number; right: number; bottom: number };

export type DropZoneInfo = {
  id: string;
  group: string;
  disabled: boolean;
  rect: DropRect;
};

/** Ce que le pointeur survole : rien, la zone d'origine, une zone libre ou une zone refusée. */
export type DropState = "none" | "origin" | "valid" | "blocked";

/** Mouvement (px) au-delà duquel un appui souris devient un glisser ; en dessous, c'est un clic. */
export const MOUSE_THRESHOLD = 5;
/** Tolérance (px) d'un doigt pendant l'appui long : au-delà, c'est un défilement, pas un glisser. */
export const TOUCH_SLOP = 8;

export function movedBeyond(dx: number, dy: number, limit: number): boolean {
  return dx * dx + dy * dy > limit * limit;
}

/**
 * Zone du groupe sous le point (x, y). Si plusieurs zones se chevauchent, la plus petite gagne (la plus précise).
 * Les zones d'un autre groupe sont ignorées ; une zone désactivée est renvoyée (pour afficher le refus).
 */
export function pickDropZone(zones: readonly DropZoneInfo[], x: number, y: number, group: string): DropZoneInfo | null {
  let best: DropZoneInfo | null = null;
  let bestArea = Infinity;
  for (const z of zones) {
    if ((z.group || "") !== (group || "")) continue;
    const r = z.rect;
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
    const area = (r.right - r.left) * (r.bottom - r.top);
    if (area < bestArea) {
      best = z;
      bestArea = area;
    }
  }
  return best;
}

export function dropStateFor(zone: DropZoneInfo | null, origin: string): DropState {
  if (!zone) return "none";
  if (origin && zone.id === origin) return "origin";
  return zone.disabled ? "blocked" : "valid";
}

export type DropTexts = { hint: string; origin: string; blocked: string };

/** Texte de l'étiquette qui suit le pointeur : où l'élément va, ou pourquoi il ne peut pas y aller. */
export function dropMessage(state: DropState, zoneLabel: string, texts: DropTexts): string {
  if (state === "valid") return zoneLabel ? `→ ${zoneLabel}` : "→ Déposer ici";
  if (state === "blocked") return texts.blocked;
  if (state === "origin") return texts.origin;
  return texts.hint;
}
