import { describe, expect, it } from "vitest";
import { arpAt, isPhrase, playSynth } from "./synth";
import { validateSoundBank } from "./bank";
import { FakeAudioContext } from "./fake-audio";

function resolve(def: unknown) {
  const { bank, errors } = validateSoundBank({ sfx: { s: def } });
  expect(errors).toEqual([]);
  return bank.sfx.s;
}

describe("arpège en phrase", () => {
  it("une suite de nombres reste une boucle", () => {
    expect(isPhrase([0, 4, 7])).toBe(false);
    expect(arpAt([0, 4, 7], 4)).toBe(4);
  });

  it("null et \"-\" font une phrase jouée une fois, muette au-delà", () => {
    const arp = [0, "-", null, 5] as const;
    expect(isPhrase(arp)).toBe(true);
    expect(arpAt(arp, 1)).toBe("-");
    expect(arpAt(arp, 2)).toBe(null);
    expect(arpAt(arp, 9)).toBe(null);
  });

  it("la banque accepte silences et tenues", () => {
    const def = resolve({ freq: 440, arp: [0, "-", null, 0], arpRate: 0.1, dur: 0.4 });
    expect(def.arp).toEqual([0, "-", null, 0]);
    const bad = validateSoundBank({ sfx: { s: { arp: [0, "x"] } } });
    expect(bad.errors.length).toBeGreaterThan(0);
  });

  it("deux notes identiques sont relancées, la tenue ne l'est pas, le silence coupe", () => {
    const ac = new FakeAudioContext();
    const def = resolve({ wave: "square", freq: 440, arp: [0, "-", 0, null, 7], arpRate: 0.1, dur: 0.5, release: 0.05 });
    playSynth(ac as unknown as BaseAudioContext, ac.destination as AudioNode, def, { time: 0 });
    const art = ac.gains[ac.gains.length - 1].gain.events;
    const zeros = art.filter(([, v]) => v === 0).map(([, , t]) => +t.toFixed(3));
    // relance au pas 2 (0.2), coupure au pas 3 (0.3), reprise au pas 4 (0.4) ; rien au pas 1 (tenue)
    expect(zeros).toContain(0.2);
    expect(zeros).toContain(0.3);
    expect(zeros).not.toContain(0.1);
    const freqs = ac.sources[0].frequency.events.map(([, v, t]) => [Math.round(v), +t.toFixed(3)]);
    expect(freqs).toEqual([[440, 0], [440, 0], [440, 0.2], [659, 0.4]]);
  });
});
