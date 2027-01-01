import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

type Proc = { receive(d: unknown): void; process(i: Float32Array[][], o: Float32Array[][]): boolean };
const kinds: Record<string, new () => Proc> = {};
const SR = 48000;
beforeEach(() => {
  Object.assign(globalThis, { sampleRate: SR, currentTime: 0, AudioWorkletProcessor: class { port = { postMessage() {} }; }, registerProcessor: (n: string, c: new () => Proc) => (kinds[n] = c) });
  (0, eval)(readFileSync(resolve(__dirname, "../worklet/processors.js"), "utf8"));
});

type Mod = { id: string; type: string; p?: Record<string, number> };
/** Une seconde de son du module `x`, après une demi-seconde de mise en route. */
function play(mods: Mod[], cables: string[]): Float32Array {
  const p = new kinds["cs-modular"]();
  const link = cables.map((c) => ({ from: c.split(" ")[0], to: c.split(" ")[1] }));
  p.receive(toGraph(readRack({ modules: [...mods.map((m) => ({ p: {}, ...m })), { id: "out", type: "out", p: { lvl: 0.5 } }], cables: link })));
  const all = new Float32Array(SR);
  for (let b = 0; b < 562; b++) {
    const o = [[new Float32Array(128), new Float32Array(128)]];
    p.process([], o);
    if (b >= 187) all.set(o[0][0], (b - 187) * 128);
  }
  return all;
}
/** Force d'une fréquence, en hertz. */
function force(x: Float32Array, hz: number): number {
  let a = 0;
  let b = 0;
  for (let k = 0; k < x.length; k++) (a += x[k] * Math.cos((2 * Math.PI * hz * k) / SR)), (b += x[k] * Math.sin((2 * Math.PI * hz * k) / SR));
  return (2 * Math.hypot(a, b)) / x.length;
}
const F = 440;
const vco = { id: "x", type: "vco", p: { freq: 9, drift: 0 } };
const dc = (v: number) => ({ id: "d", type: "dc", p: { v } });

describe("couleur commandée", () => {
  it("SHAPE enrichit la sinusoïde sans changer la note ni créer de repliement", () => {
    const plain = play([vco], ["x.osin out.l"]);
    const bent = play([vco, dc(0.8)], ["x.osin out.l", "d.oout x.shape"]);
    expect(force(plain, 2 * F) / force(plain, F)).toBeLessThan(0.02);
    expect(force(bent, 2 * F) / force(bent, F)).toBeGreaterThan(0.2);
    for (const hz of [F + 170, 2 * F + 130, 4 * F + 90]) expect(force(bent, hz) / force(bent, F)).toBeLessThan(0.01);
  });
  it("SHAPE garde les dents et les triangles propres", () => {
    const top = { id: "x", type: "vco", p: { freq: 40, drift: 0 } };
    const f = 261.6256 * 2 ** (40 / 12);
    for (const o of ["osaw", "otri"]) {
      const x = play([top, dc(0.6)], [`x.${o} out.l`, "d.oout x.shape"]);
      let worst = 0;
      for (let hz = 150; hz < f * 0.9; hz += 50) worst = Math.max(worst, force(x, hz));
      expect(worst / force(x, f)).toBeLessThan(0.02);
    }
  });
  it("les commandes de timbre gardent la force du son", () => {
    const rms = (x: Float32Array) => Math.sqrt(x.reduce((n, v) => n + v * v, 0) / x.length);
    for (const [type, p, port, v] of [["sat", { amt: 0.3 }, "cv", 0.75], ["diode", { amt: 0.4 }, "cv", 0.6], ["fold", { amt: 0.5 }, "sym", 0.4], ["wrap", { amt: 0.5 }, "sym", 0.7]] as const) {
      const at = (k: number) => rms(play([vco, dc(k), { id: "s", type, p }], ["x.osaw s.in", `d.oout s.${port}`, "s.oout out.l"]));
      expect(Math.abs(20 * Math.log10(at(v) / at(0))), type).toBeLessThan(2.5);
    }
  });
  it("SHAPE mène la dent de scie vers le carré ou vers l’octave", () => {
    const at = (v: number) => play([vco, dc(v)], ["x.osaw out.l", "d.oout x.shape"]);
    expect(force(at(1), 2 * F) / force(at(1), F)).toBeLessThan(0.02);
    expect(force(at(-0.95), F) / force(at(-0.95), 2 * F)).toBeLessThan(0.1);
  });
  it("PHASE décale deux oscillateurs accordés jusqu’à les annuler, et revient", () => {
    const two = [{ ...vco, id: "a" }, vco, { id: "m", type: "mix", p: { l1: 0.7, l2: 0.7 } }];
    const c = ["a.osaw m.1", "x.osaw m.2", "m.oout out.l"];
    const near = force(play(two, c), F);
    const half = force(play([...two, dc(0.5)], [...c, "d.oout x.phase"]), F);
    expect(half / near).toBeLessThan(0.1);
  });
  it("un oscillateur qui se module lui-même reste à sa note et gagne des harmoniques", () => {
    const x = play([vco, { id: "g", type: "att", p: { amt: 0.16 } }], ["x.osin out.l", "x.osin g.in", "g.oout x.phase"]);
    expect(force(x, 2 * F) / force(x, F)).toBeGreaterThan(0.1);
    expect(force(x, F)).toBeGreaterThan(0.1);
  });
  it("INDEX et FB ouvrent la FM", () => {
    const m: Mod[] = [{ id: "a", type: "op", p: { ratio: 1 } }, { id: "x", type: "op", p: { ratio: 1, idx: 0.02 } }];
    const c = ["a.oout x.pm", "x.oout out.l"];
    const f = 261.6256;
    const lo = play(m, c);
    const hi = play([...m, dc(0.4)], [...c, "d.oout x.index"]);
    expect(force(hi, 3 * f)).toBeGreaterThan(10 * force(lo, 3 * f));
    expect(force(play([...m, dc(0.7)], [...c, "d.oout x.fb"]), 3 * f)).toBeGreaterThan(5 * force(lo, 3 * f));
  });
  it("SYM ajoute les harmoniques paires sans tension fixe", () => {
    const m = [vco, { id: "f", type: "fold", p: { amt: 1.2 } }];
    const c = ["x.osin f.in", "f.oout out.l"];
    const x = play([...m, dc(0.5)], [...c, "d.oout f.sym"]);
    // sans SYM, le repli vivant en laisse passer un rien, tiré au hasard
    expect(force(x, 2 * F)).toBeGreaterThan(10 * Math.min(...[0, 1, 2, 3].map(() => force(play(m, c), 2 * F))));
    expect(Math.abs(x.reduce((a, b) => a + b, 0) / x.length)).toBeLessThan(0.02);
  });
  it("DRIVE commandé sature plus", () => {
    const m = [vco, { id: "s", type: "sat", p: { amt: 0.6 } }];
    const c = ["x.osin s.in", "s.oout out.l"];
    expect(force(play([...m, dc(0.8)], [...c, "d.oout s.cv"]), 3 * F)).toBeGreaterThan(3 * force(play(m, c), 3 * F));
  });
  it("synchro dure : le second oscillateur balaie son timbre, la note reste celle du premier", () => {
    const m = [{ ...vco, id: "a" }, { id: "x", type: "vco", p: { freq: 16, fm: 0.2, drift: 0 } }];
    for (const v of [0.1, 0.45, 0.8]) {
      const x = play([...m, dc(v)], ["a.osqr x.sync", "d.oout x.fm", "x.osaw out.l"]);
      let on = 0;
      let off = 0;
      for (let k = 1; k < 9; k++) (on += force(x, k * F)), (off += force(x, (k + 0.37) * F));
      expect(off / on).toBeLessThan(0.02);
    }
  });
  it("RETOUR : une boucle trop forte ne tient pas toute seule", () => {
    const loop = (head: Mod, a: string, b: string) => {
      const x = play([{ id: "k", type: "clock", p: { bpm: 60 } }, { id: "c", type: "count", p: { n: 64 } }, { id: "n", type: "noise" }, { id: "e", type: "ad", p: { d: 0.05 } }, { id: "v", type: "vca" }, head, { id: "d", type: "delay", p: { t: 0.05, fb: 0, mix: 1 } }], ["k.obar c.clk", "c.ocar e.trig", "k.o14 c.rst", "n.owht v.in", "k.o14 e.trig", "e.oenv v.cv", `v.oout h.${a}`, "h.oout d.in", `d.owet h.${b}`, "d.owet out.l"]);
      const rms = (i: number) => Math.sqrt(x.subarray(i, i + 4800).reduce((q, y) => q + y * y, 0) / 4800);
      return rms(SR * 0.4) / rms(SR * 0.52);
    };
    const free = loop({ id: "h", type: "mix", p: { l1: 1, l2: 1.2 } }, "1", "2");
    const held = loop({ id: "h", type: "retour", p: { l1: 1, l2: 1.2, hold: 0.3 } }, "in", "ret");
    expect(free).toBeGreaterThan(0.5);
    expect(held).toBeLessThan(0.05);
  });
});
