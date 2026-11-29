/**
 * Géométrie d'un objet composé dans son propre repère (pied de l'objet, cap nul, échelle comprise), pour la physique :
 * modèles de collision moyen (pavés) et de contact (décomposition convexe, maillage exact).
 *
 * - Objet instancié : maillage de son groupe, à son échelle (partagé par tous les objets du groupe, mis en cache).
 * - Objet fusionné dans une tuile (bâtiment, décor) : ses triangles retrouvés par leur identifiant d'objet, ramenés du
 *   monde à son repère (index des triangles par objet construit une fois par tuile).
 */
import type { ObjectInfo, SceneModel } from "./compose";
import type { Mesh } from "../geom/mesh";

export type LocalGeom = { pos: Float32Array; idx: Uint32Array };

const byMesh = new WeakMap<Mesh, Map<number, LocalGeom>>();
const tileIndex = new WeakMap<Mesh, Map<number, number[]>>();
const groupOf = new WeakMap<SceneModel, Map<number, Mesh>>();

function scaled(m: Mesh, s: number): LocalGeom {
  let per = byMesh.get(m);
  if (!per) byMesh.set(m, (per = new Map()));
  let g = per.get(s);
  if (!g) {
    const pos = new Float32Array(m.pos.length);
    for (let i = 0; i < pos.length; i++) pos[i] = m.pos[i] * s;
    per.set(s, (g = { pos, idx: Uint32Array.from(m.idx) }));
  }
  return g;
}

/** Triangles (rang du premier indice) de chaque objet d'une tuile. */
function trianglesByObj(t: Mesh): Map<number, number[]> {
  let ix = tileIndex.get(t);
  if (ix) return ix;
  ix = new Map();
  for (let k = 0; k + 2 < t.idx.length; k += 3) {
    const o = t.obj[t.idx[k]];
    let l = ix.get(o);
    if (!l) ix.set(o, (l = []));
    l.push(k);
  }
  tileIndex.set(t, ix);
  return ix;
}

/** Géométrie locale de l'objet, ou null (objet sans maillage : herbe, eau…). */
export function objectGeometry(model: SceneModel, o: ObjectInfo): LocalGeom | null {
  let groups = groupOf.get(model);
  if (!groups) {
    groups = new Map();
    for (const g of model.instances) for (const ob of g.objs) groups.set(ob, g.mesh);
    groupOf.set(model, groups);
  }
  const gm = groups.get(o.obj);
  if (gm) return gm.idx.length ? scaled(gm, o.scale) : null;
  const pos: number[] = [], idx: number[] = [];
  const c = Math.cos(-o.yaw), s = Math.sin(-o.yaw);
  for (const t of model.tiles) {
    const tris = trianglesByObj(t).get(o.obj);
    if (!tris) continue;
    const map = new Map<number, number>();
    for (const k of tris)
      for (let e = 0; e < 3; e++) {
        const v = t.idx[k + e];
        let w = map.get(v);
        if (w === undefined) {
          const x = t.pos[v * 3] - o.pos[0], y = t.pos[v * 3 + 1] - o.pos[1], z = t.pos[v * 3 + 2] - o.pos[2];
          // monde → repère de l'objet : rotation de -cap autour de la verticale
          w = pos.length / 3;
          pos.push(x * c + z * s, y, -x * s + z * c);
          map.set(v, w);
        }
        idx.push(w);
      }
  }
  return idx.length ? { pos: Float32Array.from(pos), idx: Uint32Array.from(idx) } : null;
}
