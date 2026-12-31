import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { KINDS, PHRASE, loadTake, prepare, sungKey, takeKey, voiceNotes, voicePitch } from "./bank";
import { TAKEN } from "./takes";
import { readRack, toGraph } from "./core";

const SR = 48000;
/** Clics toutes les 0,5 s sur un fond faible, 20 s, avec un grave constant. */
const clicks = Float32Array.from({ length: SR * 20 }, (_, i) => {
  const t = (i % (SR / 2)) / SR;
  return 0.3 + 0.002 * Math.sin(i) + 0.1 * Math.exp(-t * 40) * Math.sin(2 * Math.PI * 900 * t);
});

type Mod = { y: Float64Array };
type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean; byId: Map<string, Mod> };
function boot(): new () => Proc {
  const reg: Record<string, unknown> = {};
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", "currentTime", src)(
    class { port = { postMessage() {}, onmessage: null }; }, (n: string, c: unknown) => (reg[n] = c), SR, 0);
  return reg["cs-modular"] as new () => Proc;
}

describe("sons du dehors", () => {
  it("garde douze secondes, sans grave, à niveau égal, et trouve les attaques", () => {
    const { data, cuts } = prepare([clicks], SR);
    expect(data.length / SR).toBeCloseTo(12, 0);
    expect(data.reduce((s, v) => s + v, 0) / data.length).toBeLessThan(0.01);
    const top = data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    expect(top).toBeGreaterThan(0.15);
    expect(top).toBeLessThan(3);
    expect(cuts.length).toBeGreaterThan(18);
    for (let i = 2; i < cuts.length; i++) expect((cuts[i] - cuts[i - 1]) / SR).toBeCloseTo(0.5, 1);
  });

  it("supporte un silence et un son très court", () => {
    expect(prepare([new Float32Array(SR)], SR).data.every((v) => v === 0)).toBe(true);
    expect(prepare([new Float32Array(100)], SR).data.length).toBe(0);
    expect(prepare([], SR).data.length).toBe(0);
  });

  it("un passage choisi est pris depuis son début, sans recherche", () => {
    const late = new Float32Array(SR * 20);
    late.set(clicks.subarray(SR * 14), SR * 14);
    expect(prepare([late], SR, true).cuts.every((c) => c / SR < 12)).toBe(true);
    expect(prepare([late], SR, true).data.length / SR).toBeCloseTo(12, 0);
    // chaque discours a son octet de départ et sa taille
    for (const [, , , from, size, start, end] of TAKEN[12]) {
      expect(from).toBeGreaterThanOrEqual(0);
      expect(end! - start!).toBeGreaterThan(3);
      expect(end! - start!).toBeLessThanOrEqual(PHRASE);
      expect(size).toBeGreaterThan(40_000);
      expect(from! + size!).toBeLessThan(1_500_000);
    }
  });

  it("une phrase est gardée entière, de sa borne de début à sa borne de fin", () => {
    const { data, cuts } = prepare([clicks], SR, [2.3, 17.4]);
    expect(data.length / SR).toBeCloseTo(15.1, 1);
    expect(cuts[0]).toBe(0);
    expect(prepare([clicks], SR, [18, 40]).data.length / SR).toBeCloseTo(2, 1);
  });

  it("LEN très court sans TRIG : un oscillateur juste et à niveau égal", () => {
    // un cycle de 200 Hz répété : la boucle de 4 ms (250 Hz) impose sa propre hauteur
    const data = Float32Array.from({ length: SR * 2 }, (_, i) => 0.05 * Math.sin((i * 200 * 2 * Math.PI) / SR));
    const g = toGraph(
      readRack({
        modules: [{ id: "1", type: "ofs", p: { v: 7 / 12 } }, { id: "2", type: "smp", p: { kind: 0, n: 0, len: 0.004 } }, { id: "3", type: "out", p: { lvl: 1 } }],
        cables: [{ from: "1.oout", to: "2.voct" }, { from: "2.oout", to: "3.l" }],
        playing: true,
      }),
    );
    const p = new (boot())();
    p.receive(g);
    p.receive({ k: "bank", key: 0, data, cuts: Float32Array.from([0]) });
    const y: number[] = [];
    for (let b = 0; b < 250; b++) {
      const L = [new Float32Array(128), new Float32Array(128)];
      p.process([], [L]);
      if (b >= 100) y.push(...L[0]);
    }
    const T = SR / (250 * 2 ** (7 / 12));
    let same = 0;
    let all = 0;
    for (let i = 0; i < 4000; i++) {
      const x = i + T * 16;
      const j = x | 0;
      same += y[i] * (y[j] + (y[j + 1] - y[j]) * (x - j));
      all += y[i] * y[i];
    }
    expect(same / all).toBeGreaterThan(0.95);
    expect(Math.sqrt(all / 4000)).toBeGreaterThan(0.08);
  });

  it("les trois modules jouent la prise reçue, et se taisent sans elle", () => {
    const P = boot();
    const kinds: [string, string][] = [["smp", "trig"], ["cloud", "pos"], ["scrat", "move"]];
    for (const [type, jack] of kinds) {
      const run = (send: boolean): number => {
        const p = new P();
        p.receive(toGraph(readRack({
          playing: true,
          modules: [{ id: "1", type: "lfo", p: { rate: 3 } }, { id: "2", type, p: { kind: 2, n: 7 } }, { id: "3", type: "out", p: {} }],
          cables: [{ from: type === "smp" ? "1.osqr" : "1.osin", to: `2.${jack}` }, { from: `2.${type === "cloud" ? "ol" : "oout"}`, to: "3.l" }],
        })));
        if (send) p.receive({ k: "bank", key: takeKey(2, 7), ...prepare([clicks], SR) });
        let e = 0;
        for (let b = 0; b < 375; b++) {
          const o = [new Float32Array(128), new Float32Array(128)];
          p.process([], [o]);
          for (const v of o[0]) {
            expect(Number.isFinite(v)).toBe(true);
            e = Math.max(e, Math.abs(v));
          }
        }
        return e;
      };
      expect(run(false), type).toBe(0);
      expect(run(true), type).toBeGreaterThan(0.02);
    }
  });

  it("prend la liste vérifiée d'un seul téléchargement, sinon cherche, et retombe sur la liste", async () => {
    let asked: string[] = [];
    let files = [{ name: "gros.mp3", size: "900" }, { name: "d/pe tit.mp3", size: "20" }];
    vi.stubGlobal("fetch", async (u: string) => {
      asked.push(String(u));
      if (u.includes("advancedsearch")) return Response.json({ response: { numFound: 500, docs: [{ identifier: "x", title: "T", creator: "Q" }] } });
      if (u.includes("/metadata/")) return Response.json({ files });
      return new Response(new Uint8Array(2000));
    });
    const ac = { decodeAudioData: async () => ({ numberOfChannels: 1, sampleRate: SR, getChannelData: () => clicks }) } as unknown as BaseAudioContext;
    const t = await loadTake(1, 3, ac);
    expect(t.title).toBe(TAKEN[1][3][2]);
    expect(asked).toHaveLength(1);
    expect(await loadTake(1, 3, ac)).toBe(t);
    asked = [];
    expect(await loadTake(1, 950, ac)).toMatchObject({ title: "T", by: "Q" });
    expect(asked.at(-1)).toBe("https://archive.org/cors/x/d/pe%20tit.mp3");
    files = [];
    expect((await loadTake(1, 951, ac)).title).toBe(TAKEN[1][951 % TAKEN[1].length][2]);
    vi.unstubAllGlobals();
  });

  it("chaque famille a sa liste", () => {
    expect(TAKEN).toHaveLength(KINDS.length);
    for (const l of TAKEN) expect(l.length).toBeGreaterThan(12);
  });

  it("les recherches ne visent que le domaine public", () => {
    for (const [name, q] of KINDS) expect(q, name).toContain("licenseurl:*publicdomain*");
  });
});

/** Une voix de synthèse : dix syllabes, un souffle puis une voyelle dont la hauteur bouge comme en parlant. */
function spoken(): { data: Float32Array; cuts: Float32Array } {
  const data = new Float32Array(SR * 3);
  const cuts = Float32Array.from({ length: 10 }, (_, k) => k * SR * 0.3);
  let ph = 0;
  let a = 0;
  let b = 0;
  for (let i = 0; i < data.length; i++) {
    const s = (i / SR) % 0.3;
    const f = 118 + 22 * Math.sin(i / 9000) - 40 * s;
    ph += f / SR;
    const pulse = ph >= 1 ? 1 : 0;
    if (ph >= 1) ph -= 1;
    const x = s < 0.04 ? (((i * 7919) % 1000) / 1000 - 0.5) * 0.12 : s < 0.25 ? pulse : 0;
    const y = x + 1.9 * a - 0.93 * b;
    b = a;
    a = y;
    data[i] = y * 0.1;
  }
  return { data, cuts };
}

describe("faire chanter une voix parlée", () => {
  const take = spoken();
  const heard = voicePitch(take.data, SR);
  it("suit la hauteur de la voix et reconnaît les souffles", () => {
    const at = (s: number) => heard.f0[Math.round((s * SR) / heard.hop)];
    for (const s of [0.15, 0.75, 1.35, 2.25]) expect(Math.abs(at(s) / (118 + 22 * Math.sin((s * SR) / 9000) - 40 * (s % 0.3)) - 1), String(s)).toBeLessThan(0.04);
    expect(at(0.28)).toBe(0);
    expect(heard.mid).toBeGreaterThan(85);
    expect(heard.mid).toBeLessThan(145);
  });
  it("chaque coup chante la syllabe suivante, juste, à la hauteur du câble, repliée dans la voix", () => {
    for (const note of [0, 4, 7, 14]) {
      const p = new (boot())();
      p.receive(toGraph(readRack({
        modules: [{ id: "1", type: "lfo", p: { rate: 2 } }, { id: "4", type: "ofs", p: { v: note / 12 } }, { id: "2", type: "chant", p: { kind: 12, n: 0, tune: 1, hold: 1, vib: 0 } }, { id: "3", type: "out", p: { lvl: 1 } }],
        cables: [{ from: "1.osqr", to: "2.trig" }, { from: "4.oout", to: "2.voct" }, { from: "2.oout", to: "3.l" }],
      })));
      p.receive({ k: "bank", key: sungKey(12, 0), ...take, ...heard, notes: voiceNotes(take.data, take.cuts, heard, SR) });
      const out: number[] = [];
      for (let n = 0; n < (SR * 4) / 128; n++) {
        const o = [[new Float32Array(128), new Float32Array(128)]];
        p.process([], o);
        out.push(...o[0][0]);
      }
      const sung = voicePitch(Float32Array.from(out), SR);
      const cents = [...sung.f0].slice(Math.round(SR / sung.hop)).filter((f) => f > 0).map((f) => {
        const x = Math.log2(f / 261.626) - note / 12;
        return Math.abs(x - Math.round(x)) * 1200;
      }).sort((a, b) => a - b);
      expect(cents.length, String(note)).toBeGreaterThan(180);
      expect(cents[cents.length >> 1], String(note)).toBeLessThan(18);
      expect(cents[Math.floor(cents.length * 0.8)], String(note)).toBeLessThan(45);
      const top = out.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
      expect(top).toBeLessThan(1.6);
      expect(top).toBeGreaterThan(0.2);
    }
  });
});
