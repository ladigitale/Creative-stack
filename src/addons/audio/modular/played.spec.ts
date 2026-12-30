import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { readRack, toGraph } from "./core";
import { click, PLAYED, playedKey } from "./played";

const SR = 48000;
// heure du processeur audio (globale dans un AudioWorklet)
(globalThis as { currentTime?: number }).currentTime = 0;
type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean };
function boot(): new () => Proc {
  let P: unknown;
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", src)(class { port = { onmessage: null, postMessage() {} }; }, (n: string, c: unknown) => n === "cs-modular" && (P = c), SR);
  return P as new () => Proc;
}
/** Deux prises : un la 3 à 220 Hz et un la 4 à 440 Hz. */
const bank = () => {
  const n = SR;
  const data = Float32Array.from({ length: 2 * n }, (_, i) => 0.8 * Math.sin((i * (i < n ? 220 : 440) * 2 * Math.PI) / SR));
  return { k: "bank", key: playedKey(12), data, cuts: Float32Array.from([0, n, -3 / 12, 1, n, n, 9 / 12, 1]) };
};
function run(volt: number, plugged: boolean, semi = 0): Float32Array {
  const p = new (boot())();
  p.receive(toGraph(readRack({
    playing: true,
    modules: [{ id: "1", type: "lfo", p: { rate: 0.5 } }, { id: "2", type: "dc", p: { v: 1 } }, { id: "5", type: "att", p: { amt: volt } }, { id: "3", type: "play", p: { inst: 12, human: 0, vel: 1, semi } }, { id: "4", type: "out", p: { lvl: 1 } }],
    cables: [{ from: "1.osqr", to: "3.trig" }, { from: "2.oout", to: "5.in" }, ...(plugged ? [{ from: "5.oout", to: "3.voct" }] : []), { from: "3.oout", to: "4.l" }],
  })));
  p.receive(bank());
  const out = new Float32Array(3 * SR);
  for (let b = 0; b * 128 < 3 * SR; b++) {
    const o = [new Float32Array(128), new Float32Array(128)];
    p.process([], [o]);
    out.set(o[0].subarray(0, Math.min(128, 3 * SR - b * 128)), b * 128);
  }
  return out;
}
/** Hauteur : passages par zéro d'une demi-seconde, à la deuxième frappe. */
const hertz = (x: Float32Array) => {
  let n = 0;
  for (let i = Math.round(2.1 * SR); i < 2.6 * SR; i++) if (x[i - 1] <= 0 && x[i] > 0) n++;
  return n * 2;
};

describe("JOUÉ : instruments enregistrés", () => {
  it("la note demandée est juste, quelle que soit la prise choisie", () => {
    for (const semis of [-6, -3, 0, 4, 9, 14]) expect(hertz(run(semis / 12, true)) / (261.626 * 2 ** (semis / 12))).toBeCloseTo(1, 1);
    // TUNE transpose et compte dans le choix de la prise
    expect(hertz(run(9 / 12, true, -12))).toBeGreaterThan(215);
    expect(hertz(run(9 / 12, true, -12))).toBeLessThan(225);
  });

  it("sans note, la prise se joue telle quelle", () => {
    // la prise est tirée au hasard : une seule mesure pour les deux comparaisons
    const f = hertz(run(0, false));
    expect([220, 440].some((g) => Math.abs(f - g) < 6)).toBe(true);
  });

  it("chaque instrument a ses prises, dans l'ordre et sans chevauchement", () => {
    for (const [name, , drum, zones] of PLAYED) {
      expect(zones.length, name).toBeGreaterThan(0);
      zones.forEach(([at, len, root, force], i) => {
        expect(len).toBeGreaterThan(0.05);
        expect(force).toBeGreaterThan(0);
        expect(force).toBeLessThanOrEqual(1);
        if (drum) expect(root).toBe(60);
        if (i) expect(at).toBeGreaterThanOrEqual(zones[i - 1][0] + zones[i - 1][1]);
      });
    }
  });

  it("une note accordée s'éteint d'elle-même, même si la prise tient", () => {
    const x = run(0, true);
    const loud = (a: number) => Math.max(...x.subarray(Math.round(a * SR), Math.round((a + 0.05) * SR)).map(Math.abs));
    expect(loud(2.05)).toBeGreaterThan(0.1);
    expect(loud(2.65) / loud(2.05)).toBeLessThan(0.08);
  });

  it("retrouve le déclic, donc le décalage du décodeur", () => {
    const x = new Float32Array(SR);
    x[1234] = 0.9;
    x[9000] = 1;
    expect(click(x, SR)).toBe(1234);
  });
});
