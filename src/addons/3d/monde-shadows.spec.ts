import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { readMonde } from "../../shared/monde/format";
import { Monde3d } from "./monde";

/** Maillages dessinés par le monde (hors pastilles d'ombre, en matière de base). */
function meshes(m3: Monde3d): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  m3.group.traverse((o) => {
    if (o instanceof THREE.Mesh && !(o.material instanceof THREE.MeshBasicMaterial)) out.push(o);
  });
  return out;
}

describe("ombres portées", () => {
  const src = {
    models: {
      boite: { parts: [{ name: "b", box: [0.3, 0.1, 0.2] }] },
      sol: { parts: [{ name: "plateau", box: [1, 0.01, 1] }] },
    },
    place: [
      { model: "boite", name: "boite", at: [0, 0, 0] },
      { model: "sol", at: [0, 0, 0] },
      { model: "sol", at: [2, 0, 0] },
    ],
  };

  it("instances nommées et décor instancié projettent et reçoivent", () => {
    const m3 = new Monde3d();
    m3.set(readMonde({ ...src, shadows: "portees" }), 0);
    const all = meshes(m3);
    expect(all.some((o) => o instanceof THREE.InstancedMesh)).toBe(true);
    expect(all.some((o) => !(o instanceof THREE.InstancedMesh))).toBe(true);
    for (const o of all) {
      expect(o.receiveShadow, o.name).toBe(true);
      expect(o.castShadow, o.name).toBe(true);
    }
  });

  it("en pastilles, aucun maillage ne projette", () => {
    const m3 = new Monde3d();
    m3.set(readMonde({ ...src, shadows: "pastilles" }), 0);
    for (const o of meshes(m3)) expect(o.castShadow, o.name).toBe(false);
  });
});
