import { afterEach, describe, expect, it } from "vitest";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { encodeOnnx } from "../../shared/onnx";
import { SonicNeural, type NeuralState } from "./neural";
import { NeuralTrainer, fieldNames, loadNeural, readExamples, writeFields, type NeuralExample, type NeuralSettings } from "./neural-core";

void SonicNeural;

const S: NeuralSettings = { hiddenUnits: 16, layers: 1, activation: "tanh", learningRate: 0.02, epochs: 400, seed: 1 };
const learn = (ex: NeuralExample[], s: Partial<NeuralSettings> = {}) => {
  const t = new NeuralTrainer(ex, Object.keys(ex[0].input), Object.keys(ex[0].output), { ...S, ...s });
  while (!t.done) t.step();
  return t;
};
const CORNERS: NeuralExample[] = [
  { input: { x: 0, y: 0 }, output: { cutoff: 200, volume: 0 } },
  { input: { x: 1, y: 0 }, output: { cutoff: 8000, volume: 0.2 } },
  { input: { x: 0, y: 1 }, output: { cutoff: 1000, volume: 1 } },
  { input: { x: 1, y: 1 }, output: { cutoff: 4000, volume: 0.5 } },
];

const mount = (attrs: Record<string, string>): SonicNeural => {
  const el = document.createElement("sonic-neural") as SonicNeural;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
};
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const until = async (fn: () => boolean, ms = 6000) => { const t0 = Date.now(); while (!fn() && Date.now() - t0 < ms) await tick(10); };
const get = (path: string) => JSON.parse(JSON.stringify(dp(path).get() ?? null));
const done = (p: string) => until(() => (get(p) as NeuralState | null)?.status === "done");

afterEach(() => { document.body.innerHTML = ""; localStorage.clear(); });

describe("neural-core", () => {
  it("apprend plusieurs sorties à partir de quelques exemples et glisse entre elles", () => {
    for (const s of [{}, { layers: 2 }, { layers: 3, hiddenUnits: 32 }, { activation: "relu" as const }]) {
      const t = learn(CORNERS, s);
      expect(t.precision()).toBeGreaterThan(0.97);
      for (const e of CORNERS) {
        const r = t.neural.run(e.input);
        expect(Math.abs(r.cutoff - e.output.cutoff)).toBeLessThan(400);
        expect(Math.abs(r.volume - e.output.volume)).toBeLessThan(0.05);
      }
    }
    const mid = learn(CORNERS).neural.run({ x: 0.5, y: 0 });
    expect(mid.cutoff).toBeGreaterThan(1000);
    expect(mid.cutoff).toBeLessThan(7500);
  });

  it("reste dans les valeurs montrées, sauf margin ; ignore une entrée jamais variée ; un seul exemple suffit", () => {
    const t = learn([{ input: { x: 0, z: 5 }, output: { v: 0 } }, { input: { x: 1, z: 5 }, output: { v: 10 } }]);
    expect(t.neural.run({ x: 9, z: 5 }).v).toBeLessThanOrEqual(10);
    expect(t.neural.run({ x: 9, z: 5 }, 0.5).v).toBeLessThanOrEqual(15);
    expect(t.neural.run({ x: 0.3, z: 5 }).v).toBe(t.neural.run({ x: 0.3, z: 900 }).v);
    expect(learn([{ input: { x: 3 }, output: { v: 7 } }]).neural.run({ x: 99 })).toEqual({ v: 7 });
  });

  it("repart du modèle courant quand la forme est la même", () => {
    const a = learn(CORNERS);
    const b = new NeuralTrainer(CORNERS, ["x", "y"], ["cutoff", "volume"], S, a.neural);
    b.step();
    expect(b.loss).toBeLessThan(0.01);
  });

  it("modèle JSON : aller-retour identique, contenu douteux refusé", () => {
    const n = learn(CORNERS).neural, m = JSON.parse(JSON.stringify(n.toModel()));
    expect(loadNeural(m).run({ x: 0.3, y: 0.8 }).cutoff).toBeCloseTo(n.run({ x: 0.3, y: 0.8 }).cutoff, 1);
    for (const bad of [null, {}, { ...m, format: "x" }, { ...m, dims: [2, 5000, 2] }, { ...m, dims: [3, 16, 2] }, { ...m, weights: [[1], [2]] }, { ...m, biases: [m.biases[0], ["a", 1]] }, { ...m, outputs: [{ name: "__proto__.x", min: 0, max: 1 }, m.outputs[1]] }]) {
      expect(() => loadNeural(bad)).toThrow();
    }
  });

  it("la description ONNX donne la même réponse et s'encode", () => {
    for (const activation of ["tanh", "relu"] as const) {
      const n = learn(CORNERS, { activation, layers: 2 }).neural, g = n.toOnnx(), T = new Map(g.tensors!.map((t) => [t.name, t]));
      const run = (x: number[]) => {
        const v = new Map<string, number[]>([["x", x]]);
        const read = (k: string) => v.get(k) ?? T.get(k)!.data;
        for (const o of g.nodes) {
          const [a, b, c] = o.inputs.map(read);
          v.set(o.outputs[0], o.op === "Mul" ? a.map((q, i) => q * b[i]) : o.op === "Add" ? a.map((q, i) => q + b[i]) : o.op === "Tanh" ? a.map(Math.tanh) : o.op === "Relu" ? a.map((q) => Math.max(0, q))
            : o.op === "Clip" ? a.map((q) => Math.min(c[0], Math.max(b[0], q))) : c.map((bias, j) => bias + a.reduce((s, q, i) => s + q * b[i * c.length + j], 0)));
        }
        return v.get("y")!;
      };
      for (const [x, y] of [[0, 0], [0.4, 0.7], [3, -2]]) {
        const r = n.run({ x, y });
        run([x, y]).forEach((q, i) => expect(q).toBeCloseTo([r.cutoff, r.volume][i], 6));
      }
      expect(encodeOnnx(g).length).toBeGreaterThan(200);
    }
  });

  it("lit des exemples imbriqués ou à plat, écarte les lignes incomplètes", () => {
    expect(readExamples([{ x: 1, son: { v: "2" } }, { x: "", son: { v: 1 } }, null], ["x"], ["son.v"])).toEqual([{ input: { x: 1 }, output: { "son.v": 2 } }]);
    expect(readExamples([{ input: { x: true }, output: { v: 3 } }], [], [])).toEqual([{ input: { x: 1 }, output: { v: 3 } }]);
    expect(fieldNames(" a, b.c ,a,, __proto__.x, d..e")).toEqual(["a", "b.c"]);
    const base = { a: 1, fx: { k: 2, list: [1, 2] } };
    expect(writeFields(base, { "fx.v": 3, "fx.list.1": 9 })).toEqual({ a: 1, fx: { k: 2, v: 3, list: [1, 9] } });
    expect(base.fx.list).toEqual([1, 2]);
  });
});

describe("sonic-neural", () => {
  it("montre, apprend, joue : champs imbriqués, sorties fusionnées, présence", async () => {
    set("n1in", { right: { x: 0, present: 1 }, bruit: { a: 1 } });
    set("n1t", { cutoff: 100, volume: 0 });
    set("n1out", { note: 60 });
    set("n1c", { record: 0 });
    mount({ "input-from": "n1in", inputs: "right.x", when: "right.present", "target-from": "n1t", outputs: "cutoff, volume", "out-data-provider": "n1out", "state-provider": "n1s", control: "n1c", "auto-train": "" });
    await tick();
    expect(get("n1s")).toMatchObject({ status: "empty", count: 0, present: 1 });
    set("n1c", { record: 1 });
    set("n1in", { right: { x: 1, present: 1 } });
    set("n1t", { cutoff: 900, volume: 1 });
    set("n1c", { record: 2 });
    await done("n1s");
    const s = get("n1s") as NeuralState;
    expect(s).toMatchObject({ count: 2, stale: 0, error: null });
    expect(s.precision).toBeGreaterThan(0.97);
    expect(s.inputs[0]).toMatchObject({ name: "right.x", min: 0, max: 1, active: 1 });
    await tick();
    expect(get("n1out").note).toBe(60);
    expect(get("n1out").cutoff).toBeGreaterThan(850);
    set("n1in", { right: { x: 0, present: 1 } });
    await tick();
    expect(get("n1out").cutoff).toBeLessThan(150);
    // Main perdue : la dernière réponse reste.
    set("n1in", { right: { x: 1, present: 0 } });
    await tick(120);
    expect(get("n1out").cutoff).toBeLessThan(150);
    expect(get("n1s").present).toBe(0);
  });

  it("chemins complets sur plusieurs DataProviders, écriture d'une sous-clé, réglages en direct", async () => {
    set("n2a", { x: 0 }); set("n2b", { niveau: 0 }); set("n2t", { v: 0 }); set("n2c", {}); set("n2p", { hiddenUnits: 8 });
    const el = mount({ inputs: "n2a.x, n2b.niveau", "target-from": "n2t", outputs: "v", "out-data-provider": "n2out", "state-provider": "n2s", control: "n2c", params: "n2p", "auto-train": "" });
    await tick();
    expect(el.record()).toBe(true);
    set("n2a.x", 1); set("n2t.v", 5);
    await tick();
    expect(el.record()).toBe(true);
    await done("n2s");
    await tick(120);
    expect(get("n2out").v).toBeGreaterThan(4.7);
    expect(get("n2s")).toMatchObject({ size: 2 * 8 + 8 + 8 + 1, settings: { hiddenUnits: 8 } });
    expect(get("n2s").inputs[1].active).toBe(0);
    set("n2p", { hiddenUnits: 4, layers: 2 });
    await until(() => get("n2s").size === 2 * 4 + 4 + 4 * 4 + 4 + 4 + 1 && get("n2s").status === "done");
    expect(get("n2s").size).toBe(37);
  });

  it("exemples et modèle par DataProvider, dans les deux sens, sans réapprendre au rechargement", async () => {
    set("n3e", [{ x: 0, v: 1 }, { x: 1, v: 3 }]);
    set("n3in", { x: 1 });
    const el = mount({ "input-from": "n3in", inputs: "x", outputs: "v", examples: "n3e", model: "n3m", "state-provider": "n3s", "auto-train": "" });
    await done("n3s");
    const m = get("n3m");
    expect(m.format).toBe("sonic-neural/1");
    el.undo();
    await tick();
    expect(get("n3e")).toEqual([{ input: { x: 0 }, output: { v: 1 } }]);
    el.remove();
    set("n3m2", m);
    set("n3p", { hiddenUnits: 16, learningRate: 0.03 });
    const b = mount({ "input-from": "n3in", model: "n3m2", params: "n3p", "out-data-provider": "n3o", "state-provider": "n3s2", "auto-train": "", examples: "n3e2" });
    set("n3e2", [{ input: { x: 0 }, output: { v: 1 } }]);
    await tick(150);
    expect(get("n3s2").status).toBe("done");
    expect(b.predict({ x: 1 })!.v).toBeGreaterThan(2.9);
    expect(get("n3o").v).toBeGreaterThan(2.9);
    set("n3m2", { format: "autre" });
    await tick(150);
    expect(get("n3s2")).toMatchObject({ status: "error", error: "format de modèle inconnu" });
  });

  it("play coupe les sorties, clear oublie tout, export publie l'ONNX, les refus sont expliqués", async () => {
    set("n4in", { x: 0 }); set("n4t", { v: 0 }); set("n4c", { play: true, export: 0, clear: 0, record: 0 });
    const el = mount({ "input-from": "n4in", inputs: "x", "target-from": "n4t", outputs: "v", "out-data-provider": "n4t", "state-provider": "n4s", control: "n4c", "export-provider": "n4x", model: "n4m", "auto-train": "" });
    await tick();
    set("n4c", { play: false, export: 1, clear: 0, record: 0 });
    await tick(120);
    expect(get("n4s").error).toContain("rien à exporter");
    el.record();
    set("n4in", { x: 1 }); set("n4t", { v: 8 });
    el.record();
    await done("n4s");
    set("n4in", { x: 0 });
    await tick();
    expect(get("n4t").v).toBe(8); // en pause : le curseur visé n'est pas touché
    set("n4c.play", true);
    await tick();
    expect(get("n4t").v).toBeLessThan(0.5);
    set("n4c.export", 2);
    await tick();
    expect(get("n4x").onnx.inputs[0].shape).toEqual(["N", 1]);
    set("n4c.clear", 1);
    await tick(120);
    expect(get("n4s")).toMatchObject({ status: "empty", count: 0, size: 0 });
    expect(get("n4m")).toBeNull();
    set("n4in", { x: null });
    await tick();
    set("n4c.record", 1);
    await tick(120);
    expect(get("n4s").error).toContain("entrée absente");
  });

  it("smooth-ms fait glisser la sortie, recording retient en continu, storage restaure", async () => {
    set("n5in", { x: 0 }); set("n5t", { v: 0 });
    const attrs = { "input-from": "n5in", inputs: "x", "target-from": "n5t", outputs: "v", "out-data-provider": "n5o", "state-provider": "n5s", "smooth-ms": "300", storage: "n5", examples: "n5e", "auto-train": "" };
    const el = mount(attrs);
    await tick();
    el.record(); set("n5in", { x: 1 }); set("n5t", { v: 10 }); el.record();
    await done("n5s");
    await until(() => get("n5o")?.v > 9.5, 1500);
    set("n5in", { x: 0 });
    await tick(60);
    const mid = get("n5o").v;
    expect(mid).toBeGreaterThan(1);
    expect(mid).toBeLessThan(9.5);
    await until(() => get("n5o").v < 0.5, 1500);
    expect(get("n5o").v).toBeLessThan(0.5);
    el.remove();
    set("n5e", [{ input: { x: 5 }, output: { v: 5 } }]); // exemples de départ : la mémoire locale prime
    const b = mount(attrs);
    await tick(50);
    expect(b.getState()).toMatchObject({ status: "done", count: 2 });
    expect(get("n5e")).toHaveLength(2);
    b.setAttribute("sample-ms", "20");
    b.setAttribute("control", "n5c");
    set("n5c", { recording: true });
    await tick(120);
    set("n5c", { recording: false });
    const n = b.getState().count;
    expect(n).toBeGreaterThan(3);
    await tick(80);
    expect(b.getState().count).toBe(n);
  });

  it("une sortie rebranchée sur l'entrée ne bloque pas la page", async () => {
    set("n6", { x: 0.2 });
    set("n6e", [{ x: 0, v: 0 }, { x: 1, v: 1 }].map((r) => ({ input: { x: r.x }, output: { x: 1 - r.v } })));
    mount({ "input-from": "n6", "out-data-provider": "n6", examples: "n6e", "state-provider": "n6s", "auto-train": "" });
    await done("n6s");
    expect(get("n6s").status).toBe("done");
  });
});
