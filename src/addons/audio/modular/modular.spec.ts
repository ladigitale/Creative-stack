import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { arrange, cableLength, readRack, steadyOptions, toGraph } from "./core";
import { fragment, hasShader, sheetAt, SWITCHES, sources, switched } from "./image";
import { SIGNS, WORDS } from "./signs";
import { PARTS } from "./image-parts";
import { DEFS as ALL, FAMILIES, formatKnob, fromTurn, toTurn } from "./defs";

/** Modules calculés par le moteur audio ; les autres sont des shaders. */
const DEFS = ALL.filter((d) => !d.image);
const SR = 48000;
type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; mods: { id: string; o: Float64Array }[]; port: { postMessage(d: unknown): void } };

function load(): { make: () => Proc; types: string[] } {
  const reg: Record<string, unknown> = {};
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  // fonction plutôt que contexte vm : l'accès aux globales y est trop lent pour un calcul par échantillon
  const run = new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", `${src};return Object.keys(MODULAR)`) as (...a: unknown[]) => string[];
  const types = run(
    class {
      port = { onmessage: null as unknown, postMessage() {} };
    },
    (name: string, cls: unknown) => (reg[name] = cls),
    SR,
  );
  return { make: () => new (reg["cs-modular"] as new () => Proc)(), types: [...types] };
}
// heure du processeur audio (globale dans un AudioWorklet)
(globalThis as { currentTime?: number }).currentTime = 0;
const { make, types } = load();

type Patch = { modules: { id: string; type: string; p?: Record<string, number> }[]; cables: [string, string][] };
const rackOf = (p: Patch) => readRack({ modules: p.modules, cables: p.cables.map(([from, to]) => ({ from, to })) });

function render(proc: Proc, seconds: number, at?: (s: number) => void): Float32Array {
  const n = Math.ceil((seconds * SR) / 128);
  const all = new Float32Array(n * 128);
  for (let b = 0; b < n; b++) {
    const o = [[new Float32Array(128), new Float32Array(128)]];
    proc.process([], o);
    all.set(o[0][0], b * 128);
    at?.(b);
  }
  return all;
}
function play(p: Patch, seconds = 0.5): Float32Array {
  const proc = make();
  proc.receive(toGraph(rackOf(p)));
  return render(proc, seconds);
}
const rms = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
const rises = (x: Float32Array) => x.reduce((n, v, i) => n + (i && v > 0 && x[i - 1] <= 0 ? 1 : 0), 0);
const jump = (x: Float32Array) => x.reduce((m, v, i) => (i ? Math.max(m, Math.abs(v - x[i - 1])) : 0), 0);

type Spied = { o: Float64Array; outs: number; loop: unknown; whole: unknown; block: unknown; f: (...a: unknown[]) => void };
/** Écoute toutes les sorties d'un module à chaque pas, sans passer par ses raccourcis de calcul. */
function spy(proc: Proc, id: string, seen: (o: Float64Array) => void) {
  const m = proc.mods.find((q) => q.id === id)! as unknown as Spied;
  const f = m.f;
  m.outs = 15;
  m.loop = m.whole = m.block = null;
  m.f = (...a) => {
    f(...a);
    seen(m.o);
  };
}

describe("modular : façades", () => {
  it("chaque type a un traitement, et l'inverse", () => {
    expect([...DEFS.map((d) => d.type), "img", "luma"].sort()).toEqual([...types].sort());
    expect(ALL.filter((d) => d.image && !hasShader(d.type)).map((d) => d.type)).toEqual([]);
    expect(new Set(ALL.map((d) => d.type)).size).toBe(ALL.length);
    expect(ALL.filter((d) => d.type.length > 6).map((d) => d.type)).toEqual([]);
  });
  it("prises et potards sans doublon, réglages par défaut dans les bornes", () => {
    for (const d of ALL) {
      for (const l of [d.ins, d.outs, d.knobs]) expect(new Set(l.map((x) => x.id)).size, d.type).toBe(l.length);
      expect(d.ins.length <= 8 && d.outs.length <= 8 && d.knobs.length <= 12, d.type).toBe(true);
      expect(FAMILIES[d.family], d.type).toBeTruthy();
      for (const o of d.outs) expect(o.kind && o.id.length > 1, d.type).toBeTruthy();
      for (const k of d.knobs) {
        expect(k.def >= k.min && k.def <= k.max && (!k.log || k.min > 0), `${d.type}.${k.id}`).toBe(true);
        expect(fromTurn(k, toTurn(k, k.def)), `${d.type}.${k.id}`).toBeCloseTo(k.def, 2);
        expect(formatKnob(k, k.def)).not.toBe("");
      }
    }
  });
});

describe("modular : lecture du patch", () => {
  it("ignore l'inconnu, borne, garde un seul câble par entrée", () => {
    const r = readRack({
      modules: [{ id: "a", type: "vco", p: { freq: 999 } }, { id: "b", type: "out" }, { id: "b", type: "vco" }, { id: "x", type: "__proto__" }, null],
      cables: [{ from: "a.osin", to: "b.l" }, { from: "a.osaw", to: "b.l" }, { from: "a.zzz", to: "b.r" }, { from: "q.osin", to: "b.r" }],
    });
    expect(r.modules.map((m) => m.id)).toEqual(["a", "b"]);
    expect(r.modules[0].p[0]).toBe(60);
    expect(r.cables).toEqual([{ from: "a.osaw", to: "b.l" }]);
  });
});

/** Réglages du relevé, quand ceux par défaut sont trop lents ou muets. */
const SETUP: Record<string, Record<string, number>> = {
  ad: { d: 0.01 },
  gate: { len: 0.02 },
  tdel: { t: 0.02 },
  vcae: { lvl: 0.8 },
  lpg: { ofs: 0.8 },
  func: { a: 0.01, d: 0.02 },
};

describe("modular : image", () => {
  const patch = {
    modules: [{ id: "l", type: "lfo", p: { rate: 0.5 } }, { id: "b", type: "ibars" }, { id: "z", type: "izoom" }, { id: "e", type: "luma" }, { id: "s", type: "screen" }],
    cables: [{ from: "b.oimg", to: "z.img" }, { from: "l.osin", to: "z.cv" }, { from: "z.oimg", to: "s.img" }, { from: "z.oimg", to: "e.img" }, { from: "l.osin", to: "z.img" }, { from: "b.oimg", to: "z.cv" }],
  };
  it("une image ne se branche que sur une image", () => {
    expect(readRack(patch).cables.map((c) => c.to)).toEqual(["z.img", "z.cv", "s.img", "e.img"]);
  });
  it("le moteur audio ne reçoit que les tensions, et les rend à la page", () => {
    const g = toGraph(readRack(patch));
    expect(g.cab).toEqual([["l", 0, "z", 0]]);
    const proc = make();
    const got: number[] = [];
    proc.port.postMessage = (d) => {
      const m = d as { ids: string[]; cv?: Float32Array };
      if (m.cv) got.push(m.cv[m.ids.indexOf("z") * 4]);
    };
    proc.receive(g);
    render(proc, 1);
    expect(got.length).toBeGreaterThan(50);
    expect(Math.max(...got)).toBeCloseTo(1, 1);
  });
  it("chaque shader ne contient que des fonctions définies", () => {
    for (const d of ALL.filter((x) => x.image && !SWITCHES.has(x.type))) {
      const src = fragment(d.type);
      for (const [, name] of src.matchAll(/\b([fkg]_\w+)\(/g)) expect(src, d.type).toMatch(new RegExp(`(vec2|vec3) ${name}\\(`));
    }
  });
  it("mots et signes : huit pas par volt, sans hésiter sur une limite, et tous dessinables", () => {
    expect([0, 1 / 8, 2 / 8, 7 / 8].map((v) => sheetAt(v, -1))).toEqual([0, 1, 2, 7]);
    expect(sheetAt(1.51 / 8, 1)).toBe(1);
    expect(WORDS.length % 8).toBe(0);
    expect(Math.max(...WORDS.map((w) => w.length))).toBeLessThan(28);
    expect(new Set(SIGNS.map(([n]) => n)).size).toBe(20);
  });
  it("aiguillages d'image : la tension choisit, sans hésiter sur une limite", () => {
    expect([0, 0.3, 0.55, 0.8].map((cv) => switched("isel", [4, 0], cv, 0))).toEqual([0, 1, 2, 3]);
    expect(switched("isel", [4, 0], 0.255, 0)).toBe(0);
    expect(switched("isel", [4, 0], 0.245, 1)).toBe(1);
    expect([switched("isw", [], 0.3, 0), switched("isw", [], 0.3, 1)]).toEqual([0, 1]);
  });
  it("SELECT, PICK, MATRIX et ZONES suivent la tension", () => {
    const run = (type: string, p: Record<string, number>, cv: number) => {
      const proc = make();
      const dc = (id: string, v: number) => ({ id, type: "dc", p: { v } });
      const ins = ALL.find((d) => d.type === type)!.ins.map((j) => j.id);
      proc.receive(toGraph(readRack({
        modules: [dc("c", cv), ...[0.1, 0.2, 0.3, 0.4].map((v, i) => dc(`d${i}`, v)), { id: "x", type, p }],
        cables: ins.map((to, i) => ({ from: i ? `d${i - 1}.oout` : "c.oout", to: `x.${to}` })),
      })));
      render(proc, 0.1);
      return [...proc.mods.find((m) => m.id === "x")!.o].slice(0, 4).map((v) => Math.round(v * 100) / 100);
    };
    expect(run("sel", {}, 0.55)[0]).toBe(0.3);
    expect(run("sel", { at: 1 }, 0.05)[0]).toBe(0.2);
    expect(run("mtx", {}, 0.02)).toEqual([0.1, 0.2, 0.3, 0.4]);
    expect(run("mtx", {}, 1.5 / 24)).toEqual([0.1, 0.2, 0.4, 0.3]);
    expect(run("mtx", {}, 0.6).sort()).toEqual([0.1, 0.2, 0.3, 0.4]);
    expect([0.1, 0.2, 0.3, 0.4]).toContain(run("pick", {}, 1)[0]);
    expect(run("zone", { lo: 0, hi: 1 }, 0.6)).toEqual([0, 0, 1, 0]);
  });
  it("EYE rend en tensions ce que la page mesure", () => {
    const proc = make();
    proc.receive(toGraph(readRack(patch)));
    proc.receive({ k: "sense", id: "e", v: [0.2, 0.4, 0.6, 0.8] });
    render(proc, 0.2);
    expect([...proc.mods.find((m) => m.id === "e")!.o].slice(0, 4).map((v) => Math.round(v * 10) / 10)).toEqual([0.2, 0.4, 0.6, 0.8]);
  });
});

describe("modular : centre des images", () => {
  const by = (t: string) => ALL.find((d) => d.type === t)!;
  it("se déplace pour les images construites autour d’un point", () => {
    for (const t of ["ikalei", "itunl", "imiro", "ispir", "iecho", "imire"]) {
      expect(by(t).knobs.filter((k) => k.id !== "view").slice(-2).map((k) => [k.id, k.def]), t).toEqual([["cx", 0], ["cy", 0]]);
      expect(fragment(t), t).toMatch(/p-ct/);
    }
    expect(by("ivagu").knobs.some((k) => k.id === "cx")).toBe(false);
  });
  it("règle l’échelle des dessins nés sans image, à la fin des potards", () => {
    for (const t of ["icell", "itruch", "ispir", "ibars", "ifrac"]) expect(by(t).knobs.at(-1), t).toMatchObject({ id: "view", def: 1 });
    for (const t of ["iword", "isign", "izoom", "ikalei", "icolor"]) expect(by(t).knobs.some((k) => k.id === "view"), t).toBe(false);
  });
});

describe("modular : plusieurs sorties", () => {
  it("s’ajoutent sans s’écraser", () => {
    const tone = (id: string, freq: number) => ({ id, type: "vco", p: { freq } });
    const one = play({ modules: [tone("a", 0), { id: "o", type: "out", p: { lvl: 0.4 } }], cables: [["a.osin", "o.l"]] });
    const two = play({ modules: [tone("a", 0), tone("b", 7), { id: "o", type: "out", p: { lvl: 0.4 } }, { id: "p", type: "out", p: { lvl: 0.4 } }], cables: [["a.osin", "o.l"], ["b.osin", "p.l"]] });
    expect(rms(two.slice(9600)) / rms(one.slice(9600))).toBeCloseTo(Math.SQRT2, 1);
  });
});

describe("modular : son", () => {
  it("VCO : la à 440 Hz (9 demi-tons au-dessus du do)", () => {
    const x = play({ modules: [{ id: "v", type: "vco", p: { freq: 9, drift: 0 } }, { id: "o", type: "out" }], cables: [["v.osin", "o.l"]] }, 1);
    expect(Math.abs(rises(x) - 440)).toBeLessThanOrEqual(2);
  });
  it("SCRATCH : lent ou au bout du son, il ne grésille pas", () => {
    const data = Float32Array.from({ length: SR }, (_, i) => Math.sin((2 * Math.PI * 900 * i) / SR) * 0.5);
    for (const pos of [0.5, 0.02]) {
      const proc = make();
      proc.receive(toGraph(rackOf({
        modules: [{ id: "l", type: "lfo", p: { rate: 0.7 } }, { id: "s", type: "scrat", p: { kind: 0, n: 0, pos, wide: 0.1 } }, { id: "o", type: "out" }],
        cables: [["l.otri", "s.move"], ["s.oout", "o.l"]],
      })));
      const bank = proc.receive.bind(proc) as unknown as (d: unknown) => void;
      bank({ k: "bank", key: 0, data, cuts: new Float32Array([0]) });
      render(proc, 0.5);
      const x = render(proc, 3);
      // ce qui reste après trois dérivées : l'aigu ajouté par la lecture, pas le son
      const d3 = x.slice(3).map((_, i) => x[i + 3] - 3 * x[i + 2] + 3 * x[i + 1] - x[i]);
      expect(rms(x)).toBeGreaterThan(0.005);
      expect(rms(d3) / rms(x), String(pos)).toBeLessThan(0.002);
    }
  });
  it("VCO : quatre formes sans repliement audible, même aiguës et synchronisées", () => {
    const f = 2093;
    const p = { freq: 12 * Math.log2(f / 261.6255653), drift: 0 };
    for (const [k, out] of ["osin", "otri", "osaw", "osqr"].entries()) {
      const proc = make();
      proc.receive(toGraph(rackOf({ modules: [{ id: "v", type: "vco", p }, { id: "o", type: "out" }], cables: [[`v.${out}`, "o.l"]] })));
      render(proc, 0.1);
      const x: number[] = [];
      spy(proc, "v", (o) => x.length < SR && x.push(o[k]));
      render(proc, 1.01);
      const total = x.reduce((s, v) => s + v * v, 0) / SR;
      let harmonics = 0;
      for (let h = f; h < SR / 2; h += f) {
        const [a, b] = x.reduce(([a, b], v, i) => [a + v * Math.cos((2 * Math.PI * h * i) / SR), b + v * Math.sin((2 * Math.PI * h * i) / SR)], [0, 0]);
        harmonics += (2 * (a * a + b * b)) / SR / SR;
      }
      expect(10 * Math.log10(Math.max(1e-9, (total - harmonics) / total)), out).toBeLessThan(-60);
    }
  });
  it("tous les modules restent finis et bornés, entrées branchées sur du bruit fort et des portes", () => {
    for (const d of DEFS) {
      if (d.type === "out" || !d.outs.length) continue;
      for (const end of ["min", "max"] as const) {
        const p = Object.fromEntries(d.knobs.map((k) => [k.id, k[end]]));
        const proc = make();
        proc.receive(toGraph(rackOf({
          modules: [{ id: "n", type: "noise" }, { id: "g", type: "att", p: { amt: 2 } }, { id: "c", type: "lfo", p: { rate: 50 } }, { id: "m", type: d.type, p }, { id: "o", type: "out" }],
          cables: [["n.owht", "g.in"], ...d.ins.map((j, i): [string, string] => [i % 2 ? "c.osqr" : "g.oout", `m.${j.id}`]), [`m.${d.outs[0].id}`, "o.l"]],
        })));
        const x = render(proc, 0.12);
        expect(x.every((v) => Number.isFinite(v) && Math.abs(v) <= 1.001), `${d.type} ${end}`).toBe(true);
        const m = proc.mods.find((q) => q.id === "m")!;
        expect([...m.o].every((v) => Number.isFinite(v) && Math.abs(v) <= 8), `${d.type} ${end}`).toBe(true);
      }
    }
  });
  it("les modules de son et de rythme produisent quelque chose", () => {
    const silent: string[] = [];
    for (const d of DEFS) {
      // KEY et TEMPO de SECTION ne bougent que sur une surprise : voir compose.spec.ts
      // sans son reçu, ils se taisent : voir bank.spec.ts
      if (d.family === "smp" || d.text !== undefined) continue;
      // MIDI et entrée audio : rien sans appareil (voir io.spec.ts)
      if (d.type === "out" || d.type === "dc" || d.family === "io") continue;
      // ses huit sorties attendent des mesures : voir score.spec.ts
      if (d.type === "score") continue;
      const free = ["sync", "pm", "fm", "pwm", "voct", "cv"];
      const rst = d.type === "latch" ? [] : ["rst"];
      let gates = 0;
      let sounds = 0;
      const cables = d.ins
        .filter((j) => !rst.includes(j.id) && !(free.includes(j.id) && d.ins[0] !== j))
        .map((j): [string, string] => {
          const gate = d.family === "log" ? !(d.type === "sw" || d.type === "route") || j.id === "sel" : /clk|gate|trig|set|rst|hold/.test(j.id);
          if (j.id === "d") return ["w.osin", "m.d"];
          return [gate ? ["r.osqr", "k.o116"][gates++ % 2] : ["v.osaw", "w.osin"][sounds++ % 2], `m.${j.id}`];
        });
      const proc = make();
const p = SETUP[d.type];
      proc.receive(toGraph(rackOf({
        modules: [{ id: "v", type: "vco", p: { freq: -12 } }, { id: "w", type: "vco", p: { freq: 7 } }, { id: "k", type: "clock", p: { bpm: 300 } }, { id: "r", type: "vco", p: { freq: -40.3 } }, { id: "m", type: d.type, p }],
        cables,
      })));
      const lo = Array(8).fill(9);
      const hi = Array(8).fill(-9);
      spy(proc, "m", (o) =>
        o.forEach((v, i) => {
          lo[i] = Math.min(lo[i], v);
          hi[i] = Math.max(hi[i], v);
        }),
      );
      render(proc, 0.8);
      d.outs.forEach((o, i) => hi[i] - lo[i] > 0.01 || (d.type === "form" && i > 3) || silent.push(`${d.type}.${o.id}`));
    }
    expect(silent).toEqual([]);
  });
  it("les raccourcis de calcul donnent le même son", () => {
    const p: Patch = {
      modules: [
        { id: "k", type: "clock", p: { bpm: 240 } }, { id: "s", type: "seq", p: { s2: 7, s3: 3, s4: 12 } }, { id: "l", type: "lfo", p: { rate: 0.7 } }, { id: "t", type: "att", p: { amt: 0.4 } },
        { id: "e", type: "ad", p: { d: 0.2 } }, { id: "v", type: "vco", p: { drift: 0 } }, { id: "f", type: "vcf", p: { freq: 900, res: 0.3 } }, { id: "g", type: "sat", p: { amt: 2 } }, { id: "a", type: "vca" }, { id: "o", type: "out" },
      ],
      cables: [["k.o116", "s.clk"], ["s.ocv", "v.voct"], ["k.o116", "e.trig"], ["l.osin", "t.in"], ["t.oout", "f.cv"], ["v.osqr", "f.in"], ["f.olp", "g.in"], ["g.oout", "a.in"], ["e.oout", "a.cv"], ["a.oout", "o.l"]],
    };
    const fast = make();
    const plain = make();
    for (const proc of [fast, plain]) proc.receive(toGraph(rackOf(p)));
    for (const m of plain.mods as unknown as (Spied & { steady: boolean })[]) {
      m.loop = m.whole = m.block = null;
      m.steady = false;
      m.outs = 15;
    }
    const x = render(fast, 2);
    const y = render(plain, 2);
    expect(rms(y)).toBeGreaterThan(0.01);
    expect(jump(x.map((v, i) => v - y[i]))).toBeLessThan(1e-6);
  });
  it("nouvelle prise : compteurs et échos repartent de zéro, sinon ils continuent", () => {
    const p: Patch = {
      modules: [{ id: "k", type: "clock", p: { bpm: 240 } }, { id: "n", type: "count", p: { n: 64 } }, { id: "v", type: "vco" }, { id: "d", type: "delay", p: { t: 0.4, fb: 0.8 } }, { id: "o", type: "out" }],
      cables: [["k.o116", "n.clk"], ["v.osin", "d.in"], ["d.owet", "o.l"]],
    };
    const quietly: Patch = { ...p, cables: p.cables.filter(([from]) => from !== "v.osin") };
    const after = (take: string) => {
      const proc = make();
      proc.receive({ ...toGraph(rackOf(p)), take: "a" });
      render(proc, 1);
      proc.receive({ ...toGraph(rackOf(quietly)), take });
      const x = render(proc, 0.4).slice(SR * 0.1);
      return { level: rms(x), step: (proc.mods.find((m) => m.id === "n") as unknown as { a: number }).a };
    };
    const same = after("a");
    const anew = after("b");
    expect(same.level).toBeGreaterThan(0.05);
    expect(same.step).toBeGreaterThan(15);
    expect(anew.level).toBeLessThan(1e-4);
    expect(anew.step).toBeLessThan(8);
  });
  it("rebrancher ne claque pas et garde la phase", () => {
    const base: Patch = { modules: [{ id: "v", type: "vco", p: { freq: -12 } }, { id: "f", type: "vcf" }, { id: "o", type: "out" }], cables: [["v.osin", "o.l"]] };
    const proc = make();
    proc.receive(toGraph(rackOf(base)));
    render(proc, 0.3);
    const x = render(proc, 0.3, (b) => {
      if (b === 30) proc.receive(toGraph(rackOf({ ...base, cables: [["v.osin", "f.in"], ["f.olp", "o.l"]] })));
    });
    expect(rms(x)).toBeGreaterThan(0.1);
    expect(jump(x)).toBeLessThan(0.05);
  });
  it("boucle de câbles : corde pincée qui sonne puis s'éteint", () => {
    const x = play({
      modules: [{ id: "k", type: "clock", p: { bpm: 20 } }, { id: "n", type: "noise" }, { id: "e", type: "ad", p: { a: 0.001, d: 0.02 } }, { id: "a", type: "vca" }, { id: "s", type: "sum" }, { id: "d", type: "delay", p: { t: 0.005, fb: 0, mix: 1 } }, { id: "p", type: "pole", p: { freq: 6000 } }, { id: "g", type: "att", p: { amt: 0.97 } }, { id: "o", type: "out" }],
      cables: [["k.obar", "e.trig"], ["n.owht", "a.in"], ["e.oenv", "a.cv"], ["a.oout", "s.a"], ["s.oout", "d.in"], ["d.owet", "p.in"], ["p.olp", "g.in"], ["g.oout", "s.b"], ["d.owet", "o.l"]],
    }, 2);
    const early = rms(x.subarray(4800, 9600));
    expect(early).toBeGreaterThan(0.01);
    expect(rms(x.subarray(86400))).toBeLessThan(early / 4);
  });
  it("SEQ 8 joue ses pas dans l'ordre, le pas « — » est un silence", () => {
    const proc = make();
    proc.receive(toGraph(rackOf({ modules: [{ id: "k", type: "clock", p: { bpm: 300 } }, { id: "s", type: "seq" }, { id: "o", type: "out" }], cables: [["k.o116", "s.clk"], ["s.ovoct", "o.l"]] })));
    const seen: string[] = [];
    render(proc, 0.5, () => {
      const o = proc.mods.find((m) => m.id === "s")!.o;
      const k = `${Math.round(o[0] * 12)}${o[1] ? "" : "_"}`;
      if (o[1] && seen.at(-1) !== k) seen.push(k);
    });
    expect(seen.slice(0, 7)).toEqual(["0", "7", "3", "12", "10", "7", "3"]);
  });
  it("pause : silence, puis reprise", () => {
    const proc = make();
    proc.receive(toGraph(rackOf({ modules: [{ id: "v", type: "vco" }, { id: "o", type: "out" }], cables: [["v.osin", "o.l"]] })));
    render(proc, 0.1);
    proc.receive({ k: "play", v: false });
    render(proc, 0.3);
    expect(rms(render(proc, 0.1))).toBe(0);
    proc.receive({ k: "play", v: true });
    expect(rms(render(proc, 0.1))).toBeGreaterThan(0.1);
  });
});

describe("modular : gammes et tonalité", () => {
  const notes = (scale: number, type: number, key: number, v: number) => {
    const proc = make();
    const p = readRack({
      modules: [{ id: "v", type: "dc", p: { v: v / 12 } }, { id: "k", type: "dc", p: { v: key / 12 } }, { id: "c", type: "chord", p: { root: 0, scale, type, low: 0 } }, { id: "q", type: "quant", p: { root: 0, scale } }, { id: "z", type: "out" }],
      cables: [{ from: "v.oout", to: "c.in" }, { from: "k.oout", to: "c.key" }, { from: "v.oout", to: "q.in" }, { from: "k.oout", to: "q.key" }],
    });
    proc.receive(toGraph(p));
    let c: number[] = [];
    let q = 0;
    spy(proc, "c", (o) => (c = [o[1], o[2], o[3]].map((x) => Math.round(x * 24) / 2)));
    spy(proc, "q", (o) => (q = Math.round(o[0] * 24) / 2));
    render(proc, 0.05);
    return { c, q };
  };
  it("joue l’accord en quartes et suit la tonalité", () => {
    expect(notes(3, 6, 0, 0).c).toEqual([0, 5, 10]);
    expect(notes(3, 6, 2, 0).c).toEqual([0, 2, 7]);
    expect(notes(3, 1, 2, 5).q).toBe(7);
  });
  it("garde les quarts de ton du rast", () => {
    expect(notes(20, 1, 0, 3.4).q).toBe(3.5);
    expect(notes(20, 1, 0, 0).c).toEqual([0, 3.5, 7]);
  });
});

describe("modular : rangement", () => {
  it("raccourcit les câbles, garde tous les modules et la sortie en dernier", () => {
    const ids = Array.from({ length: 20 }, (_, i) => `m${i}`);
    const links = ids.slice(1).map((id, i): [string, string] => [ids[(i * 7) % 20], id]);
    const w = new Map(ids.map((id, i) => [id, 40 + 40 * (i % 3)]));
    const out = arrange(ids, w, links, 390, 236, "m4");
    expect([...out].sort()).toEqual([...ids].sort());
    expect(out.at(-1)).toBe("m4");
    expect(cableLength(out, w, links, 390, 236)).toBeLessThan(cableLength(ids, w, links, 390, 236) * 0.8);
    expect(arrange(out, w, links, 390, 236, "m4")).toEqual(out);
  });
});

describe("modular : particules", () => {
  it("chaque module de grains a son fond, son dessin et, s'il bouge, son pas de calcul", () => {
    expect(ALL.filter((d) => d.family === "ipar").map((d) => d.type).sort()).toEqual(Object.keys(PARTS).sort());
    for (const t of Object.keys(PARTS)) {
      const def = ALL.find((d) => d.type === t)!;
      const code = Object.values(PARTS[t]).join("");
      // potards et tensions lus par le shader : tous déclarés sur la façade
      for (const [, k] of code.matchAll(/\bk\[(\d)\]/g)) expect(def.knobs[Number(k)], `${t} k${k}`).toBeTruthy();
      const cvs = def.ins.filter((j) => j.kind !== "image");
      for (const [, k] of code.matchAll(/\bc\[(\d)\]/g)) expect(cvs[Number(k)], `${t} c${k}`).toBeTruthy();
      const [vert, frag] = sources(`${t}:dots`);
      expect(vert).toContain("gl_PointSize");
      expect(frag).toContain("gl_PointCoord");
      if (PARTS[t].step) expect(sources(`${t}:step`)[1]).toContain("texelFetch");
    }
  });
});

describe("modular : réserve de son", () => {
  it("allège le calcul au doigt, sauf chez Apple où la fréquence est imposée", () => {
    const nav = (userAgent: string) => ({ userAgent }) as Navigator;
    expect(steadyOptions(nav("Linux; Android 14"), true)).toEqual({ latencyHint: 0.12, sampleRate: 32000 });
    expect(steadyOptions(nav("iPhone"), true)).toEqual({ latencyHint: 0.12 });
    expect(steadyOptions(nav("Windows"), false)).toEqual({ latencyHint: 0.09 });
  });
});

describe("égaliseur qui écoute", () => {
  /** Part de la bande au-dessus de 1 kHz dans l'énergie, en dB, et niveau, sur la fin du son. */
  const measure = (x: Float32Array) => {
    const end = x.slice(-4 * SR);
    let low = 0;
    let high = 0;
    for (const v of end) {
      low += (v - low) * 0.123;
      high += (v - low) ** 2;
    }
    return { level: 20 * Math.log10(rms(end)), high: 10 * Math.log10(high / end.length) - 20 * Math.log10(rms(end)) };
  };
  const mix = (low: number, high: number, amt?: number): Patch => ({
    modules: [
      { id: "g", type: "vco", p: { freq: -24 } },
      { id: "a", type: "vco", p: { freq: 40 } },
      { id: "m", type: "mix", p: { l1: low, l2: high } },
      ...(amt === undefined ? [] : [{ id: "b", type: "equal", p: { amt } }]),
      { id: "o", type: "out", p: { lvl: 0.5 } },
    ],
    cables: [["g.osin", "m.1"], ["a.osin", "m.2"], ...((amt === undefined ? [["m.oout", "o.l"]] : [["m.oout", "b.l"], ["b.ol", "o.l"]]) as [string, string][])],
  });
  it("remonte l'aigu d'un mélange sourd, le baisse dans un mélange criard, sans changer le volume", () => {
    const dull = measure(play(mix(0.7, 0.03), 10));
    const dullFixed = measure(play(mix(0.7, 0.03, 0.8), 10));
    expect(dullFixed.high - dull.high).toBeGreaterThan(3);
    expect(Math.abs(dullFixed.level - dull.level)).toBeLessThan(1);
    const harsh = measure(play(mix(0.2, 0.7), 10));
    const harshFixed = measure(play(mix(0.2, 0.7, 0.8), 10));
    expect(harshFixed.high).toBeLessThan(harsh.high - 0.5);
    expect(Math.abs(harshFixed.level - harsh.level)).toBeLessThan(1);
  }, 20000);
  it("laisse le son intact à zéro", () => {
    const proc = make();
    proc.receive(toGraph(rackOf(mix(0.5, 0.2, 0))));
    const dry: number[] = [];
    const wet: number[] = [];
    spy(proc, "m", (o) => dry.push(o[0]));
    spy(proc, "b", (o) => wet.push(o[0]));
    render(proc, 2);
    // le début est le fondu d'entrée des câbles
    const gap = Math.max(...dry.slice(SR).map((v, i) => Math.abs(v - wet[SR + i])));
    expect(gap).toBeLessThan(1e-6);
  });
});
