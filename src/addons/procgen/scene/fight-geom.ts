/**
 * Géométrie des coups au corps-à-corps, commune au moteur de combat et aux gestes des personnages.
 *
 * Chaque coup part d'une origine du corps (épaule avant ou arrière, épaule pour le coude, hanche pour le genou et le
 * pied), vise un point d'une zone de l'adversaire (tête, buste) et porte au plus la longueur du membre : le geste
 * (`MotionState.strike`) amène le poing ou le pied sur ce même point par IK, le moteur teste le contact au même endroit.
 *
 * Détection en trois niveaux, du moins cher au plus fin :
 * 1. tri : distance entre les centres au-delà de la portée maximale du coup + rayon du corps → rien ;
 * 2. garde : le trajet du coup (segment origine → extrémité) croise-t-il les avant-bras de l'adversaire (capsule
 *    devant le visage quand il garde) ? → coup paré ;
 * 3. contact : l'extrémité (sphère du poing, du pied…) touche-t-elle une zone (sphère de la tête, capsule du buste,
 *    capsule des jambes) ? → zone touchée (réaction et dégâts selon la zone).
 *
 * Repère de l'attaquant : x à gauche, y en haut (pieds au sol), z vers l'adversaire, en mètres.
 */
import type { FightBody } from "../rig/fight-body";

export type V3 = [number, number, number];
export type Limb = "lead" | "rear" | "elbow" | "knee" | "foot" | "blade";
export type Zone = "head" | "body";

/** Forme d'un coup : membre, zone visée, rotation du buste à l'impact (°, > 0 : épaule droite en avant), pas d'entrée. */
export type StrikeShape = { limb: Limb; zone: Zone; yaw: number; lunge: number; /** Part de la longueur du membre (crochet, uppercut : bras plié). */ fold?: number };

const BLADE = 0.85;

/** Origine du coup (repère de l'attaquant, buste tourné de `yaw`). */
export function strikeOrigin(b: FightBody, s: StrikeShape): V3 {
  if (s.limb === "knee" || s.limb === "foot") return [-b.hip[0], b.hip[1], b.hip[2]];
  const sx = s.limb === "lead" ? b.shoulder[0] : -b.shoulder[0];
  const a = (s.yaw * Math.PI) / 180;
  // rotation du buste autour de la verticale : (x, z) → (x cos a + z sin a, −x sin a + z cos a)
  return [sx * Math.cos(a) + b.shoulder[2] * Math.sin(a), b.shoulder[1], -sx * Math.sin(a) + b.shoulder[2] * Math.cos(a)];
}

/** Longueur utile du membre (m). */
export function strikeLength(b: FightBody, s: StrikeShape): number {
  const base = s.limb === "elbow" ? b.upperArm : s.limb === "knee" ? b.thigh : s.limb === "foot" ? b.leg + b.foot * 0.4 : s.limb === "blade" ? b.arm + BLADE : b.arm;
  return base * (s.fold ?? 1);
}

/** Rayon de l'extrémité qui frappe (poing, coude, genou, pied, pointe de lame). */
export function strikeRadius(b: FightBody, s: StrikeShape): number {
  const h = b.height;
  return s.limb === "foot" ? 0.05 * h : s.limb === "knee" ? 0.05 * h : s.limb === "blade" ? 0.03 * h : 0.035 * h;
}

/** État du défenseur qui déplace ses zones : esquive latérale (m), buste baissé (m). */
export type DefPose = { slip?: number; duck?: number };

/** Centre de la zone visée chez le défenseur placé à `d` m devant (son avant tourné vers l'attaquant). */
export function zoneCenter(def: FightBody, zone: Zone, d: number, p: DefPose = {}): V3 {
  if (zone === "head") return [p.slip ?? 0, def.head[1] - (p.duck ?? 0), d - def.head[0]];
  return [(p.slip ?? 0) * 0.3, def.chest[1] - def.chestH * 0.45 - (p.duck ?? 0) * 0.5, d - def.chest[0]];
}

/** Point visé (surface de la zone, côté attaquant) : là où le geste amène le poing ou le pied. */
export function strikeTarget(def: FightBody, zone: Zone, d: number, p: DefPose = {}): V3 {
  const c = zoneCenter(def, zone, d, p);
  const r = zone === "head" ? def.headR : def.chestR;
  return [c[0], c[1], c[2] - r * 0.7];
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lenv = (a: V3) => Math.hypot(a[0], a[1], a[2]);

/** Extrémité du coup en pleine extension vers `target` : au plus la longueur du membre. */
export function strikeTip(att: FightBody, s: StrikeShape, target: V3): V3 {
  const o = strikeOrigin(att, s);
  const v = sub(target, o);
  const L = lenv(v) || 1;
  const k = Math.min(L, strikeLength(att, s)) / L;
  return [o[0] + v[0] * k, o[1] + v[1] * k, o[2] + v[2] * k];
}

/** Portée du coup vers l'avant (m, depuis le centre de l'attaquant) à la hauteur de la zone d'un défenseur. */
export function strikeReach(att: FightBody, s: StrikeShape, def: FightBody): number {
  const o = strikeOrigin(att, s);
  const t = strikeTarget(def, s.zone, 0);
  const dy = t[1] - o[1], dx = t[0] - o[0];
  const L = strikeLength(att, s);
  const flat = Math.sqrt(Math.max(0, L * L - dy * dy - dx * dx));
  // distance entre centres à laquelle l'extrémité atteint la surface visée
  return o[2] + flat - t[2] + strikeRadius(att, s) * 0.5;
}

/** Distance entre deux segments [p0, p1] et [q0, q1]. */
function segDist(p0: V3, p1: V3, q0: V3, q1: V3): number {
  const d1 = sub(p1, p0), d2 = sub(q1, q0), r = sub(p0, q0);
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a <= 1e-9 && e <= 1e-9) return lenv(r);
  if (a <= 1e-9) t = Math.min(1, Math.max(0, f / e));
  else {
    const c = dot(d1, r);
    if (e <= 1e-9) s = Math.min(1, Math.max(0, -c / a));
    else {
      const b = dot(d1, d2), den = a * e - b * b;
      s = den > 1e-9 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0;
      t = (b * s + f) / e;
      if (t < 0) ((t = 0), (s = Math.min(1, Math.max(0, -c / a))));
      else if (t > 1) ((t = 1), (s = Math.min(1, Math.max(0, (b - c) / a))));
    }
  }
  const cp = [p0[0] + d1[0] * s, p0[1] + d1[1] * s, p0[2] + d1[2] * s] as V3, cq = [q0[0] + d2[0] * t, q0[1] + d2[1] * t, q0[2] + d2[2] * t] as V3;
  return lenv(sub(cp, cq));
}

export type Contact = { zone: Zone; blocked: boolean; tip: V3 } | null;

/**
 * Le coup touche-t-il ? `tip` : extrémité en pleine extension ; `guard` : le défenseur garde (avant-bras levés devant
 * le visage, coudes sur les côtes).
 */
export function strikeContact(att: FightBody, s: StrikeShape, tip: V3, def: FightBody, d: number, p: DefPose & { guard?: boolean } = {}): Contact {
  const r = strikeRadius(att, s);
  // 1. tri grossier
  if (d > strikeLength(att, s) + Math.abs(strikeOrigin(att, s)[2]) + def.chestR + def.headR + r) return null;
  const o = strikeOrigin(att, s);
  // 2. garde : avant-bras devant le visage (de la poitrine au front), un peu en avant de la tête
  if (p.guard) {
    const gz = d - def.head[0] - def.headR - 0.07 * def.height;
    const lo: V3 = [p.slip ?? 0, def.chest[1] - def.chestH * 0.2, gz], hi: V3 = [p.slip ?? 0, def.head[1] + def.headR * 0.6, gz];
    if (segDist(o, tip, lo, hi) <= 0.07 * def.height + r) return { zone: s.zone, blocked: true, tip };
  }
  // 3. contact avec les zones
  const hc = zoneCenter(def, "head", d, p);
  if (lenv(sub(tip, hc)) <= def.headR + r) return { zone: "head", blocked: false, tip };
  const bc = zoneCenter(def, "body", d, p);
  const top: V3 = [bc[0], def.chest[1] + def.chestH, bc[2]], bot: V3 = [bc[0], def.hip[1] - 0.02 * def.height, bc[2]];
  if (segDist(tip, tip, bot, top) <= def.chestR + r) return { zone: "body", blocked: false, tip };
  return null;
}
