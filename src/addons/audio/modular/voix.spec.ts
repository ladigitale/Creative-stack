import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";
import { voiceKey, voicesOf } from "./voix";

const SR = 48000;
(globalThis as { currentTime?: number }).currentTime = 0;
type Mod = { id: string; at?: number[] };
type Proc = { mods: Mod[]; receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean };
function boot(): new () => Proc {
  let P: unknown;
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", src)(class { port = { onmessage: null, postMessage() {} }; }, (n: string, c: unknown) => n === "cs-modular" && (P = c), SR);
  return P as new () => Proc;
}
/** Vingt-cinq prises d'une impulsion adoucie par période. */
const bank = (n: number) => {
  const period = (SR * [61, 122][n]) / 32000;
  const len = Math.round(0.6 * SR);
  const data = new Float32Array(25 * (len + 800));
  const cuts = new Float32Array(75);
  for (let c = 0; c < 25; c++) {
    cuts.set([c * (len + 800), len, period], c * 3);
    for (let i = 0; i < len; i++) for (let h = 1; h < 6; h++) data[c * (len + 800) + i] += (0.3 / h) * Math.cos((2 * Math.PI * h * i) / period);
  }
  return { k: "bank", key: voiceKey(n), data, cuts };
};
function run(type: string, p: Record<string, number>, plugs: [string, number][], out = "oout", sec = 2): { x: Float32Array; proc: Proc } {
  const proc = new (boot())();
  proc.receive(toGraph(readRack({
    playing: true,
    modules: [{ id: "1", type, p }, { id: "4", type: "out", p: { lvl: 1 } }, ...plugs.flatMap(([, v], i) => [{ id: `d${i}`, type: "dc", p: { v: 1 } }, { id: `a${i}`, type: "att", p: { amt: v } }])],
    cables: [{ from: `1.${out}`, to: "4.l" }, ...plugs.flatMap(([to], i) => [{ from: `d${i}.oout`, to: `a${i}.in` }, { from: `a${i}.oout`, to: `1.${to}` }])],
  })));
  proc.receive(bank(0));
  proc.receive(bank(1));
  const x = new Float32Array(sec * SR);
  for (let b = 0; (b + 1) * 128 <= x.length; b++) {
    const o = [new Float32Array(128), new Float32Array(128)];
    proc.process([], [o]);
    x.set(o[0], b * 128);
  }
  return { x, proc };
}
const rms = (x: Float32Array, a: number, b: number) => Math.sqrt(x.subarray(a * SR, b * SR).reduce((s, v) => s + v * v, 0) / ((b - a) * SR));
/** Hauteur par autocorrélation, entre 90 et 900 Hz. */
const hertz = (x: Float32Array, at: number) => {
  const s = Math.round(at * SR);
  let best = 0;
  const r: number[] = [];
  for (let k = 53; k < 540; k++) {
    let c = 0;
    for (let i = 0; i < 4000; i++) c += x[s + i] * x[s + i + k];
    r[k] = c;
    best = Math.max(best, c);
  }
  for (let k = 54; k < 539; k++) if (r[k] > 0.9 * best && r[k] >= r[k - 1] && r[k] >= r[k + 1]) return SR / k;
  return 0;
};

describe("VOCALISE et CHŒUR : de vrais chanteurs", () => {
  it("la voix chante la note demandée, à l'octave où elle est chez elle", () => {
    for (const [voix, semis] of [[0, 9], [3, 4], [5, -3], [9, 2]]) {
      const { x } = run("vocal", { voix, mot: 0, vib: 0, glide: 0 }, [["trig", 1], ["voct", semis / 12], ["len", 1]]);
      const oct = Math.log2(hertz(x, 1) / (261.626 * 2 ** (semis / 12)));
      expect(Math.abs(oct - Math.round(oct)) * 1200, `voix ${voix}`).toBeLessThan(25);
      expect(rms(x, 0.6, 1.2)).toBeGreaterThan(0.01);
    }
  });

  it("elle se tait quand la syllabe est finie, et sans coup elle ne chante pas", () => {
    const { x } = run("vocal", { voix: 2, mot: 0, air: 0 }, [["trig", 1], ["len", 0.5]]);
    expect(rms(x, 1.5, 2)).toBeLessThan(0.02 * rms(x, 0.2, 0.4));
    expect(rms(run("vocal", { voix: 2 }, []).x, 0, 2)).toBe(0);
  });

  it("SING annonce une phrase : le refermer ne coupe pas la syllabe", () => {
    const { x } = run("vocal", { voix: 2, mot: 0 }, [["trig", 1], ["sing", 0], ["len", 1]]);
    expect(rms(x, 0.5, 0.9)).toBeGreaterThan(0.01);
  });

  it("le chœur se répartit l'accord sans croiser les voix ni oublier une note", () => {
    const { x, proc } = run("choeur", { mot: 0, n: 1, vib: 0 }, [["a", 0], ["b", 4 / 12], ["c", 7 / 12], ["low", 0]]);
    const at = proc.mods.find((m) => m.id === "1")!.at!;
    expect(at[0] % 12).toBe(0);
    for (let p = 1; p < 4; p++) expect(at[p]).toBeGreaterThanOrEqual(at[p - 1]);
    expect(new Set(at.map((n) => n % 12))).toEqual(new Set([0, 4, 7]));
    expect(rms(x, 1, 2)).toBeGreaterThan(0.02);
  });

  it("le chœur se tait quand sa section est fermée", () => {
    expect(rms(run("choeur", {}, [["a", 0], ["on", 0]]).x, 0, 2)).toBe(0);
  });

  it("ne charge que les voix utiles", () => {
    expect(voicesOf("choeur", 0)).toEqual([0, 1]);
    expect(voicesOf("vocal", 4)).toEqual([0]);
    expect(voicesOf("vocal", 5)).toEqual([1]);
  });
});
