import { describe, expect, it } from "vitest";
import { holdParam, rampParam } from "./params";
import { buildModule } from "../../addons/audio/patch/nodes";
import type { CompiledModule } from "../../addons/audio/patch/compile";

/** AudioParam qui suit la spécification Web Audio (setValue, rampe linéaire, cancel, cancelAndHold). */
class TimelineParam {
  events: { type: "set" | "ramp"; v: number; t: number }[] = [];
  constructor(private initial = 0, hold = true) {
    if (!hold) (this as { cancelAndHoldAtTime?: unknown }).cancelAndHoldAtTime = undefined;
  }
  get value() {
    return this.at(0);
  }
  set value(v: number) {
    this.initial = v;
  }
  at(x: number): number {
    let prev = { t: 0, v: this.initial };
    for (const e of this.events) {
      if (e.t <= x) {
        prev = { t: e.t, v: e.v };
        continue;
      }
      if (e.type === "ramp") return prev.v + ((e.v - prev.v) * (x - prev.t)) / (e.t - prev.t);
      return prev.v;
    }
    return prev.v;
  }
  private add(type: "set" | "ramp", v: number, t: number) {
    this.events.push({ type, v, t });
    this.events.sort((a, b) => a.t - b.t);
    return this;
  }
  setValueAtTime(v: number, t: number) {
    return this.add("set", v, t);
  }
  linearRampToValueAtTime(v: number, t: number) {
    return this.add("ramp", v, t);
  }
  cancelScheduledValues(t: number) {
    this.events = this.events.filter((e) => e.t < t);
    return this;
  }
  cancelAndHoldAtTime(t: number) {
    const v = this.at(t);
    const next = this.events.find((e) => e.t > t);
    this.cancelScheduledValues(t);
    return this.add(next?.type === "ramp" ? "ramp" : "set", v, t);
  }
}

/** Plus grand écart entre deux échantillons consécutifs (1 ms) sur [0, end]. */
const maxJump = (p: TimelineParam, end: number) => {
  let j = 0;
  for (let x = 0.001; x <= end; x += 0.001) j = Math.max(j, Math.abs(p.at(x) - p.at(x - 0.001)));
  return j;
};

function envelope(a: number, d: number, s: number, r: number) {
  const offset = new TimelineParam();
  const ac = { createConstantSource: () => ({ offset, connect() {}, start() {}, stop() {} }) } as unknown as BaseAudioContext;
  const mod = { name: "aenv", type: "sonic-env", kind: "control", scope: "voice", voice: 0, inputs: [], levels: [], params: { a, d, s, r }, active: 1 } as unknown as CompiledModule;
  return { built: buildModule(ac, mod, { bpm: 120 }), offset };
}

describe("enveloppe : relâchement programmé à l'avance", () => {
  for (const [phase, at] of [["attaque", 0.101], ["décroissance", 0.328], ["maintien", 0.9]] as const) {
    it(`fin de note pendant la ${phase} : la courbe continue, sans saut`, () => {
      const { built, offset } = envelope(0.002, 0.35, phase === "maintien" ? 0.4 : 0, 0.2);
      built.trigger!(0.1);
      const before = offset.at(at - 0.0005);
      built.release!(at);
      expect(Math.abs(offset.at(at - 0.0005) - before)).toBeLessThan(1e-9);
      expect(maxJump(offset, at + 0.4)).toBeLessThan(0.51); // l'attaque de 2 ms monte de 0,5 par ms
      expect(offset.at(at + 0.21)).toBe(0);
    });
  }
  it("la décroissance n'est plus remplacée par un plateau", () => {
    const { built, offset } = envelope(0.002, 0.35, 0, 0.2);
    built.trigger!(0.1);
    built.release!(0.328);
    expect(offset.at(0.2)).toBeCloseTo(1 - (0.2 - 0.102) / 0.35, 3);
    expect(maxJump(offset, 0.6)).toBeLessThan(0.51);
    let after = 0;
    for (let x = 0.103; x <= 0.6; x += 0.001) after = Math.max(after, Math.abs(offset.at(x) - offset.at(x - 0.001)));
    expect(after).toBeLessThan(0.01);
  });
});

describe("rampParam / holdParam", () => {
  it("part de la valeur au temps t, même pendant une rampe programmée", () => {
    const p = new TimelineParam(1);
    p.setValueAtTime(1, 0);
    p.linearRampToValueAtTime(0, 1);
    rampParam(p as unknown as AudioParam, 0, 0.5, 0.01);
    expect(p.at(0.499)).toBeCloseTo(0.501, 3);
    expect(p.at(0.5)).toBeCloseTo(0.5, 3);
    expect(p.at(0.511)).toBe(0);
  });
  it("repli sans cancelAndHoldAtTime", () => {
    const p = new TimelineParam(0.3, false);
    holdParam(p as unknown as AudioParam, 0.2);
    expect(p.at(0.25)).toBeCloseTo(0.3, 6);
  });
});
