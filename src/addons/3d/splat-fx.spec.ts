import { describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { SplatFxDriver, splatFx, SPLAT_FX_GLSL, type DynoModule } from "./splat-fx";
import { splatFxBind, type SplatFxHost } from "./splat-fx-bind";

/** Faux `dyno` : garde les uniformes et le code produit. */
function fakeDyno() {
  const made: { statements: string[]; globals: string[] }[] = [];
  const val = <T>(value: T) => ({ value });
  const d: DynoModule = {
    Gsplat: { type: "Gsplat" },
    Dyno: class {
      constructor(opts: { globals: () => string[]; statements: (io: { inputs: Record<string, string>; outputs: Record<string, string> }) => string[] }) {
        const inputs = { gsplat: "g", t: "t", k: "k", time: "time", fx: "fx", o: "o", mn: "mn", mx: "mx" };
        made.push({ globals: opts.globals(), statements: opts.statements({ inputs, outputs: { gsplat: "out" } }) });
      }
      apply(inputs: Record<string, unknown>) {
        return { gsplat: inputs.gsplat };
      }
    } as never,
    dynoBlock: (_i, _o, fn) => fn({ gsplat: "g" }),
    dynoFloat: val,
    dynoInt: val,
    dynoVec3: val,
    unindentLines: (s) => s.split("\n").map((l) => l.trim()).filter(Boolean),
  };
  return { d, made };
}

class FakeMesh extends THREE.Object3D {
  worldModifier: unknown;
  updateGenerator = vi.fn();
  updateVersion = vi.fn();
  constructor() {
    super();
    this.userData.splat = true;
  }
}

const box = new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));

describe("splatFx : lecture de la configuration", () => {
  it("accepte un nom, un objet ou du JSON, et borne les nombres", () => {
    expect(splatFx.parse("dissolution")?.effet).toBe("dissolution");
    expect(splatFx.parse("Onde de choc")?.effet).toBe("onde");
    const c = splatFx.parse('{"effet":"scan","t":4,"intensite":-1,"duree":"10","lecture":"boucle"}');
    expect(c).toEqual({ effet: "scan", t: 1, intensite: 0, origine: null, lecture: "boucle", duree: 10 });
    expect(splatFx.parse({ effet: "desintegration", origine: [1, 2, 3] })?.origine).toEqual([1, 2, 3]);
    expect(splatFx.parse({ effet: "desintegration", origine: [1, "x", 3] })?.origine).toBeNull();
  });

  it("aucun effet pour une valeur vide, inconnue ou « aucun »", () => {
    for (const v of ["", "aucun", "flou", null, 3, [], "{cassé"]) expect(splatFx.parse(v)).toBeNull();
  });

  it("lecture par défaut : aller-retour, sauf le vent qui souffle en continu", () => {
    expect(splatFx.parse("pinceau")?.lecture).toBe("aller-retour");
    expect(splatFx.parse("vent")?.lecture).toBe("fixe");
  });

  it("le shader n'expose que des noms préfixés et la fonction appelée", () => {
    expect(SPLAT_FX_GLSL).toContain("void sfxApply(");
    expect(SPLAT_FX_GLSL).not.toMatch(/\b(?:texture|discard)\b/);
  });
});

describe("splatFx : pilote", () => {
  it("ne touche pas aux splats tant qu'aucun effet n'est demandé", () => {
    const { d } = fakeDyno();
    const drv = new SplatFxDriver(() => d);
    const mesh = new FakeMesh();
    drv.step(mesh, box, 1000);
    expect(mesh.worldModifier).toBeUndefined();
    expect(mesh.updateVersion).not.toHaveBeenCalled();
  });

  it("pose le modificateur une fois et écrit les uniformes à chaque image", () => {
    const { d, made } = fakeDyno();
    const drv = new SplatFxDriver(() => d);
    const mesh = new FakeMesh();
    drv.set(splatFx.parse({ effet: "onde", t: 0.4, lecture: "fixe", intensite: 1.5 }));
    drv.step(mesh, box, 1000);
    drv.step(mesh, box, 1016);
    expect(mesh.updateGenerator).toHaveBeenCalledTimes(1);
    expect(made).toHaveLength(1);
    expect(made[0].statements.join("\n")).toContain("sfxApply(out.center");
    expect(mesh.updateVersion).toHaveBeenCalledTimes(2);
    const u = (drv as unknown as { uniforms: WeakMap<object, Record<string, { value: unknown }>> }).uniforms.get(mesh)!;
    expect(u.fx.value).toBe(splatFx.FX_ID.onde);
    expect(u.t.value).toBe(0.4);
    expect(u.k.value).toBe(1.5);
    // origine par défaut : bas du contenu, au centre
    expect((u.o.value as THREE.Vector3).toArray()).toEqual([0, 0, 0]);
    expect((u.mx.value as THREE.Vector3).toArray()).toEqual([1, 2, 1]);
  });

  it("la désintégration part du centre, une origine donnée l'emporte", () => {
    const { d } = fakeDyno();
    const drv = new SplatFxDriver(() => d);
    const mesh = new FakeMesh();
    drv.set(splatFx.parse({ effet: "desintegration" }));
    drv.step(mesh, box, 0);
    const u = (drv as unknown as { uniforms: WeakMap<object, Record<string, { value: THREE.Vector3 }>> }).uniforms.get(mesh)!;
    expect(u.o.value.toArray()).toEqual([0, 1, 0]);
    drv.set(splatFx.parse({ effet: "desintegration", origine: [0.5, 1.5, 0] }));
    drv.step(mesh, box, 16);
    expect(u.o.value.toArray()).toEqual([0.5, 1.5, 0]);
  });

  it("aller-retour : monte jusqu'à 1, marque une pause, redescend", () => {
    const drv = new SplatFxDriver(() => null);
    drv.set(splatFx.parse({ effet: "dissolution", duree: 1 }));
    let now = 0;
    drv.step(null, box, now);
    for (let i = 0; i < 12; i++) drv.step(null, box, (now += 100));
    expect(drv.t).toBe(1);
    for (let i = 0; i < 6; i++) drv.step(null, box, (now += 100));
    expect(drv.t).toBeLessThan(1);
    expect(drv.animating).toBe(true);
  });

  it("boucle : repart de 0 ; fixe : suit t", () => {
    const drv = new SplatFxDriver(() => null);
    drv.set(splatFx.parse({ effet: "onde", lecture: "boucle", duree: 1 }));
    let now = 0;
    drv.step(null, box, now);
    for (let i = 0; i < 13; i++) drv.step(null, box, (now += 100));
    expect(drv.t).toBeGreaterThan(0.1);
    expect(drv.t).toBeLessThan(0.5);
    drv.set(splatFx.parse({ effet: "onde", lecture: "fixe", t: 0.7 }));
    drv.step(null, box, (now += 100));
    expect(drv.t).toBe(0.7);
    expect(drv.animating).toBe(false);
  });

  it("le même effet republié garde sa lecture ; un autre la relance", () => {
    const drv = new SplatFxDriver(() => null);
    drv.set(splatFx.parse({ effet: "pinceau", duree: 1 }));
    drv.step(null, box, 0);
    drv.step(null, box, 100);
    drv.step(null, box, 200);
    const t = drv.t;
    drv.set(splatFx.parse({ effet: "pinceau", duree: 1, intensite: 2 }));
    expect(drv.t).toBe(t);
    drv.set(splatFx.parse({ effet: "scan" }));
    expect(drv.t).toBe(0);
  });

  it("arrêt de l'effet : les splats déjà modifiés repassent à l'effet nul", () => {
    const { d } = fakeDyno();
    const drv = new SplatFxDriver(() => d);
    const mesh = new FakeMesh();
    drv.set(splatFx.parse("vent"));
    drv.step(mesh, box, 0);
    drv.set(null);
    drv.step(mesh, box, 16);
    const u = (drv as unknown as { uniforms: WeakMap<object, Record<string, { value: number }>> }).uniforms.get(mesh)!;
    expect(u.fx.value).toBe(0);
    drv.step(mesh, box, 32);
    expect(mesh.updateVersion).toHaveBeenCalledTimes(2);
  });

  it("sans dyno (moteur de test), rien ne casse", () => {
    const drv = new SplatFxDriver(() => null);
    const mesh = new FakeMesh();
    drv.set(splatFx.parse("scan"));
    expect(() => drv.step(mesh, box, 0)).not.toThrow();
    expect(mesh.worldModifier).toBeUndefined();
  });
});

describe("splatFx : liaison attribut / DP", () => {
  const host = (): SplatFxHost & { runtime: { setSplatFx: ReturnType<typeof vi.fn> } } =>
    ({ splatFx: "", splatFxCfg: null, splatFxSig: "", runtime: { setSplatFx: vi.fn() } }) as never;

  it("une valeur republiée à l'identique ne relance pas l'effet", () => {
    const h = host();
    splatFxBind.fromData(h, { splatFx: { effet: "vent", intensite: 1 } });
    splatFxBind.fromData(h, { splatFx: { effet: "vent", intensite: 1 } });
    splatFxBind.fromData(h, { autre: 1 });
    expect(h.runtime.setSplatFx).toHaveBeenCalledTimes(1);
    splatFxBind.fromData(h, { splatFx: null });
    expect(h.runtime.setSplatFx).toHaveBeenLastCalledWith(null);
  });

  it("un attribut posé avant la scène est lu au démarrage du runtime", () => {
    const h = host();
    h.splatFx = "scan";
    splatFxBind.restore(h);
    expect(h.runtime.setSplatFx).toHaveBeenCalledWith(expect.objectContaining({ effet: "scan" }));
    expect(h.splatFxCfg?.effet).toBe("scan");
  });
});
