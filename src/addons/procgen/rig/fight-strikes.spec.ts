import { describe, expect, it } from "vitest";
import { composeScene } from "../scene/compose";
import { MOVES } from "../scene/fight";
import { strikeReach, strikeTarget, strikeTip } from "../scene/fight-geom";
import { fightBodyOf } from "./fight-body";
import { humanoidPose, rigInfo } from "./locomotion";
import type { Skeleton } from "./skeleton";

/** Distance d'un point à un segment. */
function segDist(p: number[], a: number[], b: number[]) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2 || 1)));
  return Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t, p[2] - a[2] - ab[2] * t);
}

/** Partie du membre qui frappe : [os, bout (queue ?)] × 2 par segment. */
const LIMB: Record<string, [string, boolean, string, boolean][]> = {
  lead: [["hand.l", false, "hand.l", true]],
  rear: [["hand.r", false, "hand.r", true]],
  elbow: [["upperarm.r", true, "forearm.r", false]],
  knee: [["thigh.r", true, "shin.r", false]],
  foot: [["shin.r", true, "foot.r", true], ["foot.r", false, "toe.r", true]],
};

describe("coups : le geste et le moteur touchent au même endroit", () => {
  for (const arch of ["realistic", "cartoon"])
    it(`${arch} : poing, coude, genou, pied arrivent sur le point du moteur`, { timeout: 120000 }, () => {
      const c = composeScene({ recipe: { size: [6, 6], actors: { a: { params: { archetype: arch, age: "adult", item: "none" }, at: [0, 0] } } }, seed: 1 });
      const asset = c.actors[0].asset as unknown as { skeleton: Skeleton; height: number };
      const sk = asset.skeleton, H = asset.height;
      const body = fightBodyOf(sk, H);
      const minGap = body.chestR * 2 * 1.55;
      const P = (S: ArrayLike<number>[], name: string, tail: boolean) => {
        const b = sk.bone(name)!, q = tail ? b.tail : b.head, M = S[sk.index[name]];
        return [M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12], M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13], M[2] * q[0] + M[6] * q[1] + M[10] * q[2] + M[14]];
      };
      for (const m of Object.values(MOVES)) {
        if (m.shape.limb === "blade") continue;
        const reach = strikeReach(body, m.shape, body);
        // les coups de base portent au-delà du contact des corps (sinon ils ne pourraient jamais toucher)
        if (["jab", "cross", "frontkick", "roundkick", "sidekick", "hook"].includes(m.id)) expect(reach, `${arch} ${m.id} portée`).toBeGreaterThan(minGap);
        // à portée, juste à portée, hors de portée (le membre tendu s'arrête au même point que le moteur)
        for (const d of [reach - 0.12, reach, reach + 0.2]) {
          // (saisie hors de portée : elle échoue dans le moteur, les bras tendus du geste n'ont pas à coïncider)
          if (d < minGap || (m.grab && d > reach)) continue;
          const T = strikeTarget(body, m.shape.zone, d);
          const tip = strikeTip(body, m.shape, T);
          const S = sk.skinMatrices(sk.world(humanoidPose(sk, rigInfo(sk), { speed: 0, phase: 0, time: 1, action: m.action, actionTime: m.at + (m.on + m.off) / 2, actionWeight: 1, mood: "neutral", turn: 0, seed: 1, strike: T }).pose));
          // saisie : le col est entre les deux mains
          const segs: [string, boolean, string, boolean][] = m.grab ? [["hand.l", true, "hand.r", true]] : LIMB[m.shape.limb];
          const err = Math.min(...segs.map(([n1, t1, n2, t2]) => segDist(tip, P(S, n1, t1), P(S, n2, t2))));
          // saisie : deux mains de part et d'autre du col (le moteur ne teste que la portée)
          const tol = ["roundkick", "spinkick", "elbow", "knee", "throw"].includes(m.id) ? 0.1 : 0.07;
          expect(err / H, `${arch} ${m.id} à ${d.toFixed(2)} m`).toBeLessThan(tol);
        }
      }
    });
});
