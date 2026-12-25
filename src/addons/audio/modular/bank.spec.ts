import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { KINDS, loadTake, prepare, takeKey } from "./bank";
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
    for (const [, , , from, size] of TAKEN[12]) {
      expect(from).toBeGreaterThan(0);
      expect(size).toBeGreaterThan(40_000);
      expect(from! + size!).toBeLessThan(1_200_000);
    }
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
