import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { voicePitch } from "./bank";
import { readRack, toGraph } from "./core";
import { SOUNDS, TEXT_MAX, sounds, syllables } from "./speech";

const SR = 48000;
type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean };
function boot(): Proc {
  const reg: Record<string, unknown> = {};
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", src)(
    class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), SR, 0);
  return new (reg["cs-modular"] as new () => Proc)();
}

describe("lire un texte", () => {
  it("français : muettes, nasales, liaisons, élisions, verbes au pluriel", () => {
    const say = (t: string) => sounds(t, 0).join(" ");
    expect(say("les oiseaux chantent sous la pluie")).toBe("lez wazo SAt su la plHi");
    expect(say("mon cœur électrique")).toBe("mQ k9R elEktRik");
    expect(say("j'ai entendu l'eau, demain")).toBe("Ze AtAdy lo | d@mI");
    expect(say("une montagne et un train")).toBe("yn mQtaN e I tRI");
    expect(say("2 trains")).toBe("d2 tRI");
  });
  it("anglais : e final, th, tion, petits mots", () => {
    const say = (t: string) => sounds(t, 1).join(" ");
    expect(say("time is a machine")).toBe("tajm 6z @ m@Sin");
    expect(say("the station, the light")).toBe("D@ stEjS@n | D@ lajt");
  });
  it("découpe en syllabes, une voyelle chacune, et borne le texte", () => {
    const s = syllables("Bonjour, je suis Oleg Tintamarre", 0);
    expect(s.length).toBe(9);
    expect(s.map((x) => SOUNDS[x.v]).join("")).toBe("Qu@iOEIaa");
    expect(s[1].rest).toBe(true);
    expect(syllables("", 0)).toEqual([]);
    expect(syllables("!!! 漢字", 0)).toEqual([]);
    expect(syllables("la ".repeat(500), 0).length).toBeLessThan(TEXT_MAX / 2);
  });
});

describe("module ROBOT", () => {
  const run = (modules: unknown[], cables: unknown[], text: string, sec: number) => {
    const p = boot();
    const rack = readRack({ modules, cables });
    p.receive(toGraph(rack));
    p.receive({ k: "bank", key: "tr", data: syllables(text, 0) });
    const out = new Float32Array(Math.ceil((SR * sec) / 128) * 128);
    for (let n = 0; n < out.length / 128; n++) {
      const o = [[new Float32Array(128), new Float32Array(128)]];
      p.process([], o);
      out.set(o[0][0], n * 128);
    }
    return out;
  };
  const voice = { id: "r", type: "robot", p: { hold: 1, vib: 0 } };
  const end = { id: "o", type: "out", p: { lvl: 1 } };
  it("garde son texte dans le patch, avec une phrase par défaut", () => {
    const m = readRack({ modules: [voice, { id: "s", type: "robot", p: { text: "salut" } }, { id: "v", type: "vco", p: { text: "x" } }] }).modules;
    expect(m.map((x) => x.text)).toEqual(["Bonjour, je suis Oleg Tintamarre", "salut", undefined]);
  });
  it("parle seul sans câble, borné, et se tait sans texte", () => {
    const x = run([voice, end], [{ from: "r.oout", to: "o.l" }], "la nuit tourne", 2);
    expect(x.every((v) => Number.isFinite(v) && Math.abs(v) < 1.5)).toBe(true);
    expect(Math.sqrt(x.reduce((a, v) => a + v * v, 0) / x.length)).toBeGreaterThan(0.04);
    expect(run([voice, end], [{ from: "r.oout", to: "o.l" }], "", 0.5).every((v) => v === 0)).toBe(true);
  });
  it("chante juste à la hauteur du câble", () => {
    for (const note of [0, 5, 10]) {
      const x = run([voice, end, { id: "l", type: "lfo", p: { rate: 2 } }, { id: "n", type: "ofs", p: { v: note / 12 } }],
        [{ from: "r.oout", to: "o.l" }, { from: "l.osqr", to: "r.trig" }, { from: "n.oout", to: "r.voct" }], "la lune a mal", 4);
      const octave = [...voicePitch(x, SR).f0].filter((f) => f > 0).map((f) => Math.abs(((Math.log2(f / 261.626) - note / 12 + 100.5) % 1) - 0.5) * 1200).sort((a, b) => a - b);
      expect(octave.length).toBeGreaterThan(150);
      expect(octave[octave.length >> 1], String(note)).toBeLessThan(20);
    }
  });
});

describe("ROBOT chante lié et finit ses phrases", () => {
  const text = "la lune a mal";
  const levels = (sing: number[], sec: number) => {
    const p = boot();
    p.receive(toGraph(readRack({
      modules: [{ id: "r", type: "robot", p: { vib: 0 } }, { id: "c", type: "clock", p: { bpm: 120 } }, { id: "g", type: "seq", p: { n: 8, ...Object.fromEntries(sing.map((v, k) => [`s${k + 1}`, v])) } }, { id: "o", type: "out", p: { lvl: 1 } }],
      cables: [{ from: "c.o14", to: "r.trig" }, { from: "c.o14", to: "g.clk" }, { from: "g.ovoct", to: "r.sing" }, { from: "r.oout", to: "o.l" }],
    })));
    p.receive({ k: "bank", key: "tr", data: syllables(text, 0) });
    const out: number[] = [];
    for (let n = 0; n < sec * 100; n++) {
      let e = 0;
      for (let b = 0; b < 3.75; b++) {
        const o = [[new Float32Array(128), new Float32Array(128)]];
        p.process([], o);
        e += o[0][0].reduce((a, v) => a + v * v, 0);
      }
      out.push(Math.sqrt(e / 512));
    }
    return out;
  };
  it("les syllabes se touchent : presque aucun trou à l'intérieur d'une phrase", () => {
    const x = levels([12, 12, 12, 12, 12, 12, 12, 12], 2.3).slice(20);
    const loud = [...x].sort((a, b) => a - b)[Math.floor(x.length * 0.8)];
    expect(x.filter((v) => v < loud * 0.1).length / x.length).toBeLessThan(0.2);
  });
  it("SING retombe en cours de route : la phrase va au bout, puis plus rien", () => {
    expect(syllables(text, 0).length).toBe(4);
    const x = levels([12, 12, 0, 0, 0, 0, 0, 0], 3.9);
    const mean = (a: number, b: number) => x.slice(a * 100, b * 100).reduce((s, v) => s + v, 0) / ((b - a) * 100);
    expect(mean(1.6, 2)).toBeGreaterThan(0.03);
    expect(mean(2.6, 3.3)).toBeLessThan(0.002);
  });
});
