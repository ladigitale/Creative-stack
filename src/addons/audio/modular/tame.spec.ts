import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; mods: { id: string; o: Float64Array }[] };
const reg: Record<string, unknown> = {};
new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8"))(
  class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), 48000, 0);

const run = (modules: unknown[], cables: [string, string][], sec: number) => {
  const p = new (reg["cs-modular"] as new () => Proc)();
  p.receive(toGraph(readRack({ modules, cables: cables.map(([from, to]) => ({ from, to })) } as never)));
  const out: number[] = [];
  for (let b = 0; b < (sec * 48000) / 128; b++) {
    const o = [[new Float32Array(128), new Float32Array(128)]];
    p.process([], o);
    out.push(...o[0][0]);
  }
  return out;
};
const peak = (x: number[]) => x.reduce((a, v) => Math.max(a, Math.abs(v)), 0);

describe("boucles et oscillateurs", () => {
  it("un résonateur poussé à fond ne s'emballe pas", () => {
    const x = run(
      [{ id: "1", type: "vco", p: { freq: 0 } }, { id: "2", type: "comb", p: { freq: 0, fb: 0.97, damp: 0 } }, { id: "3", type: "att", p: { amt: 0.1 } }, { id: "4", type: "out", p: { lvl: 1 } }],
      [["1.osaw", "2.in"], ["2.oout", "3.in"], ["3.oout", "4.l"]],
      1.5,
    );
    expect(x.every(Number.isFinite)).toBe(true);
    expect(peak(x)).toBeLessThan(0.2);
  });
  it("DRIFT adoucit et fait vivre la dent de scie, qui reste pure sans lui", () => {
    const edge = (drift: number) => {
      const x = run([{ id: "1", type: "vco", p: { freq: -12, drift } }, { id: "4", type: "out", p: { lvl: 0.5 } }], [["1.osaw", "4.l"]], 1).slice(4800);
      let e = 0, s = 0;
      for (let k = 1; k < x.length; k++) (e += (x[k] - x[k - 1]) ** 2), (s += x[k] ** 2);
      return e / s;
    };
    expect(edge(0.3)).toBeLessThan(0.7 * edge(0));
  });
  it("la main ne fait jamais passer le disque à plus d'environ deux fois sa vitesse", () => {
    const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
    const hand = new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", src + ";return hand;")(class {}, () => 0, 48000, 0) as (m: unknown, t: number, w: number, sr: number) => number;
    for (const step of [4000, 6000, 9000]) {
      const m = { hand2: null as Float64Array | null, g: new Float64Array(8) };
      const speeds: number[] = [];
      let was = 0;
      for (let k = 0; k < step * 400; k++) {
        const at = hand(m, k % step < 100 ? 1 : 0, 1, 48000);
        const v = Math.abs(at - was) * 48000;
        was = at;
        // les sauts entre deux figures sont rattrapés par le poids de la main
        if (m.hand2![8] > 0 && k % step > 2) speeds.push(v);
      }
      speeds.sort((a, b) => a - b);
      expect(speeds[Math.floor(speeds.length * 0.995)]).toBeLessThan(2.1);
      expect(speeds[Math.floor(speeds.length * 0.5)]).toBeGreaterThan(0.3);
    }
  });
  it("QUANT ne compte la tonique qu'une fois quand la note reçue est déjà placée", () => {
    const play = (abs: number, freq: number) => {
      const p = new (reg["cs-modular"] as new () => Proc)();
      p.receive(toGraph(readRack({
        modules: [{ id: "1", type: "dc", p: { v: freq / 12 } }, { id: "2", type: "quant", p: { root: 5, scale: 1, abs } }, { id: "4", type: "out", p: { lvl: 1 } }],
        cables: [{ from: "1.oout", to: "2.in" }, { from: "2.ovoct", to: "4.l" }],
      } as never)));
      for (let b = 0; b < 40; b++) p.process([], [[new Float32Array(128), new Float32Array(128)]]);
      return Math.round(p.mods.find((m) => m.id === "2")!.o[0] * 12);
    };
    expect(play(0, 0)).toBe(5);
    expect(play(1, 5)).toBe(5);
    expect(play(1, 0)).toBe(0);
    expect(play(1, 10)).toBe(10);
    // si naturel n'est pas dans fa majeur
    expect([10, 12]).toContain(play(1, 11));
  });
});
