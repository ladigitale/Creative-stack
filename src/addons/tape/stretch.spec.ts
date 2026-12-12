import { describe, expect, it } from "vitest";
import "./index";
import { flag, readStretchSettings, stretchParams, type SonicStretch } from "./stretch";

describe("sonic-stretch", () => {
  it("est enregistré et expose un état initial", () => {
    const el = document.createElement("sonic-stretch") as SonicStretch;
    expect(el.getState()).toMatchObject({ status: "idle", mode: null, playing: false, settings: { rate: 1, semitones: 0, formant: false } });
  });

  it("readStretchSettings : réglages reconnus et bornés, le reste ignoré", () => {
    expect(readStretchSettings({ rate: 20, semitones: -50, formant: true, loop: true, loopStart: -1, loopEnd: "4", gain: 9, play: true })).toEqual({
      rate: 8, semitones: -36, formant: true, loop: true, loopStart: 0, loopEnd: 4, gain: 4,
    });
    expect(readStretchSettings({ rate: "vite", formant: "oui" })).toEqual({});
  });

  it("valeurs écrites par un bouton : chaînes et tableau à un élément", () => {
    expect(flag("true")).toBe(true);
    expect(flag(["false"])).toBe(false);
    expect(flag(["true", "false"])).toBeUndefined();
    expect(flag("oui")).toBeUndefined();
    expect(readStretchSettings({ rate: ["0.5"], formant: "true", loop: ["1"] })).toEqual({ rate: 0.5, formant: true, loop: true });
  });

  it("stretchParams : boucle bornée au son, désactivée sans loop", () => {
    const base = { rate: 0.5, semitones: 3, formant: true, loop: true, loopStart: 2, loopEnd: 0, gain: 1 };
    expect(stretchParams(base, 10)).toEqual({ rate: 0.5, semitones: 3, formantCompensation: true, loopStart: 2, loopEnd: 10 });
    expect(stretchParams({ ...base, loopEnd: 50 }, 10)).toMatchObject({ loopStart: 2, loopEnd: 10 });
    expect(stretchParams({ ...base, loop: false }, 10)).toMatchObject({ loopStart: 0, loopEnd: 0 });
  });

  it("control : réglages et commandes envoyés au nœud, commandes seulement quand elles changent", async () => {
    const el = document.createElement("sonic-stretch") as SonicStretch;
    el.setAttribute("control", "stC");
    el.setAttribute("out-data-provider", "stS");
    document.body.append(el);
    await el.updateComplete;
    const calls: Record<string, unknown>[] = [];
    const node = { schedule: async (o: Record<string, unknown>) => void calls.push(o) };
    const buf = { duration: 10 } as AudioBuffer;
    Object.assign(el as unknown as Record<string, unknown>, { node, buffer: buf, loaded: buf, state: { status: "ready", error: null, duration: 10 } });
    const { set, get } = await import("@supersoniks/concorde/core/utils/PublisherProxy");

    set("stC", { rate: 0.5, semitones: -12, play: true });
    expect(calls.find((c) => c.active === true)).toMatchObject({ active: true, input: 0, rate: 0.5, semitones: -12 });
    expect(get("stS")).toMatchObject({ playing: true, settings: { rate: 0.5, semitones: -12 } });

    calls.length = 0;
    set("stC", { rate: 0.75, semitones: -12, play: true });
    expect(calls).toEqual([{ rate: 0.75, semitones: -12, formantCompensation: false, loopStart: 0, loopEnd: 0 }]);

    calls.length = 0;
    set("stC", { rate: 0.75, semitones: -12, play: true, position: 0.5 });
    expect(calls).toEqual([{ input: 5 }]);
    expect(el.getState().position).toBeCloseTo(0.5);

    calls.length = 0;
    set("stC", { rate: 0.75, semitones: -12, play: false, position: 0.5 });
    expect(calls).toEqual([{ active: false }]);
    expect(el.getState().playing).toBe(false);
    Object.assign(el as unknown as Record<string, unknown>, { node: null });
    el.remove();
  });

  it("fin du son sans boucle : la lecture s'arrête, rejouer repart du début", () => {
    const el = document.createElement("sonic-stretch") as SonicStretch;
    const calls: Record<string, unknown>[] = [];
    const node = { schedule: async (o: Record<string, unknown>) => void calls.push(o) };
    const buf = { duration: 4 } as AudioBuffer;
    Object.assign(el as unknown as Record<string, unknown>, { node, buffer: buf, loaded: buf, state: { status: "ready", error: null, duration: 4 } });
    el.play();
    (el as unknown as { onTime(t: number): void }).onTime(4.2);
    expect(el.getState()).toMatchObject({ playing: false, time: 4, position: 1 });
    expect(calls.at(-1)).toEqual({ active: false });
    el.play();
    expect(calls.at(-1)).toMatchObject({ active: true, input: 0 });
  });

  it("source refusée : erreur lisible", async () => {
    const el = document.createElement("sonic-stretch") as SonicStretch;
    el.setAttribute("source", "javascript:alert(1)");
    document.body.append(el);
    await new Promise((r) => setTimeout(r, 20));
    expect(el.getState().status).toBe("error");
    el.remove();
  });
});
