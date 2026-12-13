import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { AudioEngine } from "../../shared/audio/engine";
import type { SonicNoteEvent } from "../../shared/audio/contracts";
import { FakeAudioContext } from "../sound/fake-audio";
import { abcKeyAccidentals, abcKeys, loadVerovio, setVerovioLoader, type VerovioToolkit } from "./engine";
import { flag, inkSvg, noteMarks, scoreFormat, scoreTextOf, type ScoreState, type SonicScore } from "./score";
import "./index";

const AU_CLAIR = "X:1\nT:Au clair de la lune\nM:4/4\nL:1/4\nQ:1/4=100\nK:C\nCCCD|E2D2|CEDD|C4|]";

beforeAll(() => {
  setVerovioLoader(async () => {
    const mod = (await import("verovio/wasm")) as unknown as { default: () => Promise<unknown> };
    const kit = (await import("verovio/esm")) as unknown as { VerovioToolkit: new (m: unknown) => VerovioToolkit };
    return { module: () => mod.default(), Toolkit: kit.VerovioToolkit };
  });
});
afterAll(() => setVerovioLoader(null));
afterEach(() => {
  document.body.innerHTML = "";
  AudioEngine.reset();
  AudioEngine.setContextFactory(null);
});

const json = <T>(v: unknown) => JSON.parse(JSON.stringify(v)) as T;

async function until<T>(read: () => T, ok: (v: T) => boolean, ms = 20000): Promise<T> {
  const t0 = Date.now();
  for (;;) {
    const v = read();
    if (ok(v)) return v;
    if (Date.now() - t0 > ms) throw new Error(`délai dépassé : ${JSON.stringify(v)?.slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 20));
  }
}

function mount(attrs: Record<string, string>): SonicScore {
  const el = document.createElement("sonic-score") as SonicScore;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

const state = (dp: string) => json<ScoreState>(get(dp));

describe("utilitaires", () => {
  it("reconnaît le format", () => {
    expect(scoreFormat(AU_CLAIR)).toBe("abc");
    expect(scoreFormat('<?xml version="1.0"?><score-partwise version="4.0">')).toBe("musicxml");
    expect(scoreFormat('<mei xmlns="http://www.music-encoding.org/ns/mei">')).toBe("mei");
    expect(scoreFormat("**kern\n*clefG2\n4c\n*-")).toBe("humdrum");
  });

  it("lit le texte d'un DataProvider", () => {
    expect(scoreTextOf("X:1")).toBe("X:1");
    expect(scoreTextOf({ text: "X:1" })).toBe("X:1");
    expect(scoreTextOf({ abc: "X:1" })).toBe("X:1");
    expect(scoreTextOf(["X:1"])).toBe("X:1");
    expect(scoreTextOf({ url: "blob:x" })).toBeNull();
    expect(scoreTextOf("  ")).toBeNull();
  });

  it("compte les altérations d'une tonalité ABC comme Verovio", () => {
    expect(["C", "Am", "D dor", "G mix", "E phr", "F lyd", "B loc", "none"].map(abcKeyAccidentals)).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(["D", "Bb", "F#m", "Ebmaj", "A mix", "C#"].map(abcKeyAccidentals)).toEqual([2, -2, 3, -3, 2, 7]);
    expect(abcKeys("X:1\nK:C % do\nCD [K:D] DE|\nK:Bb\n")).toEqual(["C ", "D", "Bb"]);
  });

  it("booléens écrits par un bouton", () => {
    expect(flag(["true"])).toBe(true);
    expect(flag("false")).toBe(false);
    expect(flag(1)).toBe(true);
    expect(flag("peut-être")).toBeUndefined();
  });

  it("n'injecte dans le SVG que des couleurs et des ids sûrs", () => {
    const out = inkSvg('<svg width="10px"><g id="n1"/></svg>', "#222", "red", ["n1", "x}body{color:red", "a b"]);
    expect(out).toContain('style="color:#222;fill:#222"');
    expect(out).toContain("#n1{fill:red");
    expect(out).not.toContain("body{");
    expect(out).not.toContain("#a b");
  });
});

describe("sonic-score", () => {
  it("grave une partition ABC et publie ses notes", async () => {
    const el = mount({ data: AU_CLAIR, "out-data-provider": "s1" });
    const s = await until(() => state("s1"), (v) => v?.status === "ready" || v?.status === "error");
    expect(s.status).toBe("ready");
    expect(s.format).toBe("abc");
    expect(s.pages).toBe(1);
    expect(s.count).toBe(11);
    expect(s.notes[0]).toMatchObject({ t: 0, d: 0.6, midi: 60 });
    expect(s.notes[3].midi).toBe(62);
    expect(s.notes[3].t).toBeCloseTo(1.8, 2);
    expect(s.duration).toBeCloseTo(9.6, 2);
    await el.updateComplete;
    const img = el.shadowRoot!.querySelector("img")!;
    expect(img.getAttribute("src")).toMatch(/^data:image\/svg\+xml/);
    expect(decodeURIComponent(img.getAttribute("src")!)).not.toMatch(/<script/i);
    expect(img.getAttribute("alt")).toBe("Partition");
  });

  it("transpose la gravure et la lecture", async () => {
    set("ctlT", { transpose: 2 });
    mount({ data: AU_CLAIR, control: "ctlT", "out-data-provider": "s2" });
    let s = await until(() => state("s2"), (v) => v?.status === "ready");
    expect(s.notes[0].midi).toBe(62);
    set("ctlT", { transpose: -3 });
    s = await until(() => state("s2"), (v) => v?.notes?.[0]?.midi === 57);
    expect(s.settings.transpose).toBe(-3);
  });

  it("lit le texte dans un DataProvider et signale une partition illisible", async () => {
    set("partition", { text: "X:1\nK:D\nDEFG|A4|]" });
    mount({ source: "partition", "out-data-provider": "s3" });
    let s = await until(() => state("s3"), (v) => v?.status === "ready");
    expect(s.notes.map((n) => n.midi)).toEqual([62, 64, 66, 67, 69]);
    set("partition", { text: "ceci n'est pas une partition" });
    s = await until(() => state("s3"), (v) => v?.status === "error");
    expect(s.error).toMatch(/partition illisible/);
  });

  it("ne laisse pas l'armure d'une partition déborder sur la suivante", async () => {
    const engine = await loadVerovio();
    const before = engine.modules;
    set("p5", { text: "X:1\nT:t\nL:1/4\nK:D\nDEFc|]" });
    mount({ source: "p5", "out-data-provider": "s5" });
    let s = await until(() => state("s5"), (v) => v?.status === "ready");
    expect(s.notes.map((n) => n.midi)).toEqual([62, 64, 66, 73]);
    set("p5", { text: "X:1\nT:t\nL:1/4\nK:C\nCDFc|]" });
    s = await until(() => state("s5"), (v) => v?.status === "ready" && v.notes[0]?.midi !== 62);
    expect(s.notes.map((n) => n.midi)).toEqual([60, 62, 65, 72]);
    expect(engine.modules).toBeLessThanOrEqual(before + 1);
    set("p5", { text: "X:1\nT:t\nL:1/4\nK:C\nCDFG|]" });
    s = await until(() => state("s5"), (v) => v?.notes?.[3]?.midi === 67);
    expect(s.notes.map((n) => n.midi)).toEqual([60, 62, 65, 67]);
  });

  it("joue les notes sur l'instrument cible au tempo voulu", async () => {
    const ac = new FakeAudioContext();
    AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
    const played: SonicNoteEvent[] = [];
    const piano = Object.assign(document.createElement("div"), {
      schedule: (e: SonicNoteEvent[]) => played.push(...e),
      allNotesOff: () => undefined,
    });
    piano.id = "piano";
    document.body.appendChild(piano);
    set("ctlP", { tempo: 2 });
    const el = mount({ data: AU_CLAIR, target: "#piano", control: "ctlP", "out-data-provider": "s4" });
    await until(() => state("s4"), (v) => v?.status === "ready");
    set("ctlP", { tempo: 2, play: ["true"] });
    await until(() => state("s4"), (v) => v?.playing === true);
    const tick = () => (el as unknown as { tick(): void }).tick();
    for (let i = 0; i < 40; i++) {
      ac.advance(0.05);
      tick();
    }
    // 2 s à tempo ×2 = 4 s de partition (+ 0,5 s d'avance) : notes des temps 0, 1, 2, 3, 4 (blanche) et 6 (blanche)
    expect(played.map((e) => e.note)).toEqual([60, 60, 60, 62, 64, 62]);
    expect(played[0]).toMatchObject({ type: "note", note: 60 });
    expect(played[1].when! - played[0].when!).toBeCloseTo(0.3, 3);
    expect(played[4]).toMatchObject({ note: 64 });
    expect(played[4].durS).toBeCloseTo(0.57, 2);
    const s = state("s4");
    expect(s.time).toBeGreaterThan(3.5);
    expect(s.sounding.length).toBe(1);
    set("ctlP", { tempo: 2, play: "false" });
    await until(() => state("s4"), (v) => v?.playing === false);
  });

  it("surligne les notes jouées par un halo, sans refaire l'image de la page", async () => {
    const ac = new FakeAudioContext();
    ac.state = "running";
    AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
    const piano = Object.assign(document.createElement("div"), { schedule: () => undefined, allNotesOff: () => undefined });
    piano.id = "piano";
    document.body.appendChild(piano);
    set("ctlH", { tempo: 1 });
    const el = mount({ data: AU_CLAIR, target: "#piano", control: "ctlH", "out-data-provider": "s9" });
    const ready = await until(() => state("s9"), (v) => v?.status === "ready");
    // repères : une tête par note, dans la page
    const svg = (el as unknown as { svgs: string[] }).svgs[0];
    const marks = noteMarks(svg);
    expect(marks.size).toBe(ready.count);
    for (const m of marks.values()) {
      expect(m.x).toBeGreaterThan(0); expect(m.x).toBeLessThan(1);
      expect(m.y).toBeGreaterThan(0); expect(m.y).toBeLessThan(1);
    }
    const xs = ready.notes.map((n) => marks.get(n.id)!.x);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    await el.updateComplete;
    const src = () => el.shadowRoot!.querySelector("img")!.getAttribute("src");
    const before = src();
    set("ctlH", { tempo: 1, play: ["true"] });
    await until(() => state("s9"), (v) => v?.playing === true);
    const tick = () => (el as unknown as { tick(): void }).tick();
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) {
      ac.advance(0.05);
      tick();
      await el.updateComplete;
      const halos = el.shadowRoot!.querySelectorAll(".hl");
      if (halos.length) seen.add((halos[0] as HTMLElement).style.left);
      expect(src()).toBe(before);
    }
    expect(seen.size).toBeGreaterThan(1);
    set("ctlH", { tempo: 1, play: "false" });
    await until(() => state("s9"), (v) => v?.playing === false);
  });

  it("attend que le contexte audio tourne avant de caler la première note", async () => {
    const ac = new FakeAudioContext();
    // reprise lente (iOS) : l'horloge avance pendant l'attente
    ac.resume = () => new Promise<void>((r) => setTimeout(() => { ac.state = "running"; ac.currentTime += 0.3; r(); }, 30));
    AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
    const played: SonicNoteEvent[] = [];
    const piano = Object.assign(document.createElement("div"), { schedule: (e: SonicNoteEvent[]) => played.push(...e), allNotesOff: () => undefined });
    piano.id = "piano";
    document.body.appendChild(piano);
    set("ctlR", { tempo: 1 });
    mount({ data: AU_CLAIR, target: "#piano", control: "ctlR", "out-data-provider": "s7" });
    await until(() => state("s7"), (v) => v?.status === "ready");
    set("ctlR", { tempo: 1, play: ["true"] });
    await until(() => state("s7"), (v) => v?.playing === true);
    expect(played.length).toBeGreaterThan(0);
    // calée après la reprise (0,3 s), pas sur l'horloge arrêtée
    expect(played[0].when!).toBeCloseTo(0.38, 3);
    set("ctlR", { tempo: 1, play: "false" });
    await until(() => state("s7"), (v) => v?.playing === false);
  });

  it("boucle sans trou : la reprise est programmée d'avance, au tempo", async () => {
    const ac = new FakeAudioContext();
    ac.state = "running";
    AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
    const played: SonicNoteEvent[] = [];
    let offs = 0;
    const piano = Object.assign(document.createElement("div"), { schedule: (e: SonicNoteEvent[]) => played.push(...e), allNotesOff: () => { offs++; } });
    piano.id = "piano";
    document.body.appendChild(piano);
    set("ctlL", { tempo: 1, loop: "true" });
    const el = mount({ data: "X:1\nT:t\nM:4/4\nL:1/4\nQ:1/4=120\nK:C\nCDEF|]", target: "#piano", control: "ctlL", "out-data-provider": "s8" });
    await until(() => state("s8"), (v) => v?.status === "ready");
    set("ctlL", { tempo: 1, loop: "true", play: ["true"] });
    await until(() => state("s8"), (v) => v?.playing === true);
    const tick = () => (el as unknown as { tick(): void }).tick();
    const times: number[] = [];
    for (let i = 0; i < 70; i++) { ac.advance(0.05); tick(); times.push(state("s8").time); }
    expect(played.map((e) => e.note).slice(0, 7)).toEqual([60, 62, 64, 65, 60, 62, 64]);
    // F (dernière) → C (reprise) : exactement une noire, comme entre les autres notes
    for (let i = 1; i < 7; i++) expect(played[i].when! - played[i - 1].when!).toBeCloseTo(0.5, 6);
    // l'affichage repart de 0 au tour suivant, toujours en lecture
    expect(Math.min(...times.slice(45))).toBeLessThan(0.5);
    expect(state("s8").playing).toBe(true);
    // arrêt de la boucle : fin au bout du tour, notes du tour suivant déjà programmées annulées
    set("ctlL", { tempo: 1, loop: "false", play: ["true"] });
    await new Promise((r) => setTimeout(r, 30));
    for (let i = 0; i < 50; i++) { ac.advance(0.05); tick(); }
    await until(() => state("s8"), (v) => v?.playing === false);
    expect(offs).toBeGreaterThan(0);
  });

  it("garde la position quand le tempo change et relâche play à la fin", async () => {
    const ac = new FakeAudioContext();
    AudioEngine.setContextFactory(() => ac as unknown as BaseAudioContext);
    const played: SonicNoteEvent[] = [];
    const piano = Object.assign(document.createElement("div"), {
      schedule: (e: SonicNoteEvent[]) => played.push(...e),
      allNotesOff: () => undefined,
    });
    piano.id = "piano";
    document.body.appendChild(piano);
    set("ctlF", { tempo: 1 });
    const el = mount({ data: "X:1\nT:t\nM:4/4\nL:1/4\nQ:1/4=120\nK:C\nCDEF|G4|]", target: "#piano", control: "ctlF", "out-data-provider": "s6" });
    await until(() => state("s6"), (v) => v?.status === "ready");
    set("ctlF", { tempo: 1, play: ["true"] });
    await until(() => state("s6"), (v) => v?.playing === true);
    let clock = 1e6;
    vi.spyOn(performance, "now").mockImplementation(() => (clock += 50));
    const tick = () => (el as unknown as { tick(): void }).tick();
    for (let i = 0; i < 20; i++) { ac.advance(0.05); tick(); }
    const now = () => state("s6").time;
    const before = now();
    expect(before).toBeGreaterThan(0.85);
    set("ctlF", { tempo: 2, play: ["true"] });
    await new Promise((r) => setTimeout(r, 30));
    for (let i = 0; i < 3; i++) { ac.advance(0.05); tick(); }
    // sans recalage, la position sauterait de ~0,9 s (temps écoulé relu à ×2)
    const after = now();
    expect(after - before).toBeGreaterThan(0.05);
    expect(after - before).toBeLessThan(0.45);
    for (let i = 0; i < 60; i++) { ac.advance(0.05); tick(); }
    const s = await until(() => state("s6"), (v) => v?.playing === false);
    expect(s.time).toBeCloseTo(4, 1);
    expect(get("ctlF")).toMatchObject({ play: "false", tempo: 2 });
    expect(played.map((e) => e.note)).toEqual([60, 62, 64, 65, 67]);
    expect(played[4].when! - played[3].when!).toBeCloseTo(0.25, 2);
    expect(played[4].durS).toBeCloseTo(0.95, 2);
    set("ctlF", { tempo: 2, play: ["true"] });
    await until(() => state("s6"), (v) => v?.playing === true);
    vi.restoreAllMocks();
  });
});
