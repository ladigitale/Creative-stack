import { describe, expect, it } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";
import type { GesturesState, SketchState, SonicSketch } from "./sketch";
import { densify, fitFrame, gesturesKey, readGestures } from "./gestures";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("gestes : lecture", () => {
  it("points à plat ou en couples, pression bornée, clés de pinceau filtrées, cadre par défaut", () => {
    const g = readGestures({ strokes: [
      { color: "#ff0000", size: 12, blend: "multiply", evil: "<script>", pts: [0, 0, 2, 10, 20, "x", 30, 40, 0.5] },
      { pts: [[5, 5], [50, 60, 0.2]] },
      { pts: [] },
      "rien",
    ] })!;
    expect(g.strokes).toHaveLength(2);
    expect(g.strokes[0].brush).toEqual({ color: "#ff0000", size: 12, blend: "multiply" });
    expect(g.strokes[0].pts).toEqual([0, 0, 1, 10, 20, 0.7, 30, 40, 0.5]); // pression illisible : 0.7
    expect(g.strokes[1].pts).toEqual([5, 5, 0.7, 50, 60, 0.2]);
    expect([g.width, g.height]).toEqual([50, 60]);
    expect(readGestures({ strokes: [] })).toBeNull();
    expect(readGestures([1, 2])).toBeNull();
  });

  it("réglages gardés d'un trait à l'autre (reset pour repartir) ; courbe ou segments", () => {
    const g = readGestures({ strokes: [
      { color: "#111111", size: 4, blend: "multiply", pts: [0, 0, 1, 1, 1, 1] },
      { size: 9, pts: [0, 0, 1, 1, 1, 1] },
      { reset: true, opacity: 0.5, curve: false, pts: [0, 0, 1, 1, 1, 1] },
    ] })!;
    expect(g.strokes.map((s) => s.brush)).toEqual([
      { color: "#111111", size: 4, blend: "multiply" }, { color: "#111111", size: 9, blend: "multiply" }, { opacity: 0.5 },
    ]);
    expect(g.strokes.map((s) => s.curve)).toEqual([true, true, false]);
    const line = densify([0, 0, 0, 10, 0, 1], 2, false);
    expect(line.length / 3).toBe(6);
    expect(line.slice(-3)).toEqual([10, 0, 1]);
    // La courbe passe par les points donnés.
    const c = densify([0, 0, 1, 10, 10, 1, 20, 0, 1], 1, true);
    expect(c.some((v, i) => i % 3 === 0 && Math.abs(v - 10) < 1e-9 && Math.abs(c[i + 1] - 10) < 1e-9)).toBe(true);
  });

  it("cadre ajusté à 90 % et centré ; empreinte stable", () => {
    expect(fitFrame(100, 50, 400, 300)).toEqual({ k: 3.6, ox: 20, oy: 60 });
    expect(gesturesKey({ a: 1 })).toBe(gesturesKey({ a: 1 }));
    expect(gesturesKey({ a: 1 })).not.toBe(gesturesKey({ a: 2 }));
    // Une source en URL (état de sonic-painterly) : seul le changement d'URL compte, pas l'avancement publié à côté.
    expect(gesturesKey({ url: "blob:a", status: "ready", progress: 1 })).toBe(gesturesKey({ url: "blob:a", status: "working", progress: 0.3 }));
    expect(gesturesKey({ url: "blob:a" })).not.toBe(gesturesKey({ url: "blob:b" }));
  });
});

describe("sonic-sketch : gestes rejoués", () => {
  it("gestures-from donne l'URL d'un fichier : il est chargé puis joué", async () => {
    const { vi } = await import("vitest");
    const doc = { width: 100, height: 100, strokes: [{ color: "#ff00ff", size: 20, hardness: 1, pts: [10, 50, 1, 90, 50, 1] }] };
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, text: async () => JSON.stringify(doc) })));
    set("skGestUrl", null);
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "400", height: "300", background: "#ffffff", "gestures-from": "skGestUrlA skGestUrl", "out-data-provider": "skGestUrlState" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await el.updateComplete;
    set("skGestUrl", { url: "https://assets.example/peinture.json" });
    for (let i = 0; i < 100 && el.getState().gestures?.playing !== false; i++) await wait(20);
    expect(el.getState().gestures).toMatchObject({ playing: false, done: 1, total: 1, error: null });
    expect(el.toSvg() ?? "").toMatch(/#ff00ff/i);
    el.remove();
    vi.unstubAllGlobals();
  });

  it("toSvg({area: 'view'}) garde le cadre de la vue (le dessin reste à sa place), le défaut recadre sur les traits", async () => {
    set("skGestView", null);
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "400", height: "300", background: "transparent", "gestures-from": "skGestView", "out-data-provider": "skGestViewState" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await el.updateComplete;
    set("skGestView", { width: 400, height: 300, strokes: [{ color: "#ff00ff", size: 10, hardness: 1, pts: [300, 200, 1, 340, 240, 1] }] });
    for (let i = 0; i < 100 && el.getState().gestures?.playing !== false; i++) await wait(20);
    const vb = (svg: string | null) => (/viewBox="([^"]+)"/.exec(svg ?? "")?.[1] ?? "").split(/\s+/).map(Number);
    const [x, y, w, h] = vb(el.toSvg({ area: "view" }));
    expect([w, h]).toEqual([400, 300]);
    const [cx, cy, cw, ch] = vb(el.toSvg());
    // Le trait est dans la vue, mais le cadre par défaut se resserre sur lui.
    expect(cx).toBeGreaterThan(x);
    expect(cy).toBeGreaterThan(y);
    expect(cx + cw).toBeLessThan(x + w);
    expect(cy + ch).toBeLessThan(y + h);
    expect(cw).toBeLessThan(w / 2);
    el.remove();
  });

  it("chaque nouveau jeu est dessiné avec ses réglages (couleur, fusion, gomme) ; le jeu présent au branchement non", async () => {
    set("skGest", { width: 100, height: 100, strokes: [{ color: "#00ff00", size: 10, pts: [0, 0, 1, 100, 100, 1] }] });
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "400", height: "300", background: "#ffffff", "gestures-from": "skGest", "out-data-provider": "skGestState" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await el.updateComplete;
    await wait(10);
    expect(el.getState().strokes).toBe(0);
    set("skGest", { width: 100, height: 100, strokes: [
      { color: "#ffff00", size: 30, hardness: 1, pts: [10, 50, 1, 90, 50, 1] },
      { color: "#00ffff", size: 30, hardness: 1, blend: "multiply", pts: [50, 10, 1, 50, 90, 1] },
      { tool: "erase", size: 8, hardness: 1, pts: [10, 10, 1, 12, 12, 1] },
    ] });
    for (let i = 0; i < 100 && el.getState().gestures?.playing !== false; i++) await wait(20);
    const st = el.getState();
    expect(st.gestures).toMatchObject({ playing: false, done: 3, total: 3 });
    const svg = el.toSvg() ?? "";
    expect(svg).toMatch(/#ffff00/i);
    expect(svg).toMatch(/#00ff00/i); // jaune × cyan en produit
    // Le pinceau de l'interface n'a pas bougé.
    expect(el.brush().color).not.toBe("#00ffff");
    el.remove();
  });

  it("flatten: false : un trait plein rejoué reste un trait (tracé net à l'export), sans aplatissement", async () => {
    set("skGestFlat", null);
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "400", height: "300", background: "#ffffff", "gestures-from": "skGestFlat", "out-data-provider": "skGestFlatState" })) el.setAttribute(k, v);
    document.body.appendChild(el);
    await el.updateComplete;
    set("skGestFlat", { width: 100, height: 100, strokes: [
      { color: "#ff0000", size: 6, hardness: 1, opacity: 1, pressure: false, pts: [10, 20, 1, 90, 20, 1] },
      { flatten: false, color: "#0000ff", pts: [10, 60, 1, 90, 60, 1] },
      { color: "#00aa00", pts: [10, 80, 1, 90, 80, 1] },
    ] });
    for (let i = 0; i < 100 && el.getState().gestures?.playing !== false; i++) await wait(20);
    expect(el.getState()).toMatchObject({ strokes: 3, flattened: 1 });
    const svg = el.toSvg() ?? "";
    // Rouge aplati (région remplie) ; bleu et vert (réglage gardé) restent des tracés.
    expect(svg).toMatch(/fill="#ff0000"/i);
    expect(svg).toMatch(/stroke="#0000ff"/i);
    expect(svg).toMatch(/stroke="#00aa00"/i);
    el.remove();
  });

  /** Toile branchée sur `gestures-from=<src>` et `control=<ctl>`, avec l'historique des états publiés. */
  async function canvas(src: string, ctl: string) {
    set(src, null);
    set(ctl, { stopGestures: 0 });
    const el = document.createElement("sonic-sketch") as SonicSketch;
    for (const [k, v] of Object.entries({ width: "400", height: "300", background: "#ffffff", "gestures-from": src, control: ctl, "out-data-provider": `${src}State` })) el.setAttribute(k, v);
    const states: GesturesState[] = [];
    el.addEventListener("sketch-state", (e) => { const g = (e as CustomEvent<SketchState>).detail.gestures; if (g) states.push({ ...g }); });
    document.body.appendChild(el);
    await el.updateComplete;
    return { el, states };
  }
  const lines = (n: number, color = "#ff0000") => ({ width: 100, height: 100, strokes: Array.from({ length: n }, (_, i) => ({ color, size: 4, hardness: 1, pts: [5, 5 + (i % 90), 1, 95, 5 + (i % 90), 1] })) });
  const until = async (ok: () => boolean) => { for (let i = 0; i < 300 && !ok(); i++) await wait(10); };

  it("un jeu entier est UNE étape d'annulation, et se rétablit", async () => {
    const { el } = await canvas("skGestUndo", "skGestUndoCtl");
    // Un trait à la main d'abord : il doit survivre à l'annulation du jeu.
    set("skGestUndo", lines(1, "#0000ff"));
    await until(() => el.getState().gestures?.playing === false && el.getState().gestures?.total === 1);
    set("skGestUndo", lines(40));
    await until(() => el.getState().gestures?.playing === false && el.getState().gestures?.total === 40);
    expect(el.getState().gestures).toMatchObject({ done: 40, total: 40, stopped: false });
    const svg = () => el.toSvg() ?? "";
    expect(svg()).toMatch(/#ff0000/i);
    el.undo();
    expect(svg()).not.toMatch(/#ff0000/i);
    expect(svg()).toMatch(/#0000ff/i);
    expect(el.getState().canRedo).toBe(true);
    el.redo();
    expect(svg()).toMatch(/#ff0000/i);
    el.undo(); el.undo();
    expect(el.getState().strokes).toBe(0);
    expect(el.getState().canUndo).toBe(false);
    el.remove();
  });

  it("control.stopGestures arrête le jeu : état publié playing:false, stopped:true ; les traits posés font une étape", async () => {
    const { vi } = await import("vitest");
    // Chaque lecture de l'horloge avance de 30 ms : le jeu rend la main après chaque trait.
    let clock = 0;
    const now = vi.spyOn(performance, "now").mockImplementation(() => (clock += 30));
    const { el, states } = await canvas("skGestStop", "skGestStopCtl");
    set("skGestStop", lines(200));
    await until(() => (el.getState().gestures?.done ?? 0) >= 5);
    set("skGestStopCtl", { stopGestures: 1 });
    const st = el.getState().gestures!;
    expect(st).toMatchObject({ playing: false, stopped: true, total: 200 });
    expect(st.done).toBeGreaterThanOrEqual(5);
    expect(st.done).toBeLessThan(200);
    expect(states[states.length - 1]).toMatchObject({ playing: false, stopped: true, done: st.done });
    await wait(50);
    expect(el.getState().gestures!.done).toBe(st.done); // plus rien ne se pose
    const painted = el.getState().strokes;
    expect(painted).toBeGreaterThan(0);
    el.undo();
    expect(el.getState().strokes).toBe(0);
    el.redo();
    expect(el.getState().strokes).toBe(painted);
    now.mockRestore();
    el.remove();
  });

  it("un nouveau jeu interrompt le précédent en publiant son arrêt ; annuler pendant le jeu l'arrête", async () => {
    const { vi } = await import("vitest");
    let clock = 0;
    const now = vi.spyOn(performance, "now").mockImplementation(() => (clock += 30));
    const { el, states } = await canvas("skGestNew", "skGestNewCtl");
    set("skGestNew", lines(200));
    await until(() => (el.getState().gestures?.done ?? 0) >= 3);
    set("skGestNew", lines(150, "#00ff00"));
    await until(() => el.getState().gestures?.total === 150 && (el.getState().gestures?.done ?? 0) >= 3);
    const i = states.findIndex((s) => s.total === 200 && !s.playing);
    expect(states[i]).toMatchObject({ playing: false, stopped: true });
    expect(states.slice(i + 1).some((s) => s.total === 150 && s.playing)).toBe(true);
    // Annuler pendant le second jeu : il s'arrête, ses traits partent ensemble ; ceux du premier restent.
    el.undo();
    expect(el.getState().gestures).toMatchObject({ playing: false, stopped: true, total: 150 });
    const left = el.getState().strokes;
    expect(left).toBeGreaterThan(0);
    el.undo();
    expect(el.getState().strokes).toBe(0);
    now.mockRestore();
    el.remove();
  });
});
