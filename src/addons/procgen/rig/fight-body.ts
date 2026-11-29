/**
 * Mesures de combat d'un personnage, lues sur son squelette : d'où partent les coups (épaules, hanches), jusqu'où ils
 * portent (bras, jambes), où ils touchent (tête, buste, jambes). Le moteur de combat (`scene/fight.ts`) et les gestes
 * (`rig/locomotion.ts`, cible `MotionState.strike`) s'appuient sur les mêmes longueurs : un poing qui touche à l'écran
 * touche dans le moteur, un coup trop court manque des deux côtés.
 *
 * Repère : celui du personnage, en mètres, pieds au sol (x à gauche, y en haut, z devant).
 */
import { len, sub } from "../core/math";
import type { Skeleton } from "./skeleton";

/**
 * Rotation du buste (°, autour de la verticale, > 0 : épaule droite en avant) au moment de l'impact des quatre coups
 * de poing du geste `punch` (direct avant, direct arrière, crochet, uppercut), garde comprise.
 */
export const PUNCH_YAW = [-26, 28, -42, 10] as const;

export type FightBody = {
  height: number;
  /** Épaule gauche (droite : x opposé) et longueur du bras jusqu'au poing (main à moitié). */
  shoulder: [number, number, number];
  arm: number;
  upperArm: number;
  /** Hanche gauche, longueur de jambe (cuisse + tibia), du pied. */
  hip: [number, number, number];
  leg: number;
  thigh: number;
  foot: number;
  /** Tête : centre et rayon ; buste (sternum) : centre, demi-hauteur, rayon. */
  head: [number, number];
  headR: number;
  chest: [number, number];
  chestH: number;
  chestR: number;
};

/** Mesures par défaut (proportions d'un adulte « realistic »), à l'échelle de `height`. */
export function defaultFightBody(height = 1.75): FightBody {
  const h = height;
  // proportions mesurées sur un adulte « realistic » (fightBodyOf)
  return {
    height: h,
    shoulder: [0.099 * h, 0.745 * h, 0],
    arm: 0.427 * h,
    upperArm: 0.2 * h,
    hip: [0.066 * h, 0.504 * h, 0],
    leg: 0.466 * h,
    thigh: 0.245 * h,
    foot: 0.12 * h,
    head: [0.011 * h, 0.911 * h],
    headR: 0.057 * h,
    chest: [0, 0.719 * h],
    chestH: 0.081 * h,
    chestR: 0.072 * h,
  };
}

/** Mesures lues sur un squelette humanoïde (os `upperarm`, `forearm`, `hand`, `thigh`, `shin`, `foot`, `head`, `chest`). */
export function fightBodyOf(sk: Skeleton, height: number): FightBody {
  const b = (n: string) => sk.bone(n);
  const ua = b("upperarm.l"), fa = b("forearm.l"), hd = b("hand.l"), th = b("thigh.l"), sh = b("shin.l"), ft = b("foot.l"), head = b("head"), chest = b("chest");
  if (!ua || !fa || !hd || !th || !sh || !ft || !head || !chest) return defaultFightBody(height);
  const L = (x: { head: number[]; tail: number[] }) => len(sub(x.tail as [number, number, number], x.head as [number, number, number]));
  const hr = head.radius[0];
  return {
    height,
    shoulder: [ua.head[0], ua.head[1], ua.head[2]],
    // même longueur que l'IK du bras (`reachArm`) : bras, avant-bras, moitié de la main
    arm: L(ua) + L(fa) + L(hd) * 0.45,
    upperArm: L(ua),
    hip: [th.head[0], th.head[1], th.head[2]],
    leg: L(th) + L(sh),
    thigh: L(th),
    foot: L(ft) * 1.4,
    head: [head.head[2] + hr * 0.3, head.head[1] + L(head) * 0.45],
    headR: hr * 1.05,
    chest: [chest.head[2], (chest.head[1] + chest.tail[1]) / 2],
    chestH: Math.abs(chest.tail[1] - chest.head[1]) / 2 + chest.radius[1] * 0.3,
    // demi-épaisseur du buste (profondeur, pas la largeur des épaules) : contact et corps qui ne se traversent pas
    chestR: chest.radius[0],
  };
}
