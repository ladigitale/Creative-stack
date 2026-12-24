import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";
import { machine, MACHINES, paramOf } from "./elektron";
import { formatKnob, DEF } from "./defs";

const SR = 48000;
const time = globalThis as unknown as { currentTime: number };
type Ev = [kind: number, id: string, at: number, a: number, b: number, c: number, d: number];
type Proc = { receive(d: unknown): void; process(i: Float32Array[][], o: Float32Array[][]): boolean; byId: Map<string, { o: Float64Array }>; port: { postMessage(d: { ev?: Ev[] }): void } };

function make(): Proc {
  let cls: new () => Proc;
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", src)(
    class {
      port = { onmessage: null, postMessage() {} };
    },
    (name: string, c: new () => Proc) => name === "cs-modular" && (cls = c),
    SR,
  );
  return new cls!();
}

/** Synthé sans navigateur : fait passer le temps et range les messages sortis avec leur heure (s). */
function bench(modules: { id: string; type: string; p?: Record<string, number> }[], cables: string[] = []) {
  const proc = make();
  const sent: { kind: number; id: string; t: number; v: number[] }[] = [];
  proc.port.postMessage = (d) => {
    for (const [kind, id, at, a, b, c, e] of d.ev ?? []) sent.push({ kind, id, t: time.currentTime + (at + (kind >= 7 ? a : 0)) / SR, v: [a, b, c, e] });
  };
  proc.receive(toGraph(readRack({ modules, cables: cables.map((c) => ({ from: c.split(" ")[0], to: c.split(" ")[1] })) })));
  const run = (s: number, each?: (o: (id: string, k?: number) => number) => void, input?: Float32Array[]) => {
    for (let n = Math.round((s * SR) / 128); n > 0; n--) {
      proc.process(input ? [input] : [[]], [[new Float32Array(128), new Float32Array(128)]]);
      each?.((id, k = 0) => proc.byId.get(id)!.o[k]);
      time.currentTime += 128 / SR;
    }
  };
  return { proc, sent, run, midi: (...e: number[]) => proc.receive({ k: "midi", e }), link: (v: object) => proc.receive({ k: "link", v }) };
}
beforeEach(() => void (time.currentTime = 0));

describe("modular : MIDI vers les machines", () => {
  it("NOTE OUT : une note par porte, à la bonne hauteur, toujours relâchée", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "v", type: "dc", p: { v: 0.25 } }, { id: "n", type: "nout", p: { ch: 3, vel: 0.5 } }], ["c.o14 n.gate", "v.oout n.voct"]);
    b.run(2.1);
    const on = b.sent.filter((e) => e.kind === 1);
    expect(on.length).toBe(5);
    expect(on[0].v.slice(0, 3)).toEqual([3, 63, 0.5]);
    expect(b.sent.map((e) => e.kind).join("")).toBe("101010101");
    expect(on[2].t - on[1].t).toBeCloseTo(0.5, 2);
  });
  it("NOTE OUT : porte tenue, la note suit la hauteur sans trou ni rafale", () => {
    const b = bench([{ id: "l", type: "lfo", p: { rate: 1, pw: 0.5 } }, { id: "g", type: "dc", p: { v: 1 } }, { id: "n", type: "nout" }], ["l.osqr n.voct", "g.oout n.gate"]);
    b.run(2.2);
    expect(b.sent.map((e) => e.kind).join("")).toMatch(/^1(10)+$/);
    expect(b.sent.filter((e) => e.kind === 1).length).toBeLessThan(7);
  });
  it("CC OUT : bornes, ±1, débit limité, NRPN", () => {
    const b = bench(
      [{ id: "l", type: "lfo", p: { rate: 5 } }, { id: "a", type: "cout", p: { ch: 2, cc: 74, min: 20, max: 100, bi: 1 } }, { id: "n", type: "cout", p: { cc: 40, msb: 1, min: 0, max: 127 } }, { id: "d", type: "dc", p: { v: 0.5 } }, { id: "z", type: "cout" }],
      ["l.osin a.cv", "d.oout n.cv"],
    );
    b.run(1);
    const cc = b.sent.filter((e) => e.id === "a");
    expect(Math.min(...cc.map((e) => e.v[2]))).toBe(20);
    expect(Math.max(...cc.map((e) => e.v[2]))).toBe(100);
    expect(cc[0].v.slice(0, 2)).toEqual([2, 74]);
    expect(cc.length).toBeGreaterThan(80);
    expect(cc.length).toBeLessThan(126);
    expect(b.sent.filter((e) => e.id === "n")).toEqual([expect.objectContaining({ kind: 3, v: [1, 40, 8128, 1] })]);
    expect(b.sent.some((e) => e.id === "z")).toBe(false);
  });
  it("PATT OUT et BEND OUT", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 60 } }, { id: "p", type: "pout", p: { ch: 10, pgm: 17 } }, { id: "d", type: "dc", p: { v: -0.5 } }, { id: "b", type: "bout" }], ["c.o14 p.trig", "d.oout b.bend"]);
    b.run(1.5);
    expect(b.sent.filter((e) => e.kind === 6).map((e) => e.v.slice(0, 2))).toEqual([[10, 17], [10, 17]]);
    expect(b.sent.filter((e) => e.kind === 4).at(-1)!.v[1]).toBe(-0.5);
    expect(b.sent.some((e) => e.kind === 5)).toBe(false);
    expect(formatKnob(DEF.get("pout")!.knobs[1], 17)).toBe("B02");
  });
  it.each([["o116", 2, 0.125], ["o18", 1, 0.25], ["o14", 0, 0.5]])("CLOCK OUT (%s) : départ sur la mesure, 24 tops réguliers par noire, arrêt", (out, div, _step) => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "k", type: "kout", p: { div: div as number } }], [`c.${out} k.clk`]);
    b.run(6);
    const start = b.sent.find((e) => e.kind === 7)!;
    const ticks = b.sent.filter((e) => e.kind === 8);
    expect(start.t).toBeCloseTo(1.999, 2);
    expect(ticks[0].t).toBeCloseTo(2, 2);
    const gaps = ticks.slice(1).map((e, i) => e.t - ticks[i].t);
    for (const g of gaps) expect(Math.abs(g - 0.5 / 24)).toBeLessThan(0.0008);
    expect(b.sent.filter((e) => e.kind === 9).length).toBe(0);
    b.proc.receive(toGraph(readRack({ modules: [{ id: "k", type: "kout", p: { div } }], cables: [] })));
    b.run(3);
    expect(b.sent.filter((e) => e.kind === 9).length).toBe(1);
  });
  it("pause : plus rien ne part, puis tout repart", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 240 } }, { id: "n", type: "nout" }], ["c.o14 n.gate"]);
    b.run(1);
    b.proc.receive({ k: "play", v: false });
    const n = b.sent.length;
    b.run(1);
    expect(b.sent.length).toBe(n);
    b.proc.receive({ k: "play", v: true });
    b.run(1);
    expect(b.sent.length).toBeGreaterThan(n + 3);
    expect(b.sent[n].kind).toBe(1);
  });
});

describe("modular : MIDI reçu", () => {
  it("NOTE IN à une voix : la dernière note tenue gagne, la précédente revient", () => {
    const b = bench([{ id: "n", type: "nin", p: { ch: 1 } }]);
    const now = () => {
      b.run(0.01);
      const o = b.proc.byId.get("n")!.o;
      return [Math.round(o[0] * 12), o[1]];
    };
    b.midi(1, 1, 60, 0.9);
    expect(now()).toEqual([0, 1]);
    b.midi(1, 1, 67, 0.9);
    expect(now()).toEqual([7, 1]);
    b.midi(1, 2, 72, 0.9);
    expect(now()).toEqual([7, 1]);
    b.midi(0, 1, 67, 0);
    expect(now()).toEqual([0, 1]);
    b.midi(0, 1, 60, 0);
    expect(now()).toEqual([0, 0]);
  });
  it("NOTE IN à trois voix : un accord se répartit, la quatrième note prend la plus ancienne", () => {
    const b = bench([1, 2, 3].map((v) => ({ id: `n${v}`, type: "nin", p: { v, of: 3 } })));
    const now = () => {
      b.run(0.01);
      return [1, 2, 3].map((v) => (b.proc.byId.get(`n${v}`)!.o[1] ? Math.round(b.proc.byId.get(`n${v}`)!.o[0] * 12) + 60 : 0));
    };
    for (const n of [60, 64, 67]) b.midi(1, 1, n, 1);
    expect(now()).toEqual([60, 64, 67]);
    b.midi(1, 1, 71, 1);
    expect(now()).toEqual([71, 64, 67]);
    b.midi(0, 1, 64, 0);
    b.midi(1, 1, 50, 1);
    expect(now()).toEqual([71, 50, 67]);
    b.midi(5, 1, 123, 0);
    expect(now()).toEqual([0, 0, 0]);
  });
  it("CC IN et BEND IN suivent leur canal", () => {
    const b = bench([{ id: "c", type: "cin", p: { ch: 2, cc: 20 } }, { id: "b", type: "bin" }]);
    b.midi(2, 1, 20, 1);
    b.midi(2, 2, 20, 0.5);
    b.midi(3, 1, 0, -1);
    b.midi(2, 1, 1, 0.25);
    b.run(0.1);
    expect(b.proc.byId.get("c")!.o[0]).toBeCloseTo(0.5, 3);
    expect([...b.proc.byId.get("b")!.o].slice(0, 3).map((x) => Math.round(x * 100))).toEqual([-100, 0, 25]);
  });
});

describe("modular : horloge suivie", () => {
  /** Autre machine : départ à 0,5 s, tops à `bpm` avec une gigue de quelques ms. */
  function follow(bpm: number, on: boolean) {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 70 } }, { id: "k", type: "kin" }]);
    b.link({ on });
    const beats: number[] = [];
    let was = 0;
    let ticks = -1;
    b.run(6, (o) => {
      const t = time.currentTime;
      if (ticks < 0 && t >= 0.5) {
        b.link({ run: true, seen: true, starts: 1, fresh: true, beat: -1 / 24, at: t, bpm });
        ticks = 0;
      }
      while (ticks >= 0 && 0.5 + ((ticks + 1) * 60) / bpm / 24 <= t) {
        ticks++;
        const late = ((ticks * 7919) % 5) / 1000;
        b.link({ run: true, seen: true, beat: (ticks - 1) / 24, at: 0.5 + (ticks * 60) / bpm / 24 + late, bpm });
      }
      const g = o("c", 1);
      if (g && !was && ticks >= 0) beats.push(t);
      was = g;
    });
    return { b, beats, first: 0.5 + 60 / bpm / 24 };
  }
  it("CLOCK se cale sur les temps de l'autre machine", () => {
    const { b, beats, first } = follow(133, true);
    const got = beats.filter((t) => t > first - 0.02);
    expect(got.length).toBeGreaterThan(11);
    got.forEach((t, i) => expect(Math.abs(t - first - (i * 60) / 133)).toBeLessThan(0.008));
    b.link({ run: false });
    b.run(0.5);
    let moved = false;
    b.run(1, (o) => (moved ||= !!(o("c", 1) || o("c", 3) || o("k", 2))));
    expect(moved).toBe(false);
  });
  it("sans suivre, CLOCK garde son tempo et CLOCK IN reçoit quand même", () => {
    const { b, beats } = follow(133, false);
    expect(beats[2] - beats[1]).toBeCloseTo(60 / 70, 1);
    expect(b.proc.byId.get("k")!.o[2]).toBe(1);
  });
});

describe("modular : entrée audio", () => {
  it("AUDIO IN rend le signal, en stéréo, sur la paire choisie", () => {
    const ch = (v: number) => new Float32Array(128).fill(v);
    const b = bench([{ id: "a", type: "ain", p: { gain: 2 } }, { id: "b", type: "ain", p: { gain: 1, pair: 1 } }]);
    const read = (input?: Float32Array[]) => {
      b.run(0.05, undefined, input);
      return ["a", "b"].flatMap((id) => [...b.proc.byId.get(id)!.o].slice(0, 2)).map((x) => Math.round(x * 1000) / 1000);
    };
    expect(read([ch(0.1)])).toEqual([0.2, 0.2, 0, 0]);
    expect(read([ch(0.1), ch(-0.1), ch(0.3), ch(0.4)])).toEqual([0.2, -0.2, 0.3, 0.4]);
    expect(read()).toEqual([0, 0, 0, 0]);
  });
});

describe("machines Elektron", () => {
  it("toutes lisibles, numéros et bornes valides", () => {
    expect(MACHINES.length).toBe(16);
    expect(machine(0)).toBeNull();
    MACHINES.forEach((name, i) => {
      const m = machine(i + 1)!;
      expect(m.sections.length, name).toBeGreaterThan(0);
      expect(m.tracks).toBeGreaterThan(0);
      for (const s of m.sections)
        for (const p of s.params) {
          expect(p.name, `${name} ${s.name}`).toBeTruthy();
          expect(p.cc >= 0 && p.cc < 128 && p.msb >= -1 && p.msb < 128 && p.min < p.max && p.max < 128, `${name} ${s.name} ${p.name}`).toBe(true);
        }
    });
  });
  it("CC OUT retrouve le nom de son réglage", () => {
    const dev = MACHINES.indexOf("Digitakt") + 1;
    const sec = machine(dev)!.sections.findIndex((s) => s.name === "Filter parameters");
    const of = (p: Record<string, number>) => paramOf(readRack({ modules: [{ id: "1", type: "cout", p }] }).modules[0])?.name;
    expect(of({ dev, sec, cc: 74 })).toBe("Filter frequency");
    expect(of({ dev, sec, cc: 1 })).toBeUndefined();
    expect(of({ cc: 74 })).toBeUndefined();
  });
});
