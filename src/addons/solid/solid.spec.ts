import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import { crc32, evaluate, svgLayers, loadManifold, polygonsToSvg, readModel, setManifoldLoader, to3mf, toGlb, toStl, zipStore, type ManifoldModule, type SolidPart } from "./index";
import type { SonicSolid } from "./solid";

// Module manifold local (le navigateur le charge depuis jsDelivr, à la même version).
const localLoader = async (): Promise<ManifoldModule> => {
  const mod = (await import("manifold-3d")) as unknown as { default: () => Promise<ManifoldModule & { setup(): void }> };
  const w = await mod.default();
  w.setup();
  return w;
};

let M: ManifoldModule;
beforeAll(async () => {
  setManifoldLoader(localLoader);
  M = await loadManifold();
});

const free = (parts: SolidPart[]) => parts.forEach((p) => p.shape.delete());
const close = (a: number, b: number, eps = 1e-3) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThan(eps * Math.max(1, Math.abs(b)));

describe("modèle", () => {
  it("boîte percée : volume, encombrement, trou traversant", () => {
    const { parts } = evaluate(M, { difference: [{ box: [20, 20, 10], center: true }, { cylinder: { h: 12, r: 4, center: true }, segments: 64 }] });
    const s = parts[0].shape;
    close(s.volume(), 4000 - Math.PI * 16 * 10, 0.01);
    expect(s.genus()).toBe(1);
    expect(s.boundingBox()).toEqual({ min: [-10, -10, -5], max: [10, 10, 5] });
    free(parts);
  });

  it("transformations dans l'ordre : scale, mirror, rotate, at", () => {
    const { parts } = evaluate(M, { box: [10, 20, 30], scale: [2, 1, 1], rotate: [0, 0, 90], at: [100, 0, 0] });
    const b = parts[0].shape.boundingBox();
    close(b.min[0], 80);
    close(b.max[0], 100);
    close(b.max[1], 20);
    close(b.max[2], 30);
    free(parts);
  });

  it("transformations posées sur une pièce", () => {
    const { parts } = evaluate(M, { parts: [{ name: "a", shape: { box: 10 } }, { name: "b", shape: { box: 10 }, rotate: [0, 0, 90], at: [0, 60, 0] }] });
    expect(parts[0].shape.boundingBox()).toEqual({ min: [0, 0, 0], max: [10, 10, 10] });
    const b = parts[1].shape.boundingBox();
    close(b.min[0], -10);
    close(b.min[1], 60);
    free(parts);
  });

  it("extrusion d'un chemin SVG, retourné pour rester à l'endroit", () => {
    const { parts } = evaluate(M, { extrude: { shape: { path: "M0 0 H10 V20 H0 Z" }, h: 5 } });
    const s = parts[0].shape;
    close(s.volume(), 1000);
    const b = s.boundingBox();
    close(b.min[1], -20);
    close(b.max[1], 0);
    free(parts);
  });

  it("formes 2D : polygones à trou, décalage, opérations", () => {
    const { parts } = evaluate(M, {
      extrude: { h: 2, shape: { difference: [{ rect: [40, 40], center: true }, { circle: 5, segments: 128, offset: 1 }] } },
    });
    close(parts[0].shape.volume(), (1600 - Math.PI * 36) * 2, 0.01);
    free(parts);
    const r = evaluate(M, { extrude: { h: 1, shape: { polygon: [[[0, 0], [10, 0], [10, 10], [0, 10]], [[2, 2], [8, 2], [8, 8], [2, 8]]] } } });
    close(r.parts[0].shape.volume(), 64);
    free(r.parts);
  });

  it("révolution, répétition et définitions", () => {
    const { parts } = evaluate(M, {
      defs: { picot: { cylinder: { h: 3, r: 1 }, at: [10, 0, 0] } },
      parts: [
        { name: "vase", color: "#3fb37f", shape: { revolve: { shape: { rect: [5, 10] } }, segments: 256 } },
        { name: "couronne", shape: { repeat: { node: { use: "picot" }, count: 6, rotate: [0, 0, 60] } } },
      ],
    });
    expect(parts.map((p) => p.name)).toEqual(["vase", "couronne"]);
    expect(parts[0].color).toBe("#3fb37f");
    close(parts[0].shape.volume(), Math.PI * 25 * 10, 0.01);
    close(parts[1].shape.volume(), 6 * Math.PI * 3, 0.01);
    expect(parts[1].shape.boundingBox().max[0]).toBeCloseTo(11, 3);
    free(parts);
  });

  it("forme SVG de svg-from", () => {
    const svg = { layers: [{ color: "#000000", rings: [[[0, 0], [30, 0], [30, 10], [0, 10]] as [number, number][]] }], width: 30, height: 10 };
    const { parts } = evaluate(M, { extrude: { h: 3, shape: { svg: { fit: [60, 60] } } } }, { svg });
    close(parts[0].shape.volume(), 60 * 20 * 3);
    free(parts);
    expect(() => evaluate(M, { extrude: { h: 3, shape: { svg: {} } } })).toThrow(/svg-from/);
    // Lecture d'un vrai SVG : millimètres, Y vers le haut, anneau gardé comme trou.
    const read = svgLayers('<svg xmlns="http://www.w3.org/2000/svg" width="30mm" height="10mm" viewBox="0 0 30 10"><path d="M0 0H30V10H0Z M5 2H10V8H5Z" fill="#000" fill-rule="evenodd"/></svg>');
    expect(read.width).toBeCloseTo(30);
    const r = evaluate(M, { extrude: { h: 1, shape: { svg: {} } } }, { svg: read });
    close(r.parts[0].shape.volume(), 300 - 30, 0.01);
    expect(r.parts[0].shape.boundingBox().max[1]).toBeCloseTo(10, 3);
    free(r.parts);
  });

  it("erreurs lisibles avec le chemin du nœud", () => {
    expect(() => evaluate(M, { union: [{ box: [1, 1, 1] }, { cylinder: { h: 2 } }] })).toThrow("union[1].cylinder : r (ou d, r1 / r2) manquant");
    expect(() => evaluate(M, { box: [1, 1] })).toThrow(/\[x, y, z\]/);
    expect(() => evaluate(M, { box: 1, sphere: 2 })).toThrow(/une seule forme/);
    expect(() => evaluate(M, { teapot: 1 })).toThrow(/forme 3D attendue/);
    expect(() => evaluate(M, { defs: { a: { use: "a" } }, use: "a" })).toThrow(/elle-même/);
    expect(() => evaluate(M, { repeat: { node: { box: 1 }, count: 5000 } })).toThrow(/hors limites/);
    expect(() => evaluate(M, { revolve: { shape: { rect: [5, 5], at: [-10, 0] } } })).toThrow(/x ≥ 0/);
    expect(readModel("{oups")).toEqual({ error: "modèle : JSON invalide" });
    expect(readModel("")).toBeNull();
  });
});

describe("exports", () => {
  const cube = () => {
    const { parts } = evaluate(M, { parts: [{ name: "cube", color: "#ff8800", shape: { box: 10 } }] });
    const mesh = parts[0].shape.getMesh();
    const out = [{ name: "cube", color: "#ff8800", mesh: { positions: mesh.vertProperties.slice(), indices: mesh.triVerts.slice() } }];
    free(parts);
    return out;
  };

  it("STL binaire", () => {
    const stl = toStl(cube());
    const dv = new DataView(stl.buffer);
    expect(dv.getUint32(80, true)).toBe(12);
    expect(stl.byteLength).toBe(84 + 12 * 50);
  });

  it("GLB valide (en-têtes, JSON, binaire)", () => {
    const glb = toGlb(cube());
    const dv = new DataView(glb.buffer);
    expect(dv.getUint32(0, true)).toBe(0x46546c67);
    expect(dv.getUint32(8, true)).toBe(glb.byteLength);
    const jsonLen = dv.getUint32(12, true);
    const json = JSON.parse(new TextDecoder().decode(glb.subarray(20, 20 + jsonLen)));
    expect(json.meshes[0].name).toBe("cube");
    expect(json.accessors[0].count).toBe(36);
    expect(json.accessors[0].max).toEqual([10, 10, 10]);
    expect(json.buffers[0].byteLength).toBe(dv.getUint32(20 + jsonLen, true));
  });

  it("3MF : archive zip lisible, couleur et unité", () => {
    const z = to3mf(cube());
    const dv = new DataView(z.buffer);
    expect(dv.getUint32(0, true)).toBe(0x04034b50);
    const end = z.byteLength - 22;
    expect(dv.getUint32(end, true)).toBe(0x06054b50);
    expect(dv.getUint16(end + 10, true)).toBe(3);
    const text = new TextDecoder().decode(z);
    expect(text).toContain("3D/3dmodel.model");
    expect(text).toContain("unit=\"millimeter\"");
    expect(text).toContain("displaycolor=\"#FF8800FF\"");
    expect((text.match(/<triangle /g) ?? []).length).toBe(12);
  });

  it("zip et crc32", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    const z = zipStore([{ name: "a.txt", data: new TextEncoder().encode("bonjour") }]);
    expect(new DataView(z.buffer).getUint32(14, true)).toBe(crc32(new TextEncoder().encode("bonjour")));
  });

  it("SVG de coupe en millimètres", () => {
    const { svg, width, height } = polygonsToSvg([[[0, 0], [10, 0], [10, 5], [0, 5]]], { margin: 1 });
    expect(width).toBe(12);
    expect(height).toBe(7);
    expect(svg).toContain("width=\"12mm\"");
    expect(svg).toContain("M1 6L11 6L11 1L1 1Z");
  });
});

describe("sonic-solid", () => {
  const created: string[] = [];
  beforeAll(() => {
    let n = 0;
    URL.createObjectURL = vi.fn(() => {
      const u = `blob:solid/${++n}`;
      created.push(u);
      return u;
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn() as typeof URL.revokeObjectURL;
  });
  afterEach(() => {
    document.body.innerHTML = "";
  });

  const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

  async function mount(attrs: Record<string, string>): Promise<SonicSolid> {
    const el = document.createElement("sonic-solid") as SonicSolid;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    await wait();
    return el;
  }

  it("calcule, publie les fichiers et l'asset pour sonic-3d", async () => {
    const el = await mount({ model: JSON.stringify({ parts: [{ name: "socle", shape: { box: [40, 20, 4] } }, { name: "tige", color: "#4c8bf5", shape: { cylinder: { h: 30, r: 3 }, at: [20, 10, 4] } }] }), name: "Mon objet!", section: "2", debounce: "0", "out-data-provider": "solidOut1" });
    const s = el.stateValue;
    expect(s.status).toBe("ready");
    expect(s.parts.map((p) => p.name)).toEqual(["socle", "tige"]);
    expect(s.size).toEqual([40, 20, 34]);
    expect(s.asset?.kind).toBe("glb");
    expect(s.stl?.name).toBe("Mon-objet.stl");
    expect(s.threemf?.mime).toBe("model/3mf");
    expect(s.section?.width).toBe(44);
    expect(s.sectionFile?.name).toBe("Mon-objet-coupe.svg");
    expect(s.volume).toBeGreaterThan(3200);
  });

  it("suit le modèle d'un DataProvider et signale le nœud fautif", async () => {
    set("solidModele", { model: { box: [10, 10, 10] } });
    const el = await mount({ "model-from": "solidModele", debounce: "0" });
    expect(el.stateValue.volume).toBe(1000);
    expect(el.stateValue.stl?.name).toBe("objet.stl");
    set("solidModele", { model: { box: [10, 10, 20] }, name: "cale" });
    await wait();
    expect(el.stateValue.volume).toBe(2000);
    expect(el.stateValue.stl?.name).toBe("cale.stl");
    set("solidModele", { model: { union: [{ box: 1 }, { sphere: -1 }] } });
    await wait();
    expect(el.stateValue.status).toBe("error");
    expect(el.stateValue.error).toBe("union[1].sphere : doit être positif");
  });
});
