import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import TestUtils from "@supersoniks/concorde/test-utils/TestUtils";
import { PublisherManager } from "@supersoniks/concorde/utils";
import { ShaderToyRuntime } from "./gl-runtime";
import { buildFragmentSource } from "./shadertoy-prelude";
import { describeShaderError, mapGlslLine, parseGlslInfoLog } from "./errors";
import { parseReadRegion, readShaderParams, MAX_SOURCE_CHARS } from "./state";
import { ShaderCompileError, type ShaderSources } from "./types";
import "./shader";
import type { SonicShader } from "./shader";

/** Ligne (1-based) de la première occurrence de `marker` dans `src`. */
function lineOf(src: string, marker: string): number {
  return src.slice(0, src.indexOf(marker)).split("\n").length;
}

const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

describe("erreurs GLSL : lignes ramenées à la source de l'utilisateur", () => {
  const common = "float helper(float x) {\n  return x * MARK_COMMON;\n}";
  const image = "void mainImage(out vec4 c, in vec2 p) {\n  float a = 1.0;\n  c = vec4(MARK_IMAGE);\n}";
  const full = buildFragmentSource(common, image);

  it("mapGlslLine : passe, common et prélude", () => {
    expect(mapGlslLine(lineOf(full, "MARK_IMAGE"), "image", common)).toEqual({ pass: "image", line: 3 });
    expect(mapGlslLine(lineOf(full, "MARK_COMMON"), "bufferA", common)).toEqual({ pass: "common", line: 2 });
    expect(mapGlslLine(2, "image", common).pass).toBe("prelude");
    // Sans common
    const bare = buildFragmentSource("", image);
    expect(mapGlslLine(lineOf(bare, "MARK_IMAGE"), "image", "")).toEqual({ pass: "image", line: 3 });
  });

  it("parseGlslInfoLog : format ANGLE, bruit filtré, avertissements ignorés", () => {
    const n = lineOf(full, "MARK_IMAGE");
    const log = [
      `WARNING: 0:${n}: 'x' : something`,
      `ERROR: 0:${n}: 'MARK_IMAGE' : undeclared identifier`,
      `ERROR: 0:${n}: '' : compilation terminated`,
      "ERROR: 2 compilation errors.  No code generated.",
    ].join("\n");
    expect(parseGlslInfoLog(log, "image", common)).toEqual([
      { pass: "image", line: 3, column: null, message: "'MARK_IMAGE' : undeclared identifier" },
    ]);
  });

  it("parseGlslInfoLog : format Mesa avec colonne", () => {
    const n = lineOf(full, "MARK_COMMON");
    const out = parseGlslInfoLog(`0:${n}(14): error: \`MARK_COMMON' undeclared`, "bufferB", common);
    expect(out).toEqual([{ pass: "common", line: 2, column: 14, message: "`MARK_COMMON' undeclared" }]);
  });

  it("describeShaderError : toutes les passes fautives, message lisible", () => {
    const fullA = buildFragmentSource("", "void mainImage(out vec4 c, in vec2 p){\n  c = BAD_A;\n}");
    const err = new ShaderCompileError("Compile error (bufferA): …", "bufferA", "");
    err.passErrors = [
      { pass: "bufferA", kind: "compile", message: "Compile error (bufferA)", infoLog: `ERROR: 0:${lineOf(fullA, "BAD_A")}: 'BAD_A' : undeclared identifier` },
      { pass: "image", kind: "link", message: "Link error (image)", infoLog: "varying mismatch" },
    ];
    const d = describeShaderError(err, "");
    expect(d.error).toBe("buffer A, ligne 2 : 'BAD_A' : undeclared identifier");
    expect(d.errors).toHaveLength(2);
    expect(d.errors[1]).toMatchObject({ pass: "image", line: null });
    expect(d.errors[1].message).toMatch(/liens/);
  });

  it("describeShaderError : erreur hors compilation", () => {
    const d = describeShaderError(new Error("WebGL2 not available"), "");
    expect(d).toEqual({
      error: "WebGL2 not available",
      errors: [{ pass: "runtime", line: null, column: null, message: "WebGL2 not available" }],
    });
  });
});

describe("ShaderToyRuntime.setSources : erreurs de toutes les passes", () => {
  it("compile chaque passe, lève l'erreur de la première avec passErrors", () => {
    const gl = {
      VERTEX_SHADER: 1,
      FRAGMENT_SHADER: 2,
      COMPILE_STATUS: 3,
      LINK_STATUS: 4,
      isContextLost: () => false,
      createShader: () => ({ src: "" }),
      shaderSource: (sh: { src: string }, src: string) => { sh.src = src; },
      compileShader: () => {},
      getShaderParameter: (sh: { src: string }) => !/BAD_/.test(sh.src),
      getShaderInfoLog: (sh: { src: string }) => {
        const m = /BAD_\w+/.exec(sh.src)?.[0] ?? "";
        return `ERROR: 0:${lineOf(sh.src, m)}: '${m}' : undeclared identifier\n`;
      },
      deleteShader: () => {},
      createProgram: () => ({}),
      attachShader: () => {},
      linkProgram: () => {},
      getProgramParameter: () => true,
      deleteProgram: () => {},
      getUniformLocation: () => null,
    };
    const fake = Object.assign(Object.create(ShaderToyRuntime.prototype), {
      gl,
      bufferFmt: { float: false },
      programs: new Map(),
      buffers: new Map(),
      activePasses: [] as string[],
      width: 0,
      height: 0,
      disposePrograms: () => {},
    });
    const sources: ShaderSources = {
      common: "",
      image: "void mainImage(out vec4 c, in vec2 p){\n\n  c = BAD_IMG;\n}",
      bufferA: "void mainImage(out vec4 c, in vec2 p){\n  c = BAD_A;\n}",
      bufferB: "void mainImage(out vec4 c, in vec2 p){ c = vec4(1.0); }",
      bufferC: "",
      bufferD: "",
    };
    let caught: unknown;
    try {
      ShaderToyRuntime.prototype.setSources.call(fake as never, sources, new Map());
    } catch (e) {
      caught = e;
    }
    expect(caught).toBeInstanceOf(ShaderCompileError);
    const err = caught as ShaderCompileError;
    // Première passe fautive dans l'ordre de rendu : message et pass inchangés.
    expect(err.pass).toBe("bufferA");
    expect(err.message).toMatch(/^Compile error \(bufferA\)/);
    expect(err.passErrors?.map((p) => p.pass)).toEqual(["bufferA", "image"]);
    expect(fake.activePasses).toEqual(["bufferB"]);
    const d = describeShaderError(err, "");
    expect(d.errors.map((e) => [e.pass, e.line])).toEqual([["bufferA", 2], ["image", 3]]);
  });
});

describe("ShaderToyRuntime.setSourcesAsync : compilation parallèle", () => {
  function fakeRuntime(polls: number) {
    const log: string[] = [];
    let left = polls;
    const gl = {
      VERTEX_SHADER: 1,
      FRAGMENT_SHADER: 2,
      COMPILE_STATUS: 3,
      LINK_STATUS: 4,
      isContextLost: () => false,
      getExtension: (n: string) => (n === "KHR_parallel_shader_compile" ? { COMPLETION_STATUS_KHR: 99 } : null),
      createShader: () => ({ src: "" }),
      shaderSource: (sh: { src: string }, src: string) => { sh.src = src; },
      compileShader: () => log.push("compile"),
      getShaderParameter: () => { log.push("status"); return true; },
      getShaderInfoLog: () => "",
      deleteShader: () => {},
      createProgram: () => ({}),
      attachShader: () => {},
      linkProgram: () => log.push("link"),
      getProgramParameter: (_p: unknown, q: number) => {
        if (q === 99) { log.push("poll"); return left-- <= 0; }
        log.push("linked");
        return true;
      },
      deleteProgram: () => {},
      getUniformLocation: () => null,
    };
    const rt = Object.assign(Object.create(ShaderToyRuntime.prototype), {
      gl,
      bufferFmt: { float: false },
      programs: new Map(),
      buffers: new Map(),
      activePasses: [] as string[],
      width: 0,
      height: 0,
      disposePrograms: () => {},
    });
    return { rt, log };
  }
  const sources: ShaderSources = {
    common: "",
    image: "void mainImage(out vec4 c, in vec2 p){ c = vec4(1.0); }",
    bufferA: "",
    bufferB: "",
    bufferC: "",
    bufferD: "",
  };

  it("n'interroge l'état qu'une fois la compilation terminée", async () => {
    const { rt, log } = fakeRuntime(2);
    await rt.setSourcesAsync(sources, new Map());
    const firstStatus = log.indexOf("status");
    expect(log.lastIndexOf("poll")).toBeLessThan(firstStatus);
    expect(log.filter((l: string) => l === "poll").length).toBeGreaterThanOrEqual(3);
    expect(rt.activePasses).toEqual(["image"]);
  });

  it("abandonnée en cours de route : rien n'est installé", async () => {
    const { rt } = fakeRuntime(50);
    const signal = { aborted: false };
    const p = rt.setSourcesAsync(sources, new Map(), signal);
    signal.aborted = true;
    await p;
    expect(rt.activePasses).toEqual([]);
  });
});

describe("readShaderParams", () => {
  it("lit param0…3 (nombres ou chaînes numériques)", () => {
    const { live, invalid } = readShaderParams({ param2: 0.4, param3: "0.7", param1: "x" });
    expect(live).toMatchObject({ param2: 0.4, param3: 0.7 });
    expect(invalid).toEqual(["param1"]);
  });

  it("borne, accepte les booléens tolérants, refuse l'invalide", () => {
    const { live, invalid } = readShaderParams({
      play: 0,
      playOnHover: "true",
      mouse: "peut-être",
      mouseMode: "target",
      mouseSpeed: 500,
      hoverSpeed: -3,
      dprMax: 9,
      maxFps: 500,
      bufferFormat: "half",
      image: "void mainImage(out vec4 c, in vec2 p){ c = vec4(1.0); }",
      bufferA: 42,
      common: "x".repeat(MAX_SOURCE_CHARS + 1),
    });
    expect(live).toMatchObject({
      play: false,
      playOnHover: true,
      mouseMode: "target",
      mouseSpeed: 100,
      hoverSpeed: 0,
      dprMax: 4,
      maxFps: 240,
      bufferFormat: "rgba16f",
    });
    expect(readShaderParams({ maxFps: "30" }).live.maxFps).toBe(30);
    expect(live.image).toMatch(/mainImage/);
    expect(live.mouse).toBeUndefined();
    expect(invalid.sort()).toEqual(["bufferA", "common", "mouse"]);
    expect(readShaderParams({ mouseMode: "zigzag", bufferFormat: "nope" }).invalid).toEqual(["mouseMode", "bufferFormat"]);
    expect(readShaderParams(null)).toEqual({ live: {}, invalid: [] });
    // image vide : ignorée (l'attribut reste) ; buffer vide : retire la passe
    expect(readShaderParams({ image: "  ", bufferA: "" })).toEqual({ live: { bufferA: "" }, invalid: [] });
  });
});

type FakeRuntime = {
  isLost: boolean;
  size: { width: number; height: number };
  setBufferFormat: (f: string) => string;
  ensureTextures: ReturnType<typeof vi.fn>;
  ensureElementTexture: ReturnType<typeof vi.fn>;
  setSources: ReturnType<typeof vi.fn>;
  setPassChannels: ReturnType<typeof vi.fn>;
  getActivePasses: () => string[];
  getTextureSize: () => null;
  resize: ReturnType<typeof vi.fn>;
  render: ReturnType<typeof vi.fn>;
  dispose: ReturnType<typeof vi.fn>;
  setVideosPlaying: ReturnType<typeof vi.fn>;
};

function fakeRuntime(): FakeRuntime {
  return {
    isLost: false,
    size: { width: 32, height: 32 },
    setBufferFormat: (f: string) => f,
    ensureTextures: vi.fn(async () => {}),
    ensureElementTexture: vi.fn(),
    setSources: vi.fn(),
    setPassChannels: vi.fn(),
    getActivePasses: () => ["image"],
    getTextureSize: () => null,
    resize: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
    setVideosPlaying: vi.fn(),
  };
}

type Internal = {
  runtime: FakeRuntime | null;
  rebuild: () => Promise<void>;
  shouldAnimate: () => boolean;
  effDprMax: number;
  inView: boolean;
};

const OK_IMAGE = "void mainImage(out vec4 c, in vec2 p){ c = vec4(1.0); }";

describe("sonic-shader : état publié et pilotage par params", () => {
  beforeAll(() => {
    if (typeof globalThis.ResizeObserver === "undefined") {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as typeof ResizeObserver;
    }
    if (typeof globalThis.IntersectionObserver === "undefined") {
      globalThis.IntersectionObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
        root = null;
        rootMargin = "";
        thresholds = [];
      } as typeof IntersectionObserver;
    }
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  function mount(attrs: string): { el: SonicShader; internal: Internal; rt: FakeRuntime } {
    const el = TestUtils.bootstrap(`<sonic-shader style="width:32px;height:32px" ${attrs}></sonic-shader>`, true)[0] as SonicShader;
    const internal = el as unknown as Internal;
    const rt = fakeRuntime();
    return { el, internal, rt };
  }

  it("canal branché par sonic-mix (sous-publisher d'une autre source) : suit ses changements", async () => {
    const target = PublisherManager.get("shader-state-mix") as unknown as { _proxies_: Map<string, unknown> };
    const source = PublisherManager.get("shader-state-src") as unknown as { last: { set: (v: unknown) => void } };
    // Ce que fait sonic-mix pour {"channel0": "shader-state-src.last"}.
    target._proxies_.set("channel0", source.last);
    const { el } = mount(`dataProvider="shader-state-mix"`);
    await el.updateComplete;
    source.last.set({ url: "blob:abysse-1", mime: "image/png", width: 8, height: 8 });
    await Promise.resolve();
    await Promise.resolve();
    expect((el as unknown as { channel0: string }).channel0).toBe("blob:abysse-1");
  });

  it("control : écouté avant que le runtime existe, premier `save: 1` (clé absente au départ) → save()", async () => {
    const ctl = "shader-state-ctl";
    PublisherManager.get(ctl).set({ n: 0 });
    const { el } = mount(`control="${ctl}"`);
    await el.updateComplete;
    const calls: number[] = [];
    (el as unknown as { save: () => Promise<null> }).save = async () => { calls.push(1); return null; };
    PublisherManager.get(ctl).set({ n: 0, save: 1 });
    await Promise.resolve();
    expect(calls.length).toBe(1);
    PublisherManager.get(ctl).set({ n: 1, save: 1 });
    await Promise.resolve();
    expect(calls.length).toBe(1);
    PublisherManager.get(ctl).set({ n: 1, save: 2 });
    await Promise.resolve();
    expect(calls.length).toBe(2);
  });

  it("control.read : publie les valeurs exactes de read-region, effacées à la recompilation", async () => {
    const ctl = "shader-read-ctl", out = "shader-read-out";
    PublisherManager.get(ctl).set({});
    const { el, internal, rt } = mount(`control="${ctl}" out-data-provider="${out}" read-region="buffer-a 2 1 1 2"`);
    el.image = OK_IMAGE;
    await el.updateComplete;
    internal.runtime = rt;
    await internal.rebuild();
    const asked: unknown[] = [];
    const data = new Float32Array([0.1, -2, 3e-9, NaN, 1, 2, 3, 4]);
    (rt as unknown as { readBufferRect: unknown }).readBufferRect = (...a: unknown[]) => {
      asked.push(a);
      return { x: 2, y: 1, width: 1, height: 2, data };
    };
    PublisherManager.get(ctl).set({ read: 1 });
    await Promise.resolve();
    expect(asked).toEqual([["bufferA", 2, 1, 1, 2]]);
    const read = (PublisherManager.get(out).get() as { read: { seq: number; zones: { values: unknown[] }[] } }).read;
    expect(read).toMatchObject({ seq: 1, zones: [{ pass: "bufferA", width: 1, height: 2 }] });
    expect(read.zones[0].values).toEqual([Math.fround(0.1), -2, Math.fround(3e-9), null, 1, 2, 3, 4]);
    PublisherManager.get(ctl).set({ read: 2 });
    await Promise.resolve();
    expect(el.stateValue.read?.seq).toBe(2);
    await internal.rebuild();
    expect(el.stateValue.read).toBeNull();
  });

  it("read-region : zones valides et refusées", () => {
    expect(parseReadRegion("buffer-c 0 4 65 48")).toEqual([{ pass: "bufferC", x: 0, y: 4, width: 65, height: 48 }]);
    expect(parseReadRegion("buffer-a 0 0 1 2; image 1 1 1 1;")?.map((z) => z.pass)).toEqual(["bufferA", "image"]);
    expect(readShaderParams({ readRegion: "buffer-a 0 0 1 2" }).live.readRegion).toBe("buffer-a 0 0 1 2");
    expect(readShaderParams({ readRegion: "nul" }).invalid).toEqual(["readRegion"]);
    for (const bad of ["", "buffer-e 0 0 1 1", "buffer-a 0 0 1", "buffer-a -1 0 1 1", "buffer-a 0 0 1.5 1", "image 0 0 1024 1024", "buffer-a 0 0 1 1; x"]) {
      expect(parseReadRegion(bad)).toBeNull();
    }
  });

  it("publie idle, compiling puis ready dans le DP de sortie (sans écraser le reste)", async () => {
    const out = "shader-state-out";
    PublisherManager.get(out).set({ keep: 1 });
    const { el, internal, rt } = mount(`out-data-provider="${out}"`);
    await el.updateComplete;
    expect(PublisherManager.get(out).get()).toMatchObject({ keep: 1, status: "idle", error: null, errors: [] });

    const seen: string[] = [];
    el.addEventListener("shader-state", (e) => seen.push((e as CustomEvent).detail.status));
    el.image = OK_IMAGE;
    await el.updateComplete;
    internal.runtime = rt;
    await internal.rebuild();
    expect(seen).toContain("compiling");
    expect(el.stateValue).toMatchObject({ status: "ready", error: null, passes: ["image"] });
    expect(PublisherManager.get(out).get()).toMatchObject({ keep: 1, status: "ready", passes: ["image"] });
  });

  it("erreur de compilation : status error, error lisible, errors[] et event error conservé", async () => {
    const out = "shader-state-err";
    const { el, internal, rt } = mount(`out-data-provider="${out}"`);
    el.image = "void mainImage(out vec4 c, in vec2 p){\n  c = OUPS;\n}";
    await el.updateComplete;
    const full = buildFragmentSource("", el.image);
    rt.setSources.mockImplementation(() => {
      throw new ShaderCompileError(
        "Compile error (image): …",
        "image",
        `ERROR: 0:${lineOf(full, "OUPS")}: 'OUPS' : undeclared identifier`,
      );
    });
    const onError = vi.fn();
    el.addEventListener("error", onError);
    internal.runtime = rt;
    await internal.rebuild();
    const st = PublisherManager.get(out).get() as Record<string, unknown>;
    expect(st.status).toBe("error");
    expect(st.error).toBe("image, ligne 2 : 'OUPS' : undeclared identifier");
    expect(st.errors).toEqual([{ pass: "image", line: 2, column: null, message: "'OUPS' : undeclared identifier" }]);
    expect(onError).toHaveBeenCalledOnce();
    expect(onError.mock.calls[0][0].detail).toMatchObject({ pass: "image", message: "Compile error (image): …" });
    // L'erreur reste aussi à l'écran (comportement historique)
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".err")?.textContent).toMatch(/Compile error/);

    // Correction → ready, erreurs effacées
    rt.setSources.mockImplementation(() => {});
    await internal.rebuild();
    expect(PublisherManager.get(out).get()).toMatchObject({ status: "ready", error: null, errors: [] });
  });

  it("dataProvider partagé (form + out) : état publié, param0…3 intacts", async () => {
    const id = "shader-state-shared";
    PublisherManager.get(id).set({ param0: 0.42 });
    const { el } = mount(`dataProvider="${id}"`);
    await el.updateComplete;
    await tick();
    expect(PublisherManager.get(id).get()).toMatchObject({ param0: 0.42, status: "idle" });
    expect(el.param0).toBe(0.42);
  });

  it("n'écrit jamais son état dans le DP privé `__subscriber__N` d'un ancêtre (sonic-sdui) : sinon boucle de rendu", async () => {
    const priv = "__subscriber__shader-test";
    PublisherManager.get(priv).set({ nodes: [] });
    const el = TestUtils.bootstrap(`<div dataProvider="${priv}"><sonic-shader style="width:32px;height:32px"></sonic-shader></div>`, true)[0].querySelector("sonic-shader") as SonicShader;
    await el.updateComplete;
    await tick();
    expect(PublisherManager.get(priv).get()).toEqual({ nodes: [] });
    // Un ancêtre au DP ordinaire reste suivi.
    const pub = "shader-state-ancestor";
    PublisherManager.get(pub).set({});
    const el2 = TestUtils.bootstrap(`<div dataProvider="${pub}"><sonic-shader style="width:32px;height:32px"></sonic-shader></div>`, true)[0].querySelector("sonic-shader") as SonicShader;
    await el2.updateComplete;
    await tick();
    expect(PublisherManager.get(pub).get()).toMatchObject({ status: "idle" });
  });

  it("params : play / playOnHover / mouse / mouseMode / dprMax en direct, prioritaires sur les attributs", async () => {
    const params = "shader-live-params";
    PublisherManager.get(params).set({});
    const { el, internal, rt } = mount(`params="${params}" dpr-max="1.5"`);
    el.image = OK_IMAGE;
    await el.updateComplete;
    internal.runtime = rt;
    await internal.rebuild();
    internal.inView = true;
    const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) expect(internal.shouldAnimate()).toBe(true);
    expect(internal.effDprMax).toBe(1.5);

    PublisherManager.get(params).set({ play: false, dprMax: 1, mouse: false, mouseMode: "target" });
    await tick();
    expect(internal.shouldAnimate()).toBe(false);
    expect(el.stateValue.playing).toBe(false);
    expect(internal.effDprMax).toBe(1);
    expect(el.play).toBe(true); // l'attribut n'est pas réécrit
    expect(el.hasAttribute("play")).toBe(true);
    const lastResize = rt.resize.mock.calls.at(-1);
    expect(lastResize).toBeTruthy();

    // Clé retirée → l'attribut reprend la main
    PublisherManager.get(params).set({ dprMax: 1 });
    await tick();
    if (!reduced) expect(internal.shouldAnimate()).toBe(true);
    el.remove();
  });

  it("params : nouvelle source image → recompilation regroupée", async () => {
    const params = "shader-live-src";
    PublisherManager.get(params).set({});
    const { el, internal, rt } = mount(`params="${params}"`);
    el.image = OK_IMAGE;
    await el.updateComplete;
    internal.runtime = rt;
    await internal.rebuild();
    rt.setSources.mockClear();

    const src2 = "void mainImage(out vec4 c, in vec2 p){ c = vec4(0.5); }";
    PublisherManager.get(params).set({ image: "void mainImage(out vec4 c, in vec2 p){ c = vec4(0.4); }" });
    PublisherManager.get(params).set({ image: src2 });
    await tick(200);
    expect(rt.setSources).toHaveBeenCalledOnce();
    expect(rt.setSources.mock.calls[0][0].image).toBe(src2);
    expect(el.image).toBe(OK_IMAGE); // la propriété n'est pas réécrite

    // Même source : pas de recompilation
    rt.setSources.mockClear();
    PublisherManager.get(params).set({ image: src2, play: true });
    await tick(200);
    expect(rt.setSources).not.toHaveBeenCalled();
    el.remove();
  });
});

describe("image fixe : pas de rendu inutile", async () => {
  const { staticFrameKeys } = await import("./shader");
  const none = { kind: "none" } as const;
  const ch = (image: unknown[]) => new Map([["image", image]]) as never;
  const src = (image: string, extra: Record<string, string> = {}) => ({ common: "", image, bufferA: "", bufferB: "", bufferC: "", bufferD: "", ...extra }) as never;
  it("sans temps ni rétroaction : fixe, avec ses sources vivantes", () => {
    expect(staticFrameKeys(src("void mainImage(out vec4 c, in vec2 p){ c = texture(iChannel0, p); }"), ch([{ kind: "element", key: "#toile" }, none, none, none]))).toEqual(["#toile"]);
  });
  it("un uniforme cité en commentaire ne compte pas", () => {
    expect(staticFrameKeys(src("// Image fixe (iTime non lu)\n/* iFrame */ void mainImage(out vec4 c, in vec2 p){ c = vec4(1.0); }"), ch([none, none, none, none]))).toEqual([]);
    expect(staticFrameKeys(src("// commentaire\nfloat t = iTime;"), ch([none, none, none, none]))).toBeNull();
  });
  it("temps, tampons, vidéo : animé", () => {
    expect(staticFrameKeys(src("float t = iTime;"), ch([none, none, none, none]))).toBeNull();
    expect(staticFrameKeys(src("x", { bufferA: "y" }), ch([none, none, none, none]))).toBeNull();
    expect(staticFrameKeys(src("x"), ch([{ kind: "url", url: "a.mp4" }, none, none, none]))).toBeNull();
    expect(staticFrameKeys(src("x"), ch([{ kind: "self" }, none, none, none]))).toBeNull();
  });
});

describe("sonic-shader max-fps", () => {
  it("plafonne les images dessinées par la boucle (attribut puis params en direct)", async () => {
    const el = document.createElement("sonic-shader") as unknown as Record<string, unknown>;
    let now = 0;
    const spyNow = vi.spyOn(performance, "now").mockImplementation(() => now);
    const raf = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 0);
    const drawn: number[] = [];
    el.drawFrame = (t: number) => void drawn.push(t);
    const tick = (n: number) => {
      for (let i = 0; i < n; i++) {
        now += 1000 / 60;
        (el.loop as () => void)();
      }
    };
    el.maxFps = 30;
    tick(60);
    expect(drawn.length).toBe(30);
    drawn.length = 0;
    el.live = { maxFps: 0 };
    tick(60);
    expect(drawn.length).toBe(60);
    spyNow.mockRestore();
    raf.mockRestore();
  });
});
