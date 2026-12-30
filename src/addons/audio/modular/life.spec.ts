import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

(globalThis as { currentTime?: number }).currentTime = 0;
type Mod = { id: string; q: Float64Array; p: Float64Array };
type Proc = { mods: Mod[]; arc: number; receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean };
const boot = (): Proc => {
  let P: unknown;
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8"))(class { port = { onmessage: null, postMessage() {} }; }, (n: string, c: unknown) => n === "cs-modular" && (P = c), 48000);
  return new (P as new () => Proc)();
};
const patch = (life?: unknown) => readRack({
  playing: true, life,
  modules: [{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "s", type: "seq", p: {} }, { id: "o", type: "ofs", p: { v: 0.5 } }, { id: "l", type: "slew", p: {} }, { id: "v", type: "vco", p: { freq: -12, pw: 0.3 } }, { id: "f", type: "ladder", p: { freq: 800, res: 0 } }, { id: "x", type: "out", p: {} }],
  cables: [{ from: "c.o14", to: "s.clk" }, { from: "s.ovoct", to: "l.in" }, { from: "l.oout", to: "v.voct" }, { from: "v.osqr", to: "f.in" }, { from: "f.o24", to: "x.l" }],
});
/** Écart de chaque réglage à sa valeur, relevé pendant `s` secondes. */
function watch(life: unknown, s: number) {
  const p = boot();
  p.receive(toGraph(patch(life)));
  const seen: Record<string, number[]> = {};
  for (let b = 0; b < (s * 48000) / 128; b++) {
    p.process([], [[new Float32Array(128), new Float32Array(128)]]);
    if (b % 40 === 0) for (const m of p.mods) m.p.forEach((v, k) => v && (seen[m.id + k] ??= []).push(m.q[k] / v - 1));
  }
  return seen;
}

describe("jeu : petites variations", () => {
  it("rien ne bouge sans `life`", () => {
    for (const v of Object.values(watch(undefined, 2))) expect(Math.max(...v.map(Math.abs))).toBe(0);
  });

  it("le timbre bouge sans arrêt, mais finement ; hauteur, tempo et zéros restent exacts", () => {
    const seen = watch(true, 20);
    const span = (k: string) => Math.max(...seen[k]) - Math.min(...seen[k]);
    expect(span("f0")).toBeGreaterThan(0.03);
    for (const v of Object.values(seen)) expect(Math.max(...v.map(Math.abs))).toBeLessThan(0.12);
    // tempo, note de l'oscillateur, glissé qui porte la hauteur
    for (const k of ["c0", "v0", "l0", "l1"]) expect(span(k), k).toBe(0);
    expect(seen.f1).toBeUndefined();
  });

  it("l'arc suit la phrase : le filtre est plus ouvert vers les deux tiers qu'au début", () => {
    const f = watch(true, 16).f0;
    const mean = (a: number, b: number) => f.slice(Math.floor(f.length * a), Math.floor(f.length * b)).reduce((x, y) => x + y, 0) / (f.length * (b - a));
    expect(mean(0.55, 0.75)).toBeGreaterThan(mean(0, 0.15) + 0.04);
  });
});

describe("main : force et durée de chaque note", () => {
  /** Une basse tenue par NOTE, sous une horloge régulière : longueur et sommet de chaque note. */
  const notes = (life: unknown) => {
    const p = boot();
    p.receive(toGraph(readRack({
      playing: true, life,
      modules: [{ id: "c", type: "clock", p: { bpm: 120, swing: 0 } }, { id: "n", type: "note" }, { id: "d", type: "dc", p: { v: 1 } }, { id: "e", type: "adsr", p: { a: 0.001, d: 0.05, s: 0.8, r: 0.01 } }, { id: "a", type: "vca", p: {} }, { id: "x", type: "out", p: { lvl: 0.7 } }],
      cables: [{ from: "c.o18", to: "n.gate" }, { from: "n.ogate", to: "e.gate" }, { from: "d.oout", to: "a.in" }, { from: "e.oenv", to: "a.cv" }, { from: "a.oout", to: "x.l" }],
    })));
    const env: number[] = [];
    const e = (p as unknown as { byId: Map<string, { y: Float32Array }> }).byId.get("e")!;
    for (let b = 0; b < 48000 * 16 / 128; b++) {
      p.process([], [[new Float32Array(128), new Float32Array(128)]]);
      env.push(e.y[0]);
    }
    const out: { len: number; top: number }[] = [];
    let len = 0, top = 0;
    for (const v of env) {
      if (v > 0.2) { len++; top = Math.max(top, v); }
      else if (len) { out.push({ len, top }); len = top = 0; }
    }
    // par croche (250 ms) : la part du temps où ça sonne
    const step = 48000 / 4 / 128;
    const share = Array.from({ length: Math.floor(env.length / step) }, (_, i) => env.slice(Math.round(i * step), Math.round((i + 1) * step)).filter((v) => v > 0.2).length / step);
    return { notes: out.slice(1), share: share.slice(1) };
  };

  it("les durées varient franchement, les forces plus finement, et un motif revient", () => {
    const { notes: n, share } = notes(true);
    const L = n.map((x) => x.len);
    expect(n.length).toBeGreaterThan(20);
    expect(Math.max(...L) / Math.min(...L)).toBeGreaterThan(2);
    expect(new Set(n.map((x) => x.top.toFixed(2))).size).toBeGreaterThan(5);
    let same = 0;
    for (let i = 8; i < share.length; i++) if (Math.abs(share[i] - share[i - 8]) <= 0.2) same++;
    expect(same / (share.length - 8)).toBeGreaterThan(0.5);
  });

  it("sans `life`, toutes les notes sont pareilles", () => {
    const L = notes(undefined).notes.map((x) => x.len);
    expect(Math.max(...L) - Math.min(...L)).toBeLessThanOrEqual(1);
  });
});
