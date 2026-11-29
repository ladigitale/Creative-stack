import { describe, expect, it } from "vitest";
import { composeScene } from "./compose";
import { objectGeometry } from "./obj-geom";
import { SCENES } from "./library";

describe("géométrie d'un objet dans son repère", () => {
  it("objets instanciés et fusionnés : boîte locale ≈ emprise et hauteur de l'objet", { timeout: 60000 }, () => {
    const m = composeScene({ recipe: SCENES.village as never, seed: 3 });
    let n = 0, tiled = 0;
    for (const o of m.objects) {
      if (o.mode === "actor" || o.blockers || o.generator === "wall" || o.footprint.hx < 0.3 || o.height < 0.4 || ["grass", "flowers", "water", "tree", "plant", "bush"].includes(o.generator)) continue;
      const g = objectGeometry(m, o);
      if (!g) continue;
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < g.pos.length; i += 3) for (let a = 0; a < 3; a++) ((lo[a] = Math.min(lo[a], g.pos[i + a])), (hi[a] = Math.max(hi[a], g.pos[i + a])));
      // centré sur le pied, hauteur de l'objet, emprise (tolérance : débords de toit, ancres)
      expect(Math.abs((lo[0] + hi[0]) / 2), o.id).toBeLessThan(o.footprint.hx * 0.6 + 0.3);
      expect(Math.abs((lo[2] + hi[2]) / 2), o.id).toBeLessThan(o.footprint.hz * 0.6 + 0.3);
      expect(hi[1], o.id).toBeGreaterThan(o.height * 0.6);
      expect(lo[1], o.id).toBeLessThan(o.height * 0.3 + 0.2);
      n++;
      if (!m.instances.some((gr) => gr.objs.includes(o.obj))) tiled++;
    }
    expect(n).toBeGreaterThan(10);
    expect(tiled).toBeGreaterThan(2);
  });
});
