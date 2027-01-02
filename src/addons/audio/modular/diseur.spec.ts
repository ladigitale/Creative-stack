import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { readRack, toGraph } from "./core";
import { type Registry, resample, Speaker, takeOf } from "./diseur";

const SR = 48000;
(globalThis as { currentTime?: number }).currentTime = 0;
/** Trois syllabes voisées à 200 Hz, séparées par des silences. */
const spoken = (sr = 44100) => Float32Array.from({ length: Math.round(1.5 * sr) }, (_, i) => {
  const t = (i / sr) % 0.5;
  if (t < 0.1 || t > 0.4) return 0;
  let v = 0;
  for (let h = 1; h < 9; h++) v += Math.sin((2 * Math.PI * 200 * h * i) / sr) / h;
  return v * 0.25 * Math.min(1, (t - 0.1) * 50, (0.4 - t) * 50);
});
function registry(over: Partial<Registry> = {}) {
  let phase = "idle";
  let said: "accepted" | "declined" | null = null;
  const f = new Set<(s: never) => void>();
  const tell = () => f.forEach((x) => x({} as never));
  const r: Registry = {
    hasModel: () => true,
    model: () => ({ repo: "a/b", revision: "r1", sizeBytes: 260e6 }),
    state: () => ({ phase: phase as never, size: null }),
    subscribe: (_, x) => (f.add(x as never), () => f.delete(x as never)),
    storedConsent: () => said,
    accept: () => void (said = "accepted"),
    decline: () => void ((said = "declined"), (phase = "declined"), tell()),
    ensureLoaded: vi.fn(async () => void ((phase = "ready"), tell())),
    run: vi.fn(async () => [{ audio: spoken(), sampling_rate: 44100 }]),
    ...over,
  };
  return { r, shared: { getHuggingFaceRegistry: () => r, onHuggingFaceConfig: () => () => undefined } };
}
const ac = { sampleRate: SR } as BaseAudioContext;

describe("voix générée", () => {
  it("rien ne se charge sans accord, et le refus est retenu", () => {
    const { r, shared } = registry();
    const s = new Speaker("voix", () => undefined, shared);
    expect(s.state(true)).toEqual({ phase: "ask", percent: 0, mb: 260, wanted: true, busy: false });
    s.wake();
    expect(r.ensureLoaded).not.toHaveBeenCalled();
    s.decline();
    s.wake();
    expect(s.state(true).phase).toBe("no");
    expect(r.ensureLoaded).not.toHaveBeenCalled();
  });

  it("sans modèle dans la page, la voix est absente", () => {
    expect(new Speaker("voix", () => undefined, undefined).state(true).phase).toBe("off");
  });

  it("acceptée, elle dit le texte dans sa langue, une seule fois par phrase", async () => {
    const { r, shared } = registry();
    const s = new Speaker("voix", () => undefined, shared);
    s.accept();
    await Promise.resolve();
    expect(s.ready).toBe(true);
    const t = await s.sung("la mer <b>", false, 6, ac);
    await s.sung("la mer <b>", false, 6, ac);
    expect(r.run).toHaveBeenCalledTimes(1);
    const [{ inputs, call }] = (r.run as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(inputs).toEqual(["<fr>la mer  b.</fr>"]);
    expect(call.speaker_embeddings).toBe("https://huggingface.co/a/b/resolve/r1/voices/M1.bin");
    expect(t.notes!.length / 5).toBe(3);
    expect(t.mid).toBeGreaterThan(190);
    expect(t.mid).toBeLessThan(210);
  });

  it("une voix muette ou illisible est refusée : le repli reste", () => {
    expect(() => takeOf(new Float32Array(44100), 44100, SR, "", "")).toThrow();
    expect(() => takeOf(new Float32Array(44100).fill(NaN), 44100, SR, "", "")).toThrow();
  });

  it("change de cadence sans changer la durée ni la hauteur", () => {
    const x = resample(Float32Array.from({ length: 4410 }, (_, i) => Math.sin((2 * Math.PI * 441 * i) / 44100)), 44100, 48000);
    expect(x.length).toBe(4800);
    expect(x[1200]).toBeCloseTo(Math.sin((2 * Math.PI * 441 * 1200) / 48000), 3);
  });
});

describe("ROBOT : la voix générée prend sa place, puis la rend", () => {
  type Proc = { receive(d: unknown): void; process(i: unknown[], o: Float32Array[][]): boolean };
  const src = readFileSync(resolve(process.cwd(), "src/addons/audio/worklet/processors.js"), "utf8");
  const play = (voix: number) => {
    let P: unknown;
    new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", src)(class { port = { onmessage: null, postMessage() {} }; }, (n: string, c: unknown) => n === "cs-modular" && (P = c), SR);
    const p = new (P as new () => Proc)();
    p.receive(toGraph(readRack({
      playing: true,
      modules: [{ id: "1", type: "clock", p: { bpm: 120 } }, { id: "2", type: "robot", p: { text: "la mer", vib: 0, voix } }, { id: "3", type: "out", p: { lvl: 1 } }, { id: "4", type: "dc", p: { v: 1 } }, { id: "5", type: "att", p: { amt: -5 / 12 } }],
      cables: [{ from: "1.o14", to: "2.trig" }, { from: "4.oout", to: "5.in" }, { from: "5.oout", to: "2.voct" }, { from: "2.oout", to: "3.l" }],
    })));
    return (sec: number) => {
      const x = new Float32Array(sec * SR);
      for (let b = 0; (b + 1) * 128 <= x.length; b++) {
        const o = [new Float32Array(128), new Float32Array(128)];
        p.process([], [o]);
        x.set(o[0], b * 128);
      }
      return { x, p };
    };
  };
  const loud = (x: Float32Array) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);

  it("chante la phrase reçue, sans valeur folle, et se retire quand on l'ôte", () => {
    const run = play(3);
    const t = takeOf(spoken(), 44100, SR, "", "");
    run(1).p.receive({ k: "bank", key: "v2", ...t });
    const { x, p } = run(2);
    expect(x.every(Number.isFinite)).toBe(true);
    expect(loud(x)).toBeGreaterThan(0.01);
    p.receive({ k: "bank", key: "v2" });
    expect(run(1).x.every(Number.isFinite)).toBe(true);
  });

  it("VOIX sur Robot : la phrase générée est ignorée", () => {
    const run = play(0);
    run(0.1).p.receive({ k: "bank", key: "v2", data: new Float32Array(9).fill(NaN), notes: new Float32Array(5).fill(NaN), f0: new Float32Array(1), hop: 1, mid: 1 });
    expect(run(1).x.every(Number.isFinite)).toBe(true);
  });
});
