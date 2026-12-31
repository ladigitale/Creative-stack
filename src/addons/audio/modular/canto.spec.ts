import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; mods: { id: string; o: Float64Array }[] };
const reg: Record<string, unknown> = {};
new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8"))(
  class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), 48000, 0);

/** Joue `bars` mesures à 120 et rend, par mesure, les départs de syllabes en doubles croches, et si une phrase y part. */
const sing = (style: number, bars: number) => {
  const p = new (reg["cs-modular"] as new () => Proc)();
  p.receive(toGraph(readRack({
    modules: [{ id: "0", type: "clock", p: { bpm: 120 } }, { id: "2", type: "canto", p: { style, wait: 4, turn: 4 } }, { id: "4", type: "out", p: { lvl: 1 } }],
    cables: [["0.o116", "2.clk"], ["0.obar", "2.bar"], ["2.olen", "4.l"]].map(([from, to]) => ({ from, to })),
  } as never)));
  const m = p.mods.find((x) => x.id === "2")!;
  const at: { t: number; len: number }[] = [], starts: number[] = [];
  let was = 0, on = 0;
  for (let b = 0; b < (bars * 2 * 48000) / 128; b++) {
    p.process([], [[new Float32Array(128), new Float32Array(128)]]);
    const t = (b * 128) / 48000 / 0.125;
    if (m.o[0] > 0.5 && was < 0.5) at.push({ t: Math.round(t), len: m.o[4] });
    if (m.o[1] > 0.5 && on < 0.5) starts.push(t / 16);
    was = m.o[0];
    on = m.o[1];
  }
  return { at, starts };
};

describe("phrasé d'une voix", () => {
  it("attend la cinquième mesure, puis part au premier temps d'un groupe de quatre", () => {
    const { at, starts } = sing(1, 20);
    expect(at[0].t).toBeGreaterThanOrEqual(63);
    expect(Math.round(starts[0])).toBe(4);
    for (const s of starts) expect(Math.abs(s - Math.round(s / 4) * 4)).toBeLessThan(0.1);
  });
  it("mêle longues et brèves, et chaque syllabe connaît sa durée", () => {
    for (const style of [0, 1, 2, 3]) {
      const { at } = sing(style, 12);
      const gaps = at.slice(1).map((x, i) => x.t - at[i].t);
      expect(new Set(gaps).size).toBeGreaterThan(2);
      const right = gaps.filter((g, i) => Math.abs(g * 0.125 - at[i].len) < 0.02).length;
      expect(right / gaps.length).toBeGreaterThan(0.6);
    }
  });
  it("le rap est plus serré que la ballade", () => {
    expect(sing(3, 12).at.length).toBeGreaterThan(1.7 * sing(0, 12).at.length);
  });
});
