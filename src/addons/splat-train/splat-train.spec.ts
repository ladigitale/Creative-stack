import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./splat-train";
import { brushConfig, datasetUrl, gpuProblem, type SonicSplatTrain, type SplatTrainState } from "./splat-train";
import type { BrushModule, BrushMessageLike } from "./brush";

const KIND = { NewProcess: 0, StartLoading: 1, SplatsUpdated: 2, DatasetLoaded: 3, TrainStep: 4, RefineStep: 5, EvalResult: 6, DoneTraining: 7, DoneLoading: 8, Warning: 9 };

/** Faux Brush : `total` itérations, 1 000 splats de plus à chaque raffinement. */
function fakeBrush(total: number) {
  const seen = { url: "", config: null as Record<string, unknown> | null, freed: 0, exports: 0, inits: 0 };
  let iter = 0;
  const mod: BrushModule = {
    BrushMessageKind: { ...KIND, 0: "NewProcess" },
    BrushApp: class {
      async init() { seen.inits++; }
      startTrainingFromUrl(url: string, cfg: (i: Record<string, unknown>) => Promise<Record<string, unknown> | null>) {
        seen.url = url;
        let first = true;
        return {
          async trainSteps(n: number): Promise<BrushMessageLike[]> {
            const out: BrushMessageLike[] = [];
            if (first) {
              first = false;
              seen.config = await cfg({ "total-train-iters": 30000, "sh-degree": 3, "seed": 42 });
              out.push({ kind: KIND.DatasetLoaded, trainViews: 52 }, { kind: KIND.SplatsUpdated, numSplats: 34000 });
            }
            for (let i = 0; i < n && iter < total; i++) {
              iter++;
              out.push({ kind: KIND.TrainStep, iter, elapsedMs: iter * 20 });
              if (iter % 100 === 0) out.push({ kind: KIND.RefineStep, iter, numSplats: 34000 + iter * 10 });
              if (iter % 200 === 0) out.push({ kind: KIND.EvalResult, iter, psnr: 20 + iter / 100, ssim: 0.5 });
            }
            return out;
          },
          currentSplats() {
            return { numSplats: 34000 + iter * 10, async exportPly() { seen.exports++; return new TextEncoder().encode(`ply\n${iter}`); }, free() {} };
          },
          free() { seen.freed++; },
        };
      }
    },
  };
  return { mod, seen };
}

describe("réglages", () => {
  it("transmet itérations, résolution, degré SH et plafond de splats à Brush", () => {
    const c = brushConfig({ seed: 42, "total-train-iters": 30000 }, { iterations: 2000, maxResolution: 640, shDegree: 1, maxSplats: 200000 });
    expect(c).toMatchObject({ seed: 42, "total-train-iters": 2000, "max-resolution": 640, "sh-degree": 1, "max-splats": 200000, "growth-stop-iter": 1000, "eval-every": 400 });
  });
  it("n'accepte qu'une URL https ou blob:", () => {
    expect(datasetUrl({ url: "https://api.test/x/dataset.zip" })).toBe("https://api.test/x/dataset.zip");
    expect(datasetUrl("blob:abc")).toBe("blob:abc");
    expect(datasetUrl("http://x/a.zip")).toBe("");
    expect(datasetUrl("javascript:alert(1)")).toBe("");
    expect(datasetUrl(null)).toBe("");
  });
});

describe("sonic-splat-train", () => {
  beforeEach(() => {
    vi.stubGlobal("navigator", { ...navigator, gpu: { requestAdapter: async () => ({ limits: { maxStorageBuffersPerShaderStage: 16 } }) } });
    let n = 0;
    URL.createObjectURL = vi.fn(() => `blob:ply-${++n}`) as typeof URL.createObjectURL;
    URL.revokeObjectURL = vi.fn();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  function mount(attrs: Record<string, string>, total = 600) {
    const brush = fakeBrush(total);
    const el = document.createElement("sonic-splat-train") as SonicSplatTrain;
    el.loader = async (progress) => { progress?.(5, 10); progress?.(10, 10); return brush.mod; };
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    return { el, brush };
  }

  const state = (n = "trainState") => get(n) as SplatTrainState;
  const until = async (pred: () => boolean) => { for (let i = 0; i < 200 && !pred(); i++) await new Promise((r) => setTimeout(r, 0)); };

  it("entraîne la source, publie des aperçus .ply puis le résultat final", async () => {
    set("reco", { dataset: { url: "https://api.test/r/dataset.zip" } });
    set("trainCtl", { start: 0 });
    const { brush } = mount({ id: "train", source: "reco.dataset", control: "trainCtl", iterations: "600", "preview-every": "200", "sh-degree": "2", flip: "" });
    expect(state().status).toBe("idle");
    set("trainCtl", { start: 1 });
    await until(() => state().status === "done");
    const s = state();
    expect(brush.seen.url).toBe("https://api.test/r/dataset.zip");
    expect(brush.seen.config).toMatchObject({ "total-train-iters": 600, "sh-degree": 2, seed: 42 });
    expect(s).toMatchObject({ status: "done", iter: 600, total: 600, progress: 1, views: 52, psnr: 26, engine: 1 });
    expect(s.splats).toBe(34000 + 6000);
    expect(brush.seen.exports).toBe(4); // 200, 400, 600 + fin
    expect(s.asset).toMatchObject({ kind: "splat", format: "ply", name: "splats-600.ply", flip: true });
    expect(s.ply?.url).toBe(s.asset?.url);
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(3);
  });

  it("démarre seul avec auto, s'arrête sur stop et garde le dernier aperçu", async () => {
    set("reco2", { url: "https://api.test/r2/dataset.zip" });
    set("ctl2", { stop: 0 });
    const { brush } = mount({ id: "t2", source: "reco2", control: "ctl2", auto: "", iterations: "100000", "preview-every": "100" }, 100000);
    await until(() => (state("t2State").previews ?? 0) >= 1);
    set("ctl2", { stop: 1 });
    await until(() => brush.seen.freed === 1);
    expect(state("t2State").status).toBe("stopped");
    expect(state("t2State").asset).not.toBeNull();
    expect(brush.seen.freed).toBe(1);
  });

  it("prend la dernière source mise à jour parmi plusieurs", async () => {
    set("srcA", { url: "https://api.test/a.zip" });
    const { el, brush } = mount({ id: "t7", source: "srcA, srcB.ref", iterations: "100" }, 100);
    set("srcB", { ref: { url: "blob:colmap-1", name: "jeu.zip" } });
    await el.start();
    expect(brush.seen.url).toBe("blob:colmap-1");
    set("srcA", { url: "https://api.test/a2.zip" });
    await el.start();
    expect(brush.seen.url).toBe("https://api.test/a2.zip");
  });

  it("signale un moteur arrêté (panic WebAssembly) au lieu de rester bloqué", async () => {
    set("reco8", { url: "https://api.test/r8/dataset.zip" });
    const { el, brush } = mount({ id: "t8", source: "reco8" });
    const stuck = { trainSteps: () => new Promise<never>(() => {}), currentSplats: () => null, free() {} };
    const App = brush.mod.BrushApp;
    brush.mod.BrushApp = class extends App { startTrainingFromUrl() { return stuck; } } as typeof App;
    el.stallMs = 50;
    await el.start();
    expect(state("t8State")).toMatchObject({ status: "error", error: expect.stringContaining("aucune réponse") });

    const { el: el9, brush: b9 } = mount({ id: "t9", source: "reco8" });
    const App9 = b9.mod.BrushApp;
    b9.mod.BrushApp = class extends App9 { startTrainingFromUrl() { return stuck; } } as typeof App9;
    const run = el9.start();
    await until(() => state("t9State").phase === "donnees");
    window.dispatchEvent(new ErrorEvent("error", { error: new WebAssembly.RuntimeError("unreachable") }));
    await run;
    expect(state("t9State")).toMatchObject({ status: "error", error: expect.stringContaining("carte graphique") });
  });

  it("lit les réglages du DP settings au démarrage", async () => {
    set("reco6", { url: "https://api.test/r6/dataset.zip" });
    set("reglages6", { iterations: 200, maxResolution: 9999, shDegree: 0 });
    const { el, brush } = mount({ id: "t6", source: "reco6", settings: "reglages6", iterations: "5000" }, 200);
    await el.start();
    expect(brush.seen.config).toMatchObject({ "total-train-iters": 200, "max-resolution": 1920, "sh-degree": 0 });
    expect(state("t6State")).toMatchObject({ status: "done", total: 200 });
  });

  it("signale l'absence de WebGPU et de source", async () => {
    vi.stubGlobal("navigator", { ...navigator, gpu: undefined });
    set("reco3", { url: "https://api.test/r3/dataset.zip" });
    const { el } = mount({ id: "t3", source: "reco3" });
    await el.start();
    expect(state("t3State")).toMatchObject({ status: "unsupported", error: expect.stringContaining("WebGPU") });
    const { el: el4 } = mount({ id: "t4" });
    await el4.start();
    expect(state("t4State")).toMatchObject({ status: "error", error: expect.stringContaining("aucun jeu") });
  });

  it("refuse un GPU trop limité avant de télécharger le moteur", async () => {
    vi.stubGlobal("navigator", { ...navigator, gpu: { requestAdapter: async () => ({ limits: { maxStorageBuffersPerShaderStage: 10 } }) } });
    set("reco7", { url: "https://api.test/r7/dataset.zip" });
    const { el, brush } = mount({ id: "t7", source: "reco7" });
    await el.start();
    expect(state("t7State")).toMatchObject({ status: "unsupported", error: expect.stringContaining("10 tampons de calcul sur 12") });
    expect(brush.seen.inits).toBe(0);
    expect(brush.seen.config).toBeNull();
  });

  it("vérifie l'adaptateur WebGPU", async () => {
    expect(await gpuProblem(undefined)).toContain("WebGPU");
    expect(await gpuProblem({ requestAdapter: async () => null })).toContain("aucune carte graphique");
    expect(await gpuProblem({ requestAdapter: async () => { throw new Error("x"); } })).toContain("aucune carte graphique");
    expect(await gpuProblem({ requestAdapter: async () => ({ limits: { maxStorageBuffersPerShaderStage: 8 } }) })).toContain("8 tampons");
    expect(await gpuProblem({ requestAdapter: async () => ({ limits: { maxStorageBuffersPerShaderStage: 12 } }) })).toBeNull();
    expect(await gpuProblem({ requestAdapter: async () => ({}) })).toBeNull();
  });

  it("met en pause et reprend", async () => {
    set("reco5", { url: "https://api.test/r5/dataset.zip" });
    set("ctl5", { pause: false });
    const { el } = mount({ id: "t5", source: "reco5", control: "ctl5", iterations: "3000", "preview-every": "0" }, 3000);
    void el.start();
    await until(() => state("t5State").status === "training");
    set("ctl5", { pause: true });
    await until(() => state("t5State").status === "paused");
    const at = state("t5State").iter;
    for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0));
    expect(state("t5State").iter).toBeLessThanOrEqual(at + 10);
    set("ctl5", { pause: false });
    await until(() => state("t5State").status === "done");
    expect(state("t5State").iter).toBe(3000);
  });
});
