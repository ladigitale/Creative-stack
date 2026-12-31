import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";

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

const semis = (v: number) => Math.round(v * 12);

describe("modular : harmonie et forme", () => {
  const chord = (step: number, p: Record<string, number>) => {
    const b = bench([{ id: "d", type: "dc", p: { v: step / 12 } }, { id: "h", type: "chord", p }], ["d.oout h.in"]);
    b.run(0.2);
    const out: number[] = [];
    b.run(0.003, (o) => void (out[0] ??= 0, [0, 1, 2, 3].forEach((k) => (out[k] = semis(o("h", k))))));
    return out;
  };
  it("CHORD : triades de la gamme, voix serrées dans la même octave", () => {
    const maj = { root: 0, scale: 1, type: 1, low: 0 };
    expect(chord(0, maj)).toEqual([0, 0, 4, 7]);
    expect(chord(5, maj)).toEqual([5, 0, 5, 9]);
    expect(chord(7, maj)).toEqual([-5, 2, 7, 11]);
    expect(chord(9, maj)).toEqual([-3, 0, 4, 9]);
  });
  it("CHORD : septième sans fondamentale, tonalité et registre", () => {
    expect(chord(0, { root: 2, scale: 3, type: 4, low: -5 })).toEqual([2, -3, 0, 5]);
    for (let sc = 0; sc < 14; sc++) for (let t = 0; t < 6; t++) for (const v of chord(7, { root: 11, scale: sc, type: t, low: 12 }).slice(1)) expect(v >= 12 && v < 24).toBe(true);
  });
  const near = (cables: string[], p = {}) => [
    [{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "l", type: "lfo", p: { rate: 1.37 } }, { id: "h", type: "chord", p: { root: 0, scale: 1, type: 1, low: 0 } }, { id: "n", type: "near", p }],
    ["l.osin n.in", "h.oa n.1", "h.ob n.2", "h.oc n.3", ...cables],
  ] as Parameters<typeof bench>;
  it("NEAR : pose la mélodie sur l’accord, et tient la note jusqu’à la suivante", () => {
    const b = bench(...near(["c.o116 n.trig"]));
    const seen: number[] = [];
    b.run(4, (o) => { const v = o("n") * 12; if (seen.at(-1) !== v) seen.push(v); });
    expect(seen.length).toBeGreaterThan(8);
    expect(seen.slice(1).every((v) => [0, 4, 7].includes((((Math.round(v) % 12) + 12) % 12)) && Math.abs(v - Math.round(v)) < 1e-6)).toBe(true);
    expect(seen.length).toBeLessThan(34);
  });
  it("NEAR : FREE à fond laisse passer, ON choisit les temps forts", () => {
    const free = bench(...near(["c.o116 n.trig"], { free: 1 }));
    let off = 0;
    free.run(2, (o) => void (Math.abs(o("n") * 12 - Math.round(o("n") * 12)) > 0.02 && off++));
    expect(off).toBeGreaterThan(300);
    const on = bench(...near(["c.o14 n.on"]));
    let bad = 0;
    on.run(2, (o) => void (o("c", 1) > 0.5 && ![0, 4, 7].includes(((semis(o("n")) % 12) + 12) % 12) && bad++));
    expect(bad).toBeLessThan(4);
  });
  it("NEAR : SOFT descend sur l’accord une note tenue un demi-ton au-dessus, et elle seule", () => {
    const at = (v: number, soft: number) => {
      const b = bench(
        [{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "h", type: "chord", p: { root: 0, scale: 1, type: 1, low: 0 } }, { id: "v", type: "dc", p: { v: v / 12 } }, { id: "n", type: "near", p: { free: 1, soft } }],
        ["v.oout n.in", "h.oa n.1", "h.ob n.2", "h.oc n.3", "c.o116 n.trig"],
      );
      let last = 0;
      b.run(1, (o) => void (last = Math.round(o("n") * 12)));
      return last;
    };
    expect([5, 8, 2, 9, 11, 7].map((v) => at(v, 1))).toEqual([4, 7, 2, 9, 11, 7]);
    expect(at(8, 0)).toBe(8);
  });
  it("SECTION : les voies suivent les étapes, la première dès le départ", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 240 } }, { id: "k", type: "count", p: { n: 2 } }, { id: "s", type: "form", p: { s1: 2, s2: 15, s3: 0, n: 3 } }], ["c.obar k.clk", "k.ocar s.clk"]);
    const seen: string[] = [];
    b.run(8.2, (o) => { const v = [0, 1, 2, 3].map((k) => o("s", k)).join(""); if (seen.at(-1) !== v) seen.push(v); });
    expect(seen).toEqual(["0000", "0100", "1111", "0000", "0100", "1111"].slice(seen[0] === "0000" ? 0 : 1));
  });
  it("SECTION : premier tour écrit, les suivants varient sans jamais se vider", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 240 } }, { id: "k", type: "count", p: { n: 2 } }, { id: "s", type: "form", p: { s1: 5, s2: 15, s3: 9, n: 3, var: 1, die: 7 } }], ["c.obar k.clk", "k.ocar s.clk"]);
    const seen: string[] = [];
    b.run(24, (o) => { const v = [0, 1, 2, 3].map((k) => o("s", k)).join(""); if (seen.at(-1) !== v) seen.push(v); });
    const [first, ...rest] = [seen.slice(seen[0] === "0000" ? 1 : 0).slice(0, 3), ...seen.slice(4)];
    expect(first).toEqual(["1010", "1111", "1001"]);
    expect(rest.some((v) => !["1010", "1111", "1001"].includes(v as string))).toBe(true);
    expect(rest.every((v) => (v as string).includes("1"))).toBe(true);
  });
  it("SECTION : des surprises posées sur les phrases, toujours suivies d'un retour, et rien sans SURPRISE", () => {
    const run = (odd: number, die = 7) => {
      const b = bench([{ id: "c", type: "clock", p: { bpm: 300 } }, { id: "k", type: "count", p: { n: 4 } }, { id: "s", type: "form", p: { s1: 15, s2: 7, s3: 15, n: 3, odd, die } }], ["c.obar k.clk", "k.ocar s.clk", "c.o116 s.tick", "c.obar s.bar"]);
      const seen = new Set<string>();
      const keys = new Set<number>();
      let quiet = 0, longest = 0, early = false, slow = 0, t = 0;
      b.run(60, (o) => {
        t++;
        const v = [0, 1, 2, 3].map((k) => (o("s", k) > 0.5 ? 1 : 0)).join("");
        if (v !== "1111" && v !== "1110") {
          if (t < (48000 / 128) * 4.5) early ||= v !== "0000";
          seen.add(v);
        }
        quiet = v === "0000" ? quiet + 1 : 0;
        longest = Math.max(longest, quiet);
        keys.add(Math.round(o("s", 4) * 12));
        slow = Math.min(slow, o("s", 5));
      });
      return { seen, keys, longest: (longest * 128) / 48000, early, slow };
    };
    const none = run(0);
    expect([...none.keys]).toEqual([0]);
    expect(none.slow).toBe(0);
    const all = [1, 7, 23, 41].map((die) => run(1, die));
    for (const r of all) {
      expect(r.early).toBe(false);
      // jamais plus d'une mesure sans rien (0,8 s ici)
      expect(r.longest).toBeLessThan(0.9);
      expect(r.keys.has(0)).toBe(true);
    }
    expect(new Set(all.flatMap((r) => [...r.seen])).size).toBeGreaterThan(2);
    expect(new Set(all.flatMap((r) => [...r.keys])).size).toBeGreaterThan(1);
    expect(Math.min(...all.map((r) => r.slow))).toBeLessThan(-0.1);
  });
  it("NOTE : la hauteur attend la frappe, un changement tenu refrappe", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "q", type: "seq", p: { s1: 0, s2: 12, n: 2 } }, { id: "g", type: "dc", p: { v: 1 } }, { id: "n", type: "note", p: {} }, { id: "k", type: "count", p: { n: 64 } }, { id: "m", type: "note", p: {} }], ["c.o14 q.clk", "q.ovoct n.a", "g.oout n.gate", "n.ogate k.clk", "q.ovoct m.a", "c.obar m.gate"]);
    let hits = 0, moves = 0;
    b.run(4, (o) => { hits = Math.round(o("k") * 64); if (Math.abs(o("m")) > 0.5) moves++; });
    expect(hits).toBeGreaterThan(5);
    expect(moves).toBe(0);
  });
  it("HORLOGE : le tempo suit la tension reçue, et reste exact sans rien de branché", () => {
    const count = (v: number | null) => {
      const b = bench([{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "d", type: "dc", p: { v: v ?? 0 } }], v === null ? [] : ["d.oout c.cv"]);
      let n = 0, was = 0;
      b.run(7.9, (o) => { const g = o("c", 1); if (g > 0.5 && was <= 0.5) n++; was = g; });
      return n;
    };
    expect(count(null)).toBe(16);
    expect(count(0)).toBe(16);
    expect(count(1)).toBe(32);
    expect(count(-1)).toBe(8);
  });
  it("HORLOGE : un tempo commandé par ce qu'elle entraîne ne ralentit pas le calcul", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 240 } }, { id: "l", type: "slfo", p: { n: 4 } }, { id: "a", type: "att", p: { amt: 0.5 } }, { id: "v", type: "vco", p: { freq: 0 } }], ["c.obar l.clk", "l.otri a.in", "a.oout c.cv"]);
    let lo = 9, hi = 0, last = 0, was = 0, t = 0;
    b.run(8, (o) => { t++; const g = o("c", 1); if (g > 0.5 && was <= 0.5) { if (last) { lo = Math.min(lo, t - last); hi = Math.max(hi, t - last); } last = t; } was = g; });
    const { mods } = b.proc as unknown as { mods: { id: string; hop: number }[] };
    for (const m of mods) if (m.id !== "v") expect(m.hop, m.id).toBe(32);
    expect(hi / lo).toBeGreaterThan(1.5);
  });
});

describe("modular : calcul léger", () => {
  type Mod = { id: string; hop: number; asleep: boolean; q: Float64Array };
  const inside = (p: unknown) => p as { mods: Mod[]; seq: number; next: unknown };
  const tone = (n: number, type = "vco") => ({
    modules: [...Array.from({ length: n }, (_, i) => ({ id: `${type}${i}`, type, p: {} })), { id: "o", type: "out", p: {} }],
    cables: [{ from: `${type}0.osin`, to: "o.l" }],
  });
  it("une grande bascule se prépare en jouant, puis un creux bref sans claquement", () => {
    const b = bench(tone(1).modules, ["vco0.osin o.l"]);
    b.run(0.3);
    const big = tone(24);
    big.modules = big.modules.map((m) => (m.type === "vco" ? { ...m, id: `n${m.id}`, p: { freq: 7 } } : m));
    big.cables = [{ from: "nvco0.osin", to: "o.l" }];
    b.proc.receive({ ...toGraph(readRack(big)), n: 9 });
    b.proc.receive({ k: "param", id: "nvco0", i: 0, v: 12 });
    expect(inside(b.proc).seq).toBe(0);
    let quiet = 0;
    let jump = 0;
    let last: number | null = null;
    for (let k = 0; k < 90; k++) {
      const out = [new Float32Array(128), new Float32Array(128)];
      b.proc.process([[]], [out]);
      if (Math.max(...out[0].map(Math.abs)) < 0.01) quiet++;
      for (const v of out[0]) {
        if (last !== null) jump = Math.max(jump, Math.abs(v - last));
        last = v;
      }
    }
    expect(inside(b.proc).seq).toBe(9);
    expect(inside(b.proc).next).toBe(null);
    expect(quiet).toBeLessThan(8);
    expect(jump).toBeLessThan(0.12);
    expect(inside(b.proc).mods.find((m) => m.id === "nvco0")!.q[0]).toBeGreaterThan(11);
  });
  it("TOUCH donne à chaque note sa force ; à zéro, il laisse passer le son tel quel", () => {
    const forces = (amt: number) => {
      const b = bench(
        [{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "v", type: "vco" }, { id: "t", type: "touch", p: { amt, tone: 0, fall: 0 } }, { id: "o", type: "out" }],
        ["c.o116 t.trig", "v.osin t.in", "t.oout o.l"],
      );
      const seen = new Set<number>();
      const t0 = time.currentTime;
      let ecart = 0;
      b.run(6, (o) => {
        seen.add(o("t", 1));
        if (time.currentTime - t0 > 0.5) ecart = Math.max(ecart, Math.abs(o("t") - o("v")));
      });
      return { seen: [...seen], ecart };
    };
    const vif = forces(1);
    expect(vif.seen.length).toBeGreaterThan(20);
    expect(Math.max(...vif.seen) - Math.min(...vif.seen)).toBeGreaterThan(0.4);
    expect(forces(0).ecart).toBeLessThan(1e-6);
  });
  it("ÉGRÈNE fait entrer les notes l'une après l'autre, dans l'ordre demandé, puis mélange comme MIX", () => {
    const entries = (dir: number) => {
      const levels = { l1: 0.4, l2: 0.4, l3: 0.4, l4: 0 };
      const b = bench(
        [{ id: "c", type: "clock", p: { bpm: 60 } }, ...["x", "y", "z"].map((id, k) => ({ id, type: "ofs", p: { v: [0.1, 0.3, 0.9][k] } })), { id: "s", type: "strum", p: { ...levels, t: 0.04, dir } }, { id: "m", type: "mix", p: levels }, { id: "o", type: "out" }],
        ["c.o14 s.trig", "x.oout s.1", "y.oout s.2", "z.oout s.3", "x.oout m.1", "y.oout m.2", "z.oout m.3", "s.oout o.l"],
      );
      const t0 = time.currentTime;
      let gate = 0;
      let start = 0;
      let end = 0;
      const seen: number[] = [];
      b.run(1.9, (o) => {
        const t = time.currentTime - t0;
        const g = o("c", 1) > 0.5 ? 1 : 0;
        if (t > 0.5 && g && !gate && !start) start = t;
        gate = g;
        if (start && t > start + 0.004 && t < start + 0.3) seen.push(o("s") / o("m"));
        if (start && t > start + 0.4 && t < start + 0.8) end = Math.max(end, Math.abs(o("s") / o("m") - 1));
      });
      return { first: seen[0], early: seen.filter((v) => v < 0.95).length * (0.3 / seen.length), end };
    };
    const up = entries(0);
    const down = entries(1);
    expect(up.first).toBeLessThan(0.2);
    expect(down.first).toBeGreaterThan(0.6);
    for (const e of [up, down]) {
      // l'élan des notes en retard couvre une partie du creux
      expect(e.early).toBeGreaterThan(0.02);
      expect(e.early).toBeLessThan(0.13);
      expect(e.end).toBeLessThan(0.01);
    }
  });
  it("JET n'envoie qu'une frappe par phrase dans l'écho, jamais au même endroit deux fois de suite, et l'écho s'éteint", () => {
    const b = bench(
      [{ id: "c", type: "clock", p: { bpm: 240 } }, { id: "e", type: "ad", p: { a: 0.001, d: 0.05 } }, { id: "j", type: "jet", p: { t: 0.18, fb: 0.4, lvl: 1, n: 4 } }, { id: "o", type: "out" }],
      ["c.o18 e.trig", "e.oenv j.in", "c.o18 j.trig", "c.obar j.bar", "j.oout o.l"],
    );
    const at: number[] = [];
    let sent = 0;
    let tail = 0;
    const t0 = time.currentTime;
    b.run(41, (o) => {
      const t = time.currentTime - t0;
      const now = o("j", 1) > 0.5 ? 1 : 0;
      if (now && !sent) at.push(t);
      sent = now;
      if (at.length && t - at[at.length - 1] > 2 && t - at[at.length - 1] < 2.5) tail = Math.max(tail, Math.abs(o("j") - o("e")));
    });
    // phrases de 4 mesures d'une seconde : la onzième commence à 40 s, sa frappe peut tomber avant 41 s
    expect(at.length).toBeGreaterThanOrEqual(8);
    expect(at.length).toBeLessThanOrEqual(11);
    const place = at.map((t) => Math.round((t % 1) * 8) % 8);
    place.slice(1).forEach((p, k) => expect(p).not.toBe(place[k]));
    expect(tail).toBeLessThan(0.03);
  });
  it("SWING retarde une double croche sur deux, sans toucher aux temps", () => {
    const fronts = (swing: number, k: number) => {
      time.currentTime = 0;
      const b = bench([{ id: "c", type: "clock", p: { bpm: 60, swing } }, { id: "v", type: "vco" }, { id: "o", type: "out" }], ["v.osin o.l"]);
      const at: number[] = [];
      let was = 1;
      b.run(1.1, (o) => {
        const v = o("c", k);
        if (v && !was) at.push(time.currentTime);
        was = v;
      });
      return at;
    };
    const [droit, balance] = [fronts(0, 3), fronts(0.4, 3)];
    expect(droit.length).toBe(4);
    [0.1, 0, 0.1, 0].forEach((d, i) => expect(balance[i] - droit[i]).toBeCloseTo(d, 2));
    expect(fronts(0.4, 2)).toEqual(fronts(0, 2));
  });
  it("boucle d'effet : ouverte par son retard, l'écho revient à l'heure", () => {
    const b = bench(
      [{ id: "c", type: "clock", p: { bpm: 20 } }, { id: "g", type: "gate", p: { len: 0.02 } }, { id: "m", type: "mix", p: { l1: 1, l2: 0.6 } }, { id: "d", type: "delay", p: { t: 0.1, fb: 0, mix: 1 } }, { id: "f", type: "vcf", p: { freq: 6000, res: 0 } }],
      ["c.obar g.trig", "g.oout m.1", "m.oout d.in", "d.owet f.in", "f.olp m.2"],
    );
    const { groups } = b.proc as unknown as { groups: { id: string }[][] };
    expect(groups.every((g) => g.length === 1)).toBe(true);
    const at: number[] = [];
    let last = -1;
    b.run(0.36, (o) => {
      if (Math.abs(o("d", 0)) > 0.05 && time.currentTime - last > 0.05) at.push((last = time.currentTime));
    });
    // retours successifs espacés du temps du retard
    expect(at.length).toBeGreaterThanOrEqual(3);
    for (let k = 1; k < 3; k++) expect(at[k] - at[k - 1]).toBeCloseTo(0.1, 2);
  });
  it("horloges et enveloppes au ralenti, sons à pleine vitesse, voix fermée au repos", () => {
    const b = bench(
      [{ id: "c", type: "clock", p: { bpm: 60 } }, { id: "e", type: "ad", p: { d: 0.05 } }, { id: "v", type: "vco" }, { id: "a", type: "vca" }, { id: "o", type: "out" }, { id: "s", type: "sh" }],
      ["c.o14 e.trig", "e.oenv a.cv", "v.osaw a.in", "a.oout o.l", "v.osaw s.in", "v.osqr s.trig"],
    );
    const at = (id: string) => inside(b.proc).mods.find((m) => m.id === id)!;
    expect(["c", "e", "v", "a", "s"].map((i) => at(i).hop)).toEqual([32, 32, 1, 1, 1]);
    b.run(0.02);
    expect(at("a").asleep).toBe(false);
    b.run(0.7);
    expect(at("a").asleep).toBe(true);
    // le VCO alimente aussi un S&H : il reste éveillé
    expect(at("v").asleep).toBe(false);
    b.run(0.3);
    expect(at("a").asleep).toBe(false);
  });
  it("à la mesure : le changement attend le premier temps", () => {
    const b = bench([{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "v", type: "vco", p: { freq: 0 } }, { id: "o", type: "out", p: {} }], ["v.osin o.l"]);
    b.run(0.5);
    const g = toGraph(readRack({ modules: [{ id: "c", type: "clock", p: { bpm: 120 } }, { id: "w", type: "vco", p: { freq: 0 } }, { id: "o", type: "out", p: {} }], cables: [{ from: "w.osin", to: "o.l" }] }));
    b.proc.receive({ ...g, bar: true, n: 3 });
    const at = () => inside(b.proc).mods.some((m) => m.id === "w");
    b.run(1.3);
    expect(at()).toBe(false);
    b.run(0.25);
    expect(at()).toBe(true);
    b.proc.receive({ ...toGraph(readRack({ modules: [{ id: "o", type: "out", p: {} }], cables: [] })), n: 4 });
    expect(inside(b.proc).mods.length).toBe(1);
  });
  it("un potard tourné pendant l’attente s’entend tout de suite, et reste dans le circuit suivant", () => {
    const mods = (id: string): { id: string; type: string; p: Record<string, number> }[] => [{ id: "c", type: "clock", p: { bpm: 60 } }, { id: "v", type: "vco", p: { freq: 0 } }, { id, type: "vco", p: { freq: 0 } }, { id: "o", type: "out", p: {} }];
    const b = bench(mods("x"), ["v.osin o.l"]);
    b.run(0.5);
    b.proc.receive({ ...toGraph(readRack({ modules: mods("w"), cables: [{ from: "v.osin", to: "o.l" }] })), bar: true, n: 2 });
    b.proc.receive({ k: "param", id: "v", i: 0, v: 12 });
    b.run(0.2);
    const v = () => inside(b.proc).mods.find((m) => m.id === "v") as unknown as { q: number[] };
    expect(inside(b.proc).mods.some((m) => m.id === "w")).toBe(false);
    expect(v().q[0]).toBeCloseTo(12, 2);
    b.run(4);
    expect(inside(b.proc).mods.some((m) => m.id === "w")).toBe(true);
    expect(v().q[0]).toBeCloseTo(12, 2);
  });
});

describe("des mains et une balance", () => {
  const strokes = (kind: number, hits: number[]) => {
    const b = bench([{ id: "s", type: "seq", p: Object.fromEntries([["n", 8], ...hits.map((v, k) => [`s${k + 1}`, v])]) }, { id: "c", type: "clock", p: { bpm: 120 } }, { id: "h", type: "hands", p: { kind, d: 0.6, room: 0 } }, { id: "o", type: "out", p: {} }], ["c.o116 s.clk", "s.ogate h.trig", "h.oout o.l"]);
    const x: number[] = [];
    b.run(8, (o) => x.push(o("h", 0)));
    return x;
  };
  it("claps, doigts, guiro : chaque coup s'entend, reste borné et ne se répète pas", () => {
    for (const kind of [0, 1, 2]) {
      const x = strokes(kind, [0, -1, -1, -1, 0, -1, -1, -1]);
      expect(x.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.5)).toBe(true);
      const each = (x.length / 8) * 0.5;
      const tops = Array.from({ length: 14 }, (_, k) => Math.max(...x.slice(Math.round((k + 1) * each), Math.round((k + 2) * each)).map(Math.abs)));
      for (const t of tops) expect(t).toBeGreaterThan(0.03);
      expect(new Set(tops.map((t) => t.toFixed(4))).size).toBeGreaterThan(10);
    }
  });
  it("RIDE ramène deux sons très inégaux au même volume, sans gonfler un silence", () => {
    const b = bench(
      [{ id: "v", type: "vco", p: { freq: 0 } }, { id: "a", type: "att", p: { amt: 0.1 } }, { id: "z", type: "dc", p: { v: 0 } }, { id: "r", type: "ride", p: { t1: -14, t2: -14, t5: -14, max: 20, time: 2 } }, { id: "o", type: "out", p: {} }],
      ["v.osin a.in", "v.osin r.1", "a.oout r.5", "z.oout r.2", "r.o1 o.l", "r.o5 o.r"],
    );
    let loud = 0;
    let soft = 0;
    let n = 0;
    b.run(6);
    b.run(2, (o) => {
      n++;
      loud += o("r", 0) ** 2;
      soft += o("r", 4) ** 2;
      expect(Math.abs(o("r", 1))).toBe(0);
    });
    const db = (e: number) => 10 * Math.log10(e / n);
    expect(Math.abs(db(loud) + 14)).toBeLessThan(3.5);
    expect(Math.abs(db(soft) + 14)).toBeLessThan(3.5);
  });
});
