import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; byId: Map<string, { y: Float64Array }> };
const reg: Record<string, unknown> = {};
new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8"))(
  class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), 48000, 0);
const boot = () => new (reg["cs-modular"] as new () => Proc)();
type Rack = { modules: { id: string; type: string; p?: Record<string, number> }[]; cables: { from: string; to: string }[] };
const send = (p: Proc, r: Rack) => p.receive(toGraph(readRack(r as never)));
const run = (p: Proc, blocks: number, each?: (b: number) => void) => {
  let e = 0, top = 0;
  for (let b = 0; b < blocks; b++) {
    const o = [[new Float32Array(128), new Float32Array(128)]];
    p.process([], o);
    for (const v of [...o[0][0], ...o[0][1]]) { e += v * v; top = Math.max(top, Math.abs(v)); expect(Number.isFinite(v)).toBe(true); }
    each?.(b);
  }
  return { rms: Math.sqrt(e / blocks / 256), top };
};
const cloud = (p: Record<string, number>, held: number, lvl: number): Rack => ({
  modules: [{ id: "1", type: "vco", p: { freq: 0 } }, { id: "2", type: "vca", p: { lvl } }, { id: "3", type: "grano", p }, { id: "4", type: "out", p: { lvl: 1 } }, { id: "5", type: "dc", p: { v: held } }],
  cables: [["1.otri", "2.in"], ["2.oout", "3.l"], ["5.oout", "3.gel"], ["3.ol", "4.l"], ["3.or", "4.r"]].map(([from, to]) => ({ from, to })),
});

describe("grains en direct", () => {
  it("relit le son qui entre, puis le garde quand GEL est haut", () => {
    const p = boot(), k = { mix: 1, dens: 30, size: 0.1, pos: 0.02 };
    send(p, cloud(k, 0, 1));
    expect(run(p, 500).rms).toBeGreaterThan(0.05);
    send(p, cloud(k, 1, 1));
    run(p, 40);
    send(p, cloud(k, 1, 0));
    run(p, 200);
    expect(run(p, 300).rms).toBeGreaterThan(0.05);
  });
  it("sans gel, le son passé s'éteint", () => {
    const p = boot(), k = { mix: 1, dens: 30, size: 0.05, pos: 0, spray: 0, fb: 0 };
    send(p, cloud(k, 0, 1));
    run(p, 300);
    send(p, cloud(k, 0, 0));
    run(p, 400);
    expect(run(p, 200).rms).toBeLessThan(0.002);
  });
  it("reste borné, retour à fond, grains rapides et à l'envers", () => {
    const p = boot();
    send(p, cloud({ mix: 1, dens: 100, size: 1.5, fb: 1, semi: 24, jump: 1, back: 0.5, spray: 1, pos: 1 }, 0, 1));
    const r = run(p, 3000);
    expect(r.top).toBeLessThan(4);
    expect(r.rms).toBeGreaterThan(0.02);
  });
});

describe("liaison", () => {
  const fronts = (prob: number) => {
    const p = boot();
    send(p, {
      modules: [{ id: "0", type: "clock", p: { bpm: 240 } }, { id: "1", type: "tie", p: { p: prob, n: 8, die: 3 } }, { id: "2", type: "out" }, { id: "3", type: "gate", p: { len: 0.05 } }],
      cables: [{ from: "0.o18", to: "3.trig" }, { from: "3.oout", to: "1.gate" }, { from: "1.ogate", to: "2.l" }],
    });
    const t: number[] = [];
    let on = 0;
    run(p, 1500, (b) => { const v = p.byId.get("1")!.y[0] > 0.5 ? 1 : 0; if (v && !on) t.push(b); on = v; });
    return t;
  };
  it("laisse toutes les notes à zéro, en lie une partie au milieu, toutes à un", () => {
    const all = fronts(0).length, some = fronts(0.5).length;
    expect(all).toBeGreaterThan(25);
    expect(some).toBeLessThan(all);
    expect(some).toBeGreaterThan(3);
    expect(fronts(1).length).toBe(1);
  }, 30000);
  it("lie les mêmes notes à chaque tour", () => expect(fronts(0.5)).toEqual(fronts(0.5)));
});

describe("glissé", () => {
  const path = (prob: number) => {
    const p = boot();
    send(p, {
      modules: [{ id: "0", type: "clock", p: { bpm: 120 } }, { id: "1", type: "seq", p: { s1: 0, s2: 12, n: 2 } }, { id: "2", type: "glide", p: { p: prob, n: 4, die: 1, t: 0.1 } }, { id: "3", type: "out" }],
      cables: [["0.o18", "1.clk"], ["1.ovoct", "2.voct"], ["1.ogate", "2.gate"], ["2.ovoct", "3.l"]].map(([from, to]) => ({ from, to })),
    });
    const v: number[] = [];
    run(p, 900, () => v.push(p.byId.get("2")!.y[0]));
    return v.slice(200);
  };
  it("passe par les hauteurs intermédiaires, puis arrive juste", () => {
    const inside = (v: number[]) => v.filter((x) => x > 0.1 && x < 0.9).length;
    expect(inside(path(0))).toBe(0);
    const v = path(1);
    expect(inside(v)).toBeGreaterThan(20);
    expect(Math.max(...v)).toBeGreaterThan(0.99);
    expect(Math.min(...v)).toBeLessThan(0.01);
  });
});

describe("platine", () => {
  const rack = (held: number): Rack => ({
    modules: [{ id: "1", type: "vco" }, { id: "2", type: "lfo", p: { rate: 4 } }, { id: "3", type: "platin", p: { wide: 0.5 } }, { id: "4", type: "out", p: { lvl: 1 } }, { id: "5", type: "dc", p: { v: held } }],
    cables: [["1.otri", "3.in"], ["2.osin", "3.move"], ["5.oout", "3.main"], ["3.oout", "4.l"]].map(([from, to]) => ({ from, to })),
  });
  it("se tait sans la main, joue sous la main, garde le son gravé", () => {
    const p = boot();
    send(p, rack(0));
    run(p, 200);
    expect(run(p, 200).rms).toBeLessThan(1e-3);
    send(p, rack(1));
    run(p, 60);
    expect(run(p, 800).rms).toBeGreaterThan(0.05);
  });
});

describe("scratch : la main libre", () => {
  const SR = 48000;
  it("enchaîne des gestes variés, lents et vifs, avec des silences", () => {
    const proc = boot();
    const data = Float32Array.from({ length: SR * 4 }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 400 * i) / SR));
    proc.receive({ k: "bank", key: 0, data, cuts: new Float32Array([0]) });
    proc.receive(toGraph(readRack({ modules: [{ id: "c", type: "clock", p: { bpm: 100 } }, { id: "s", type: "scrat", p: { kind: 0, n: 0, pos: 0.3, wide: 0.4, hand: 1 } }, { id: "o", type: "out" }], cables: [{ from: "c.o116", to: "s.tick" }, { from: "s.oout", to: "o.l" }] })));
    const speed: number[] = [];
    let was = 0;
    for (let n = 0; n < (SR * 40) / 128; n++) {
      proc.process([[]], [[new Float32Array(128), new Float32Array(128)]]);
      const d = (proc.byId.get("s") as unknown as { d: number }).d;
      speed.push(Math.abs(d - was) / 128);
      was = d;
    }
    const share = (f: (v: number) => boolean) => speed.filter(f).length / speed.length;
    expect(share((v) => v < 0.05)).toBeGreaterThan(0.03);
    expect(share((v) => v >= 0.05 && v < 0.6)).toBeGreaterThan(0.06);
    expect(share((v) => v > 1.2)).toBeGreaterThan(0.05);
  });
  it("le fader joue autant que le disque : il coupe pendant que le disque avance", () => {
    const proc = boot();
    const data = new Float32Array(SR * 4).fill(0).map((_, i) => 0.5 * Math.sin((2 * Math.PI * 400 * i) / SR));
    proc.receive({ k: "bank", key: 0, data, cuts: new Float32Array([0, SR, SR * 2]) });
    proc.receive(toGraph(readRack({ modules: [{ id: "c", type: "clock", p: { bpm: 92 } }, { id: "s", type: "scrat", p: { kind: 0, n: 0, pos: 0.3, wide: 0.4, heft: 0.005, hand: 1 } }, { id: "o", type: "out" }], cables: [{ from: "c.o116", to: "s.tick" }, { from: "s.oout", to: "o.l" }] })));
    let was = 0;
    let moving = 0;
    let cut = 0;
    const m = () => proc.byId.get("s") as unknown as { d: number; e: number };
    for (let n = 0; n < (SR * 40) / 128; n++) {
      proc.process([[]], [[new Float32Array(128), new Float32Array(128)]]);
      if (Math.abs(m().d - was) / 128 > 0.5) {
        moving++;
        if (m().e < 0.08) cut++;
      }
      was = m().d;
    }
    expect(moving).toBeGreaterThan(3000);
    expect(cut / moving).toBeGreaterThan(0.1);
    expect(cut / moving).toBeLessThan(0.6);
  });
  it("après les gestes, le disque est lâché : une phrase entière, partie sur un premier temps", () => {
    const proc = boot();
    // trois phrases de 1,6 s, chacune de quatre mots, séparées par une demi-seconde
    const data = new Float32Array(SR * 7);
    for (const from of [0.3, 2.5, 4.7]) for (let w = 0; w < 4; w++) for (let k = 0; k < SR * 0.3; k++) data[Math.round((from + w * 0.43) * SR) + k] = 0.5 * Math.sin((2 * Math.PI * 300 * k) / SR);
    proc.receive({ k: "bank", key: 0, data, cuts: new Float32Array([0]) });
    proc.receive(toGraph(readRack({ modules: [{ id: "c", type: "clock", p: { bpm: 96 } }, { id: "s", type: "scrat", p: { kind: 0, n: 0, pos: 0.4, wide: 0.4, heft: 0.005, hand: 1 } }, { id: "o", type: "out" }], cables: [{ from: "c.o116", to: "s.tick" }, { from: "c.obar", to: "s.bar" }, { from: "s.oout", to: "o.l" }] })));
    const m = () => proc.byId.get("s") as unknown as { free: number; line: number[] | null };
    const starts: number[] = [];
    let was = 0;
    let most = 0;
    let free = 0;
    const blocks = (SR * 60) / 128;
    for (let n = 0; n < blocks; n++) {
      proc.process([[]], [[new Float32Array(128), new Float32Array(128)]]);
      const f = m().free || 0;
      if (f > 0 && !was) starts.push((n * 128) / SR);
      if (f > 0) free++;
      const line = m().line;
      if (line) most = Math.max(most, (line[1] - line[0]) / SR);
      was = f;
    }
    expect(starts.length).toBeGreaterThan(5);
    for (const t of starts) expect(Math.abs(t / 2.5 - Math.round(t / 2.5)) * 2.5).toBeLessThan(0.01);
    expect(most).toBeGreaterThan(1.5);
    // gestes et phrase se partagent le temps
    expect(free / blocks).toBeGreaterThan(0.25);
    expect(free / blocks).toBeLessThan(0.8);
  });
});
