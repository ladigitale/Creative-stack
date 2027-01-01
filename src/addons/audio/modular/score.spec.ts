import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { readRack, toGraph } from "./core";
import { SAID } from "./paroles";
import { Lyrics } from "./speech";

type Mod = { id: string; o: Float64Array; out: Float64Array };
type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; mods: Mod[] };
const reg: Record<string, unknown> = {};
new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8"))(
  class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), 48000, 0);

type Note = { at: number; p: number; len: number; chord: number[] };
/** Seize mesures à 120, la mineur naturel, quatre accords. */
const play = (style: number, tune: number, bars = 16) => {
  const p = new (reg["cs-modular"] as new () => Proc)();
  p.receive(toGraph(readRack({
    modules: [
      { id: "0", type: "clock", p: { bpm: 120 } },
      { id: "1", type: "seq", p: { s1: 0, s2: 8, s3: 5, s4: 7, n: 4 } },
      { id: "2", type: "chord", p: { root: 9, scale: 2, type: 1 } },
      { id: "3", type: "score", p: { style, root: 9, scale: 2, tune } },
      { id: "4", type: "out", p: { lvl: 1 } },
    ],
    cables: ["0.obar>1.clk", "1.ovoct>2.in", "0.o116>3.clk", "0.obar>3.bar", "2.oa>3.a", "2.ob>3.b", "2.oc>3.c", "2.obass>3.low", "3.olead>4.l"].map((c) => ({ from: c.split(">")[0], to: c.split(">")[1] })),
  } as never)));
  const m = p.mods.find((x) => x.id === "3")!;
  const chord = p.mods.find((x) => x.id === "2")!;
  const voices: Note[][] = [[], [], [], []];
  const was = [0, 0, 0, 0];
  const gates = [[0, 1], [2, 3], [4, -1], [5, 6]];
  for (let b = 0; b < (bars * 2 * 48000) / 128; b++) {
    p.process([], [[new Float32Array(128), new Float32Array(128)]]);
    const t = (b * 128) / 48000 / 0.125;
    gates.forEach(([g, v], k) => {
      const on = m.out[g];
      if (on > 0.5 && was[k] < 0.5) voices[k].push({ at: t, p: v < 0 ? 0 : Math.round(m.out[v] * 12), len: 0, chord: [...chord.o].slice(0, 4).map((x) => Math.round(x * 12)) });
      if (on > 0.5 && voices[k].length) voices[k][voices[k].length - 1].len += 128 / 6000;
      was[k] = on;
    });
  }
  return voices;
};
const mod = (x: number) => ((x % 12) + 12) % 12;

vi.setConfig({ testTimeout: 30000 });

describe("chef d'orchestre", () => {
  it("écrit un air chantant : pas conjoints, dans la gamme, appuis sur l'accord", () => {
    const scale = [0, 2, 3, 5, 7, 8, 10].map((x) => mod(x + 9));
    let small = 0, all = 0, leaps = 0, on = 0, strong = 0;
    for (let tune = 1; tune < 9; tune++) {
      const [lead] = play(tune % 4, tune);
      expect(lead.length).toBeGreaterThan(20);
      for (let k = 0; k < lead.length; k++) {
        expect(scale).toContain(mod(lead[k].p));
        if (k) {
          const d = Math.abs(lead[k].p - lead[k - 1].p);
          all++;
          if (d <= 4) small++;
          if (d > 9) leaps++;
        }
        if (Math.round(lead[k].at) % 16 === 0) {
          strong++;
          if (lead[k].chord.slice(1).some((c) => mod(c) === mod(lead[k].p))) on++;
        }
      }
    }
    expect(small / all).toBeGreaterThan(0.7);
    expect(leaps / all).toBeLessThan(0.05);
    expect(on / strong).toBeGreaterThan(0.9);
  });
  it("fait revenir l'air en le brodant, et en écrit un autre avec un autre tirage", () => {
    const notes = (t: number) => play(1, t)[0].map((n) => `${Math.round(n.at) % 128}:${n.p}`);
    const x = notes(7);
    const half = x.slice(0, x.length / 2);
    expect(x.slice(x.length / 2).filter((v) => half.includes(v)).length / half.length).toBeGreaterThan(0.45);
    expect(notes(8)).not.toEqual(x);
  });
  it("répond quand le chant se tait ou tient, et la basse pose l'accord", () => {
    for (const tune of [3, 4, 5]) {
      const [lead, reply, comp, bass] = play(1, tune);
      expect(reply.length).toBeGreaterThan(4);
      expect(comp.length).toBeGreaterThan(8);
      const first = bass.filter((n) => Math.round(n.at) % 16 === 0);
      expect(first.length).toBeGreaterThan(13);
      for (const n of first) expect(mod(n.p)).toBe(mod(n.chord[0]));
      const clash = reply.filter((r) => Math.round(r.at / 16) % 2 && lead.some((l) => Math.abs(l.at - r.at) < 0.4 && l.len < 3));
      expect(clash.length / reply.length).toBeLessThan(0.35);
    }
  });
});

describe("adsr humaine", () => {
  it("ne coupe pas une note longue après deux notes brèves", () => {
    const p = new (reg["cs-modular"] as new () => Proc)();
    // deux brèves, puis une tenue : 1 0 1 0 1 1 1 1 1 1 1 1 …
    const steps = [1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0];
    const rack = readRack({
      modules: [
        { id: "0", type: "clock", p: { bpm: 120 } },
        { id: "1", type: "seq", p: { n: 16, ...Object.fromEntries(steps.map((v, k) => [`s${k + 1}`, v * 12])) } },
        { id: "2", type: "adsr", p: { a: 0.01, d: 0.1, s: 0.6, r: 0.02 } },
        { id: "4", type: "out", p: { lvl: 1 } },
      ],
      cables: [{ from: "0.o116", to: "1.clk" }, { from: "1.ovoct", to: "2.gate" }, { from: "2.oenv", to: "4.l" }],
    } as never);
    p.receive(toGraph(rack));
    const env = p.mods.find((x) => x.id === "2")! as Mod & { hand: number[] | null };
    const seq = p.mods.find((x) => x.id === "1")!;
    env.hand = [1, 0, 0, 1, 1, 0.5];
    let held = 0;
    let low = 1;
    for (let b = 0; b < (12 * 48000) / 128; b++) {
      p.process([], [[new Float32Array(128), new Float32Array(128)]]);
      held = seq.o[0] > 0.5 ? held + 1 : 0;
      if (held > 40) low = Math.min(low, env.o[0]);
    }
    expect(low).toBeGreaterThan(0.3);
  });
});

describe("intro, échos et voix", () => {
  const run = (modules: unknown[], cables: string[], sec: number, see: (p: Proc, t: number) => void) => {
    const p = new (reg["cs-modular"] as new () => Proc)();
    p.receive(toGraph(readRack({ modules, cables: cables.map((c) => ({ from: c.split(">")[0], to: c.split(">")[1] })) } as never)));
    for (let b = 0; b < (sec * 48000) / 128; b++) {
      p.process([], [[new Float32Array(128), new Float32Array(128)]]);
      see(p, (b * 128) / 48000);
    }
  };
  const band = [{ id: "0", type: "clock", p: { bpm: 120 } }, { id: "2", type: "chord", p: { root: 0, scale: 2, type: 1 } }];
  const wires = ["0.o116>3.clk", "0.obar>3.bar", "2.oa>3.a", "2.ob>3.b", "2.oc>3.c", "2.obass>3.low", "3.olead>4.l"];
  it("le thème attend la fin de l'intro, la basse et les accords non", () => {
    let lead = 99;
    let chords = 99;
    run([...band, { id: "3", type: "score", p: { intro: 4 } }, { id: "4", type: "out", p: {} }], wires, 12, (p, t) => {
      const o = p.mods.find((x) => x.id === "3")!.out;
      if (o[0] > 0.5) lead = Math.min(lead, t);
      if (o[4] > 0.5) chords = Math.min(chords, t);
    });
    expect(chords).toBeLessThan(0.2);
    expect(lead).toBeGreaterThan(7.9);
    expect(lead).toBeLessThan(9);
  });
  it("une voix lente chante l'air sans se presser", () => {
    const at: number[] = [];
    let was = 0;
    run([...band, { id: "3", type: "score", p: { style: 1 } }, { id: "5", type: "canto", p: { wait: 0, turn: 4, slow: 0.3 } }, { id: "4", type: "out", p: {} }],
      [...wires, "0.o116>5.clk", "0.obar>5.bar", "2.oa>5.a", "2.ob>5.b", "2.oc>5.c", "3.olead>5.line", "3.ovoct>5.voct", "5.otrig>4.r"], 30, (p, t) => {
        const g = p.mods.find((x) => x.id === "5")!.o[0];
        if (g > 0.5 && was < 0.5) at.push(t);
        was = g;
      });
    expect(at.length).toBeGreaterThan(10);
    at.slice(1).forEach((t, k) => expect(t - at[k]).toBeGreaterThan(0.27));
  });
  it("les paroles avancent avec la voix et se taisent avant elle", () => {
    const l = new Lyrics("la nuit tourne, et la ville écoute", 0);
    expect(l.show(l.at(-0.1))).toBe("");
    expect(l.show(l.at(0))).toBe("la");
    expect(l.show(l.at(1))).toBe("et la ville écoute");
  });
  it("chaque phrase enregistrée a ses syllabes, et ses paroles vont jusqu'au dernier mot", async () => {
    const files = await Promise.all(Array.from({ length: Math.ceil(SAID.length / 8) }, (_, k) => import(`./paroles/p${k}.ts`) as Promise<{ default: string[][] }>));
    const all = files.flatMap((f) => f.default);
    expect(all).toHaveLength(SAID.length);
    SAID.forEach(([lang, text, per], k) => {
      const notes = all[k][0].split(" ").map((n) => n.split(",").map(Number));
      expect(per.split(",").reduce((a, b) => a + Number(b), 0), text).toBe(notes.length);
      notes.forEach(([a, b, c]) => expect(a <= b && b < c, text).toBe(true));
      const l = new Lyrics(text, lang);
      expect(text.includes(l.show(l.at(1)).split(" ").pop()!), text).toBe(true);
    });
  });
  it("un discours calé repart sur la croche après chaque silence", () => {
    // des « mots » de 0,3 s séparés de silences quelconques
    const at = [0, 0.71, 1.37, 2.2, 2.93, 3.81];
    const data = new Float32Array(48000 * 5);
    for (const t of at) for (let k = 0; k < 14400; k++) data[Math.round(t * 48000) + k] = 0.5 * Math.sin(k * 0.05);
    const said = (sync: number) => {
      const p = new (reg["cs-modular"] as new () => Proc)();
      p.receive({ k: "bank", key: 12001, data, cuts: Float32Array.from([0]) });
      p.receive(toGraph(readRack({ modules: [{ id: "0", type: "clock", p: { bpm: 100 } }, { id: "1", type: "smp", p: { kind: 12, n: 1, len: 5, sync } }, { id: "9", type: "count", p: { n: 32 } }, { id: "4", type: "out", p: {} }], cables: [{ from: "0.obar", to: "9.clk" }, { from: "9.ocar", to: "1.trig" }, { from: "1.oout", to: "4.l" }] } as never)));
      const starts: number[] = [];
      let quiet = 1;
      for (let b = 0; b < (7 * 48000) / 128; b++) {
        const out = [new Float32Array(128), new Float32Array(128)];
        p.process([], [out]);
        const loud = out[0].some((v) => Math.abs(v) > 0.02);
        if (loud && quiet > 0.1) starts.push((b * 128) / 48000);
        quiet = loud ? 0 : quiet + 128 / 48000;
      }
      return starts;
    };
    const off = (t: number[]) => t.slice(1).map((x) => Math.abs(x / 0.3 - Math.round(x / 0.3)) * 0.3);
    const free = said(0);
    const tied = said(1);
    expect(tied).toHaveLength(free.length);
    expect(Math.max(...off(tied))).toBeLessThan(0.035);
    expect(Math.max(...off(free))).toBeGreaterThan(0.06);
  });
});

describe("sources", () => {
  it.each([["reed", { kind: 0 }], ["reed", { kind: 1 }], ["pulsar", {}], ["phased", { kind: 0, depth: 0.8 }], ["phased", { kind: 2, depth: 0.7 }], ["table", { pos: 0.6 }], ["modal", { mat: 0, dec: 2 }], ["modal", { mat: 3, dec: 2 }]] as [string, Record<string, number>][])("%s %j joue juste", (type, p) => {
    const proc = new (reg["cs-modular"] as new () => Proc)();
    proc.receive(toGraph(readRack({ modules: [{ id: "0", type: "clock", p: { bpm: 30 } }, { id: "d", type: "dc", p: { v: 0.8 } }, { id: "1", type, p }, { id: "4", type: "out", p: {} }], cables: type === "reed" ? [{ from: "d.oout", to: "1.press" }, { from: "1.oout", to: "4.l" }] : type === "modal" ? [{ from: "0.o14", to: "1.trig" }, { from: "1.oout", to: "4.l" }] : [{ from: "1.oout", to: "4.l" }] } as never)));
    const x: number[] = [];
    for (let b = 0; b < 375; b++) {
      const out = [new Float32Array(128), new Float32Array(128)];
      proc.process([], [out]);
      if (b > 200) x.push(...out[0]);
    }
    const like = (lag: number) => x.slice(0, 8000).reduce((a, v, k) => a + v * x[k + lag], 0);
    let best = 0;
    for (let lag = 140; lag < 240; lag++) if (!best || like(lag) > like(best)) best = lag;
    expect(Math.abs(1200 * Math.log2(48000 / best / 261.626))).toBeLessThan(25);
    expect(Math.max(...x.map(Math.abs))).toBeGreaterThan(0.02);
  });
});

describe("récit", () => {
  const live = (kind: number, sec: number, see: (t: number, loud: number, p: Proc) => void) => {
    const p = new (reg["cs-modular"] as new () => Proc & { port: { postMessage(d: unknown): void } })();
    const said: number[] = [];
    p.port.postMessage = (d: unknown) => {
      const end = (d as { end?: number }).end;
      if (end !== undefined) said.push(end);
    };
    p.receive(toGraph(readRack({
      modules: [
        { id: "0", type: "clock", p: { bpm: 240 } }, { id: "2", type: "chord", p: { root: 0, scale: 2, type: 1 } }, { id: "7", type: "seq", p: { s1: 7, s2: 5, n: 2 } },
        { id: "3", type: "score", p: {} }, { id: "8", type: "story", p: { kind, n: 4, bars: 4, peak: 2 } }, { id: "5", type: "vco", p: {} }, { id: "4", type: "out", p: { lvl: 0.5 } }, { id: "6", type: "out", p: {} },
      ],
      cables: ["0.obar>7.clk", "7.ovoct>2.in", "0.o116>8.clk", "0.obar>8.bar", "0.o116>3.clk", "0.obar>3.bar", "2.oa>3.a", "2.ob>3.b", "2.oc>3.c", "2.obass>3.low", "5.osin>4.l", "3.olead>6.r", "8.oout>6.l"].map((c) => ({ from: c.split(">")[0], to: c.split(">")[1] })),
    } as never)));
    for (let b = 0; b < (sec * 48000) / 128; b++) {
      const out = [new Float32Array(128), new Float32Array(128)];
      p.process([], [out]);
      see((b * 128) / 48000, Math.max(...out[0].map(Math.abs)), p);
    }
    return said;
  };
  // à 240 : une mesure = 1 s ; quatre sections de quatre mesures, sommet à la troisième
  it("monte, se tait, arrive, finit, puis recommence", () => {
    const at: Record<string, number> = {};
    let rest = 0;
    const said = live(0, 24, (t, loud, p) => {
      const o = p.mods.find((x) => x.id === "8")!.o;
      if (o[1] > 0 && at.rise === undefined) at.rise = t;
      if (t > 7.8 && t < 7.98) rest = Math.max(rest, loud);
      if (o[2] && at.peak === undefined) at.peak = t;
      if (o[3] && at.last === undefined) at.last = t;
      if (t > 18.3 && t < 19.9) at.silence = Math.max(at.silence ?? 0, loud);
      if (t > 21 && t < 22) at.again = Math.max(at.again ?? 0, loud);
    });
    expect(at.rise).toBeCloseTo(4, 1);
    expect(rest).toBeLessThan(0.05);
    expect(at.peak).toBeCloseTo(8, 1);
    expect(at.last).toBeCloseTo(16, 1);
    expect(at.silence).toBeLessThan(0.01);
    expect(at.again).toBeGreaterThan(0.1);
    expect(said).toEqual([1]);
  });
  it("tient la tonique à la fin", () => {
    let held = NaN;
    live(3, 18.5, (t, _l, p) => {
      if (t > 17.5) held = Math.round(p.mods.find((x) => x.id === "3")!.out[1] * 12);
    });
    expect(mod(held)).toBe(0);
  });
});
