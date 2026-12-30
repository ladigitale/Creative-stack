import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { SonicMidi, SonicModular, SonicModularMacros } from "../index";
import { registerStore } from "../../interactive/registry";
import { readRack, toGraph } from "./core";
import { aim } from "./defs";
import { framing } from "./screen";
import { curve, readMacros } from "./macro";

void SonicMidi;
const patch = (macros: unknown = undefined) => ({
  modules: [{ id: "1", type: "vco" }, { id: "2", type: "vcf", p: { freq: 400, res: 0.5 } }, { id: "3", type: "verb", p: { mix: 0.2 } }, { id: "4", type: "ibars" }, { id: "5", type: "screen", p: { hue: 0.5 } }],
  cables: [{ from: "1.osaw", to: "2.in" }, { from: "4.oimg", to: "5.img" }, { from: "1.osin", to: "4.phase" }],
  playing: true, macros,
});
const manual = { v: 0, auto: false, midi: "cc.1.74", on: [{ m: "2", t: "vcf", k: "res", a: 0.2, b: 0.8, s: 0, c: 0 }, { m: "3", t: "verb", k: "mix", a: 1, b: 0, s: 0, c: 0 }] };
const val = (r: ReturnType<typeof readRack>, id: string, k: string) => {
  const m = r.modules.find((x) => x.id === id)!;
  return m.p[m.def.knobs.findIndex((x) => x.id === k)];
};

describe("macros", () => {
  it("courbes : 0 et 1 aux bouts, montée sans recul, aller-retour au milieu", () => {
    for (const s of [0, 1, 3]) for (const c of [-1, -0.4, 0, 0.6, 1]) {
      expect(curve(0, s, c)).toBeCloseTo(0);
      expect(curve(1, s, c)).toBeCloseTo(1);
      for (let i = 1; i <= 20; i++) expect(curve(i / 20, s, c)).toBeGreaterThanOrEqual(curve((i - 1) / 20, s, c) - 1e-9);
    }
    expect([curve(0, 2, 0), curve(0.5, 2, 0), curve(1, 2, 0)]).toEqual([0, 1, 0]);
  });

  it("sans macro enregistrée : 9 automatiques, et le patch garde ses réglages", () => {
    const r = readRack(patch());
    expect(r.macros).toHaveLength(9);
    expect(r.macros.every((x) => x.auto)).toBe(true);
    for (const m of r.modules) expect(m.p).toEqual(m.base);
    expect(r.macros[0].on.map((t) => t.m)).toEqual(["2"]);
  });

  it("une macro règle plusieurs potards entre leur min et leur max, dans les deux sens", () => {
    const r = readRack(patch([{ ...manual, v: 1 }]));
    expect(val(r, "2", "res")).toBeCloseTo(0.8, 1);
    expect(val(r, "3", "mix")).toBeCloseTo(0, 2);
    expect(toGraph(r).mods.find((m) => m.id === "3")!.p).toEqual(r.modules[2].p);
  });

  it("module remplacé par un autre type : la macro ne le touche pas ; valeurs folles bornées", () => {
    const p = patch([{ ...manual, v: 1 }]);
    p.modules[1] = { id: "2", type: "ladder" };
    const r = readRack(p);
    expect(r.modules[1].p).toEqual(r.modules[1].base);
    expect(readMacros([{ v: 9, midi: "cc.<b>", on: [{ m: "1", t: "vcf", k: "res", a: -3, b: "x" }, { t: "rien" }] }])[0]).toEqual({ id: "1", v: 1, auto: false, midi: "", on: [{ m: "1", t: "vcf", k: "res", a: 0, b: 1, s: 0, c: 0 }] });
  });
});

describe("sonic-modular-macros", () => {
  let actions: { type: string; payload: any }[];
  beforeEach(() => {
    actions = [];
    registerStore({ id: "mrack", dispatch: (a: any) => void actions.push(JSON.parse(JSON.stringify(a))), getState: () => null, reset() {} });
  });
  afterEach(() => (document.body.innerHTML = ""));
  const until = (f: () => boolean) => vi.waitFor(() => expect(f()).toBe(true), { timeout: 2000 });

  async function mount(macros: unknown) {
    set("mrackdp", patch(macros));
    const engine = document.createElement("sonic-modular") as SonicModular;
    engine.id = "mmoteur";
    engine.setAttribute("rack", "mrackdp");
    const midi = document.createElement("sonic-midi") as SonicMidi;
    midi.id = "mmidi";
    const ui = document.createElement("sonic-modular-macros") as SonicModularMacros;
    for (const [k, v] of Object.entries({ engine: "#mmoteur", midi: "#mmidi", target: "mrack" })) ui.setAttribute(k, v);
    document.body.append(engine, midi, ui);
    await until(() => ui.renderRoot.querySelectorAll(".cell").length === 9);
    return { engine, midi, ui };
  }

  it("un contrôle MIDI appris bouge les potards tout de suite, puis s'enregistre une fois", async () => {
    const { engine, midi } = await mount([manual]);
    for (const v of [20, 80, 127]) midi.onMessage([0xb0, 74, v]);
    midi.onMessage([0xb1, 74, 3]); // autre canal : ignoré
    expect(val(engine.getRack(), "2", "res")).toBeCloseTo(0.8, 1);
    await until(() => actions.length > 0);
    expect(actions).toHaveLength(1);
    expect(actions[0].payload[0]).toMatchObject({ v: 1, auto: false, midi: "cc.1.74" });
  });

  it("un patch relu pendant le geste ne ramène pas la macro en arrière", async () => {
    const { engine } = await mount([manual]);
    engine.moveMacro("1", 1);
    set("mrackdp", { ...patch([manual]), n: 2 });
    expect(val(engine.getRack(), "2", "res")).toBeCloseTo(0.8, 1);
  });

  it("choisir un potard dans le rack le met dans la macro, le retoucher l'enlève", async () => {
    const { engine, ui } = await mount([{ ...manual, on: [] }]);
    ui.renderRoot.querySelector<HTMLElement>(".name")!.click();
    await ui.updateComplete;
    (ui as any).pick(true);
    engine.picking!("2", 0);
    expect(actions.at(-1)!.payload[0].on).toMatchObject([{ m: "2", t: "vcf", k: "freq" }]);
    set("mrackdp", patch(actions.at(-1)!.payload));
    engine.picking!("2", 0);
    expect(actions.at(-1)!.payload[0].on).toEqual([]);
  });
});

describe("image à distance", () => {
  afterEach(() => (document.body.innerHTML = ""));
  it("cast → remote : circuit d'image, réglages et câbles de commande arrivent, sans les modules de son", async () => {
    set("cr", patch());
    const a = document.createElement("sonic-modular") as SonicModular;
    a.setAttribute("rack", "cr");
    a.setAttribute("cast", "crOut");
    const b = document.createElement("sonic-modular") as SonicModular;
    b.setAttribute("remote", "crPeers");
    document.body.append(a, b);
    await vi.waitFor(() => expect((get("crOut") as any)?.rack).toBeTruthy(), { timeout: 2000 });
    set("crPeers", { x: JSON.parse(JSON.stringify(get("crOut"))) });
    const r = b.getRack();
    expect(r.modules.map((m) => m.id)).toEqual(["1", "4", "5"]);
    expect(r.cables).toHaveLength(2);
    expect(val(r, "5", "hue")).toBe(0.5);
    set("crPeers", { x: { n: 1, cv: { "4": [1, 0, 0, 0] }, k: {} } });
    expect(b.tension("4")).toHaveLength(4);
    set("crPeers", { x: { n: 1, cv: "?", k: { "5": ["a"] } } });
    expect(val(b.getRack(), "5", "hue")).toBe(0.5);
  });
});

it("plein écran : le cadre recule, surtout debout ; la bande reste comme avant", () => {
  expect(framing(390, 304, 0.36)).toBe(1);
  expect(framing(1280, 288, 0.36)).toBe(1);
  expect(framing(1920, 1080, 1)).toBeCloseTo(1.4);
  expect(framing(390, 844, 1)).toBeCloseTo(2.8);
});

it("un potard vise le doigt et ne saute pas d'une butée à l'autre par le bas", () => {
  expect(aim(100, 40, 100, 100, 0)).toBeCloseTo(0.5);
  expect(aim(160, 100, 100, 100, 0)).toBeCloseTo(225 / 270);
  expect(aim(40, 100, 100, 100, 1)).toBeCloseTo(45 / 270);
  expect(aim(90, 160, 100, 100, 0.9)).toBe(1);
  expect(aim(110, 160, 100, 100, 0.1)).toBe(0);
  expect(aim(102, 101, 100, 100, 0.3)).toBe(0.3);
});

it("vue concentrée : un seul potard, entre ses deux extrêmes, et seulement les macros utiles", async () => {
  const source = Object.assign(new SonicModular(), { id: "foc" });
  document.body.append(source);
  const rack = readRack(patch());
  vi.spyOn(source, "getRack").mockReturnValue(rack);
  const el = Object.assign(new SonicModularMacros(), { engine: "#foc", single: true });
  document.body.append(el);
  await vi.waitFor(() => expect(el.shadowRoot!.querySelector(".big")).not.toBeNull());
  expect(el.shadowRoot!.querySelectorAll(".knob")).toHaveLength(1);
  expect(el.shadowRoot!.querySelector(".big")!.textContent!.replace(/\s+/g, "")).toBe("SourdClair");
  const names = [...el.shadowRoot!.querySelectorAll(".chips sonic-button")].map((b) => b.textContent!.trim());
  expect(names).toContain("Couleur");
  expect(names).not.toContain("Liberté");
  el.remove();
  source.remove();
});
