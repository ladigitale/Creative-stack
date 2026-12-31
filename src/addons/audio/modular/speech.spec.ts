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
  const voice = { id: "r", type: "robot", p: { hold: 1 } };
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
