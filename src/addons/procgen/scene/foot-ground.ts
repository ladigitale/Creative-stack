/**
 * Sol sous les pieds d'un acteur, pour le calage de la pose (`MotionState.ground`) : la même surface d'appui que celle
 * des modes de jeu et de l'escalade (relief, passerelles, dessus des objets praticables), et non le seul relief. Un
 * personnage debout sur une plateforme, un ring, une estrade ou un rocher lisait sinon le terrain loin dessous et
 * s'y enfonçait jusqu'aux genoux.
 */
import { type ObjectInfo, type SceneModel, groundHeight } from "./compose";
import { supportAt } from "./surfaces";

/** Marche la plus haute qu'un pied peut trouver au-dessus des pieds de l'acteur (m). */
export const FOOT_STEP_UP = 0.5;

/**
 * Objets assez proches de (x, z) pour porter un pied (marge `reach`) ; la liste se garde tant que l'acteur reste à
 * moins de `reach / 2` du point de tri.
 */
export function nearObjects(objects: readonly ObjectInfo[], x: number, z: number, reach: number): ObjectInfo[] {
  const out: ObjectInfo[] = [];
  for (const o of objects) if (Math.abs(x - o.pos[0]) <= o.footprint.r + reach && Math.abs(z - o.pos[2]) <= o.footprint.r + reach) out.push(o);
  return out;
}

/**
 * Hauteur du sol au point (x, z) du repère de l'acteur (x à gauche, z devant, lacet `yaw`), relative à ses pieds
 * (`y0`) : le plus haut entre relief / passerelle et dessus d'objet qui ne dépasse pas les pieds de plus d'une marche.
 */
export function footGround(model: Pick<SceneModel, "terrain" | "decks">, objects: readonly ObjectInfo[], x0: number, y0: number, z0: number, yaw: number): (x: number, z: number) => number {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  return (x, z) => {
    const wx = x0 + x * cy + z * sy, wz = z0 - x * sy + z * cy;
    // sans relief : sol plat à hauteur des pieds
    const g = groundHeight(model, wx, wz, y0);
    return (objects.length ? supportAt(objects, g, wx, wz, y0, FOOT_STEP_UP).y : g) - y0;
  };
}
