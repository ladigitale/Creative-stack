import { afterEach, describe, expect, it, vi } from "vitest";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { Rng } from "../../shared/rng";

const SR = 44100;
const sounds = new Map<string, Float32Array>();
vi.mock("../../shared/audio/samples", async (real) => ({
  ...(await real<object>()),
  loadSample: async (url: string) => {
    const x = sounds.get(url);
    if (!x) throw new Error("absent");
    return { length: x.length, numberOfChannels: 1, sampleRate: SR, duration: x.length / SR, getChannelData: () => x };
  },
}));
import "./index";
import { readSources, type SonicAudioDescribe, type SoundRow } from "./describe";
import { describeSound, sliceSound } from "./analysis/describe";

const tone = (hz: number, s = 0.4, g = 0.5) => Float32Array.from({ length: Math.round(s * SR) }, (_, i) => g * Math.sin((2 * Math.PI * hz * i) / SR) * Math.exp(-i / SR / 0.15));
const hiss = (s = 0.4) => { const r = new Rng(2); return Float32Array.from({ length: Math.round(s * SR) }, () => r.range(-0.4, 0.4)); };
const join = (...p: Float32Array[]) => { const o = new Float32Array(p.reduce((s, x) => s + x.length, 0)); let at = 0; for (const x of p) { o.set(x, at); at += x.length; } return o; };
const gap = (s: number) => new Float32Array(Math.round(s * SR));

describe("décrire un son", () => {
  const all = (x: Float32Array) => describeSound(x, SR, { start: 0, end: x.length / SR })!;
  it("hauteur, brillance, souffle", () => {
    const low = all(tone(220)), high = all(tone(1760)), noise = all(hiss());
    expect(low.pitch).toBeCloseTo(57, 0);
    expect(high.brightness).toBeGreaterThan(low.brightness + 0.2);
    expect(noise.noise).toBeGreaterThan(0.8);
    expect(low.noise).toBeLessThan(0.2);
    expect(noise.pitch).toBeNull();
    expect(low.timbre).toHaveLength(12);
    expect(all(gap(0.2))).toBeNull();
  });

  it("le timbre ne dépend presque pas du volume", () => {
    const d = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
    const a = all(hiss()), quiet = all(hiss().map((v) => v * 0.3));
    expect(d(a.timbre, quiet.timbre)).toBeLessThan(d(a.timbre, all(tone(220)).timbre) / 20);
  });

  it("découpe aux attaques, au silence, ou régulièrement", () => {
    const x = join(gap(0.2), tone(300), gap(0.2), hiss(0.2), gap(0.3), tone(900));
    const s = sliceSound(x, SR, { mode: "onset", seconds: 1, threshold: 1.5 });
    expect(s).toHaveLength(3);
    [0.2, 0.8, 1.3].forEach((t, i) => expect(Math.abs(s[i].start - t)).toBeLessThan(0.03));
    expect(s[1].end).toBeLessThan(1.1);
    expect(sliceSound(hiss(1), SR, { mode: "fixed", seconds: 0.25, threshold: 1 })).toHaveLength(4);
    expect(sliceSound(x, SR, { mode: "none", seconds: 1, threshold: 1 })).toEqual([{ start: 0, end: x.length / SR }]);
    expect(sliceSound(new Float32Array(0), SR, { mode: "onset", seconds: 1, threshold: 1 })).toEqual([]);
  });
});

describe("sonic-audio-describe", () => {
  afterEach(() => { document.body.innerHTML = ""; });
  const get = <T,>(p: string) => (dp(p) as unknown as { get(): T }).get();
  const until = async (ok: () => boolean) => { for (let i = 0; i < 300 && !ok(); i++) await new Promise((r) => setTimeout(r, 10)); expect(ok()).toBe(true); };

  it("lit adresse, média, liste et objet nommé", () => {
    expect(readSources("https://a.fr/x/caisse%20claire.wav?v=1")).toEqual([{ url: "https://a.fr/x/caisse%20claire.wav?v=1", name: "caisse claire" }]);
    expect(readSources([{ url: "blob:1", name: "voix.mp3" }, null, 3])).toEqual([{ url: "blob:1", name: "voix" }]);
    expect(readSources({ kick: "/k.wav", snare: { url: "/s.wav" }, n: 2 }).map((s) => s.name)).toEqual(["kick", "snare"]);
  });

  it("ajoute, découpe, retire, et donne les morceaux au sampler", async () => {
    sounds.set("/a.wav", join(tone(300), gap(0.2), hiss(0.2), gap(0.2)));
    sounds.set("/b.wav", tone(500));
    set("d1", { url: "/a.wav" });
    const el = document.createElement("sonic-audio-describe") as SonicAudioDescribe;
    for (const [k, v] of Object.entries({ source: "d1, d2", add: "", slice: "onset", control: "d1c", "out-data-provider": "d1o", "samples-provider": "d1p", "state-provider": "d1s" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await until(() => el.getState().status === "done");
    expect(get<SoundRow[]>("d1o").map((r) => r.id)).toEqual(["a 1", "a 2"]);
    expect(get<Record<string, { url: string }>>("d1p")["a 2"].url).toBe("/a.wav");
    set("d2", { url: "/b.wav", name: "b.wav" });
    await until(() => el.getState().count === 3 && el.getState().status === "done");
    set("d2", { url: "/absent.wav" });
    await until(() => el.getState().status === "done" && !!el.getState().error);
    expect(el.getState()).toMatchObject({ count: 3, files: 3 });
    set("d1c", { undo: 0, slice: "onset" });
    set("d1c", { undo: 2, slice: "onset" });
    await until(() => el.getState().status === "done" && el.getState().files === 2);
    set("d1c", { undo: 2, slice: "none" });
    await until(() => el.getState().status === "done" && el.getState().count === 2);
    el.clear();
    await until(() => el.getState().status === "empty");
    expect(get<unknown[]>("d1o")).toEqual([]);
  });
});
