import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { load, type LoadCtx } from "./load";
import { ops, type OpsCtx } from "./ops";
import { parse } from "./parse";
import { splats } from "./splats";

const made: FakeSplat[] = [];
const renderers: FakeSpark[] = [];

class FakeSpark extends THREE.Object3D {
  disposed = false;
  constructor(public opts: { renderer: unknown; onDirty?: () => void }) {
    super();
    renderers.push(this);
  }
  dispose() {
    this.disposed = true;
  }
}

class FakeSplat extends THREE.Object3D {
  disposed = false;
  initialized: Promise<FakeSplat>;
  constructor(public opts: { url: string; fileType?: string; maxSplats?: number }) {
    super();
    made.push(this);
    this.initialized = opts.url.includes("casse") ? Promise.reject(new Error("en-tête inconnu")) : Promise.resolve(this);
    this.initialized.catch(() => {});
  }
  getBoundingBox() {
    return new THREE.Box3(new THREE.Vector3(-1, 0, -2), new THREE.Vector3(1, 3, 2));
  }
  dispose() {
    this.disposed = true;
  }
}

function useFake() {
  splats.setLoader(async () => ({ SparkRenderer: FakeSpark, SplatMesh: FakeSplat }) as never);
}

function ctx(extra: Partial<LoadCtx> = {}): LoadCtx {
  return {
    root: new THREE.Group(),
    content: null,
    bbox: new THREE.Box3(),
    blobUrl: null,
    loader: new GLTFLoader(),
    fitEnabled: true,
    fitToContent: vi.fn(),
    highlighted: null,
    prevEmissive: new THREE.Color(),
    prevEmissiveIntensity: 0,
    scene: new THREE.Scene(),
    renderer: {} as THREE.WebGLRenderer,
    render: vi.fn(),
    ...extra,
  } as unknown as LoadCtx;
}

afterEach(() => {
  splats.setLoader(null);
  made.length = 0;
  renderers.length = 0;
});

describe("splats : formats", () => {
  it("reconnaît les extensions de splats, PLY compris", () => {
    expect(parse.guessKind("https://x/scene.spz?v=2")).toBe("splat");
    expect(parse.guessKind("/a/b.PLY")).toBe("splat");
    expect(parse.guessKind("/a/b.ksplat")).toBe("splat");
    expect(parse.guessKind("/a/b.sog")).toBe("splat");
    expect(parse.guessKind("/a/b.glb")).toBe("glb");
    expect(splats.formatOf("/a/b.splat#x")).toBe("splat");
    expect(splats.formatOf("/a/b.bin")).toBeNull();
  });

  it("un fichier ouvert (blob: + nom) garde son format", () => {
    const blob = new Blob(["x"]);
    const a = parse.asset({ url: "blob:https://h/1234", blob, name: "Salon.SPZ", mime: "" });
    expect(a).toMatchObject({ kind: "splat", format: "spz", url: "blob:https://h/1234" });
    expect(parse.asset({ url: "blob:https://h/1", format: "ply", flip: true })).toMatchObject({ kind: "splat", format: "ply", flip: true });
    expect(parse.asset({ url: "blob:https://h/1", name: "robot.glb" })?.kind).toBe("url");
  });
});

describe("splats : chargement dans sonic-3d", () => {
  it("crée un SparkRenderer par scène et un SplatMesh cadré", async () => {
    useFake();
    const c = ctx();
    const res = await load.asset(c, { kind: "splat", url: "https://x/salon.spz", flip: true }, 1, () => true);
    expect(res.ready).toBe(true);
    expect(made[0].opts).toMatchObject({ url: "https://x/salon.spz", fileType: "spz" });
    expect(made[0].quaternion.x).toBe(1);
    expect(c.content).toBe(made[0]);
    expect(c.root.children).toContain(made[0]);
    expect(renderers).toHaveLength(1);
    expect(c.scene!.children).toContain(renderers[0]);
    // boîte = centres des splats retournés (rotation de 180° autour de X)
    expect(c.bbox.min.y).toBeCloseTo(-3);
    expect(c.bbox.max.z).toBeCloseTo(2);
    expect(c.fitToContent).toHaveBeenCalled();

    // second splat : même SparkRenderer, l'ancien est libéré
    await load.asset(c, { kind: "splat", url: "blob:https://h/9", format: "sog" }, 2, () => true);
    expect(renderers).toHaveLength(1);
    expect(made[0].disposed).toBe(true);
    expect(made[1].opts.fileType).toBe("pcsogszip");
  });

  it("onDirty redessine une fois par image, même en pause", async () => {
    useFake();
    const raf = vi.spyOn(globalThis, "requestAnimationFrame").mockImplementation((cb) => {
      queueMicrotask(() => cb(0));
      return 1;
    });
    const c = ctx();
    await load.asset(c, { url: "https://x/a.ply" }, 1, () => true);
    renderers[0].opts.onDirty!();
    renderers[0].opts.onDirty!();
    await Promise.resolve();
    await Promise.resolve();
    expect(raf).toHaveBeenCalledTimes(1);
    expect(c.render).toHaveBeenCalledTimes(1);
    raf.mockRestore();
  });

  it("un chargement dépassé libère le splat sans l'afficher", async () => {
    useFake();
    const c = ctx();
    const res = await load.asset(c, { url: "https://x/a.spz" }, 1, () => false);
    expect(res.ready).toBe(false);
    expect(made[0].disposed).toBe(true);
    expect(c.content).toBeNull();
  });

  it("fichier illisible : erreur nommée et cube de démo", async () => {
    useFake();
    const c = ctx();
    await expect(load.asset(c, { url: "https://x/casse.spz" }, 1, () => true)).rejects.toThrow(/splats illisibles \(spz\)/);
    expect(made[0].disposed).toBe(true);
    expect(c.content).not.toBeNull();
  });

  it("moteur introuvable : message explicite, nouvel essai possible", async () => {
    splats.setLoader(() => Promise.reject(new Error("réseau")));
    const c = ctx();
    await expect(load.asset(c, { url: "https://x/a.spz" }, 1, () => true)).rejects.toThrow(/moteur de splats impossible : réseau/);
    useFake();
    expect((await load.asset(c, { url: "https://x/a.spz" }, 2, () => true)).ready).toBe(true);
  });

  it("dispose retire le SparkRenderer", async () => {
    useFake();
    const c = ctx();
    await load.asset(c, { url: "https://x/a.spz" }, 1, () => true);
    const o = Object.assign(c, { lights: [], controls: null, unbindWheelRelay: null, renderer: { dispose: vi.fn(), getContext: () => null }, loadToken: 1 });
    ops.dispose(o as unknown as OpsCtx);
    expect(renderers[0].disposed).toBe(true);
    expect(renderers[0].parent).toBeNull();
    expect(made[0].disposed).toBe(true);
  });
});
