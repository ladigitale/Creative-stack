import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { get, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { splitAt, splitMode, type SonicSplitView } from "./split-view";

const mount = async (attrs = "") => {
  document.body.innerHTML = `<sonic-split-view id="vue" mode-from="tpref.vue" flash-from="ttitre.nom" idle-ms="1000" flash-ms="2000" ${attrs}>
    <canvas slot="visual"></canvas><p slot="title">Titre</p><div slot="tools"><sonic-pop></sonic-pop></div><nav slot="head"></nav><main></main>
  </sonic-split-view>`;
  const el = document.querySelector("sonic-split-view") as SonicSplitView;
  await el.updateComplete;
  return el;
};
const off = (el: SonicSplitView, part: string) => el.shadowRoot!.querySelector(`.${part}`)!.classList.contains("off");
const pass = async (el: SonicSplitView, ms: number) => {
  vi.advanceTimersByTime(ms);
  await el.updateComplete;
};

describe("sonic-split-view", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    set("tpref", { vue: "split" });
    set("ttitre", { nom: "Un" });
  });
  afterEach(() => {
    document.body.innerHTML = "";
    vi.useRealTimers();
  });

  it("n'accepte que les trois modes", () => {
    expect(splitMode("edit")).toBe("edit");
    expect(splitMode("autre")).toBe("split");
    expect(splitMode(undefined, "visual")).toBe("visual");
  });

  it("suit mode-from et publie son état, sans jamais démonter le visuel", async () => {
    const el = await mount();
    const canvas = el.querySelector("canvas");
    for (const vue of ["edit", "visual", "split"]) {
      set("tpref.vue", vue);
      await el.updateComplete;
      await el.updateComplete;
      expect(el.dataset.mode).toBe(vue);
      expect((get("vueState") as { mode: string }).mode).toBe(vue);
    }
    expect(el.querySelector("canvas")).toBe(canvas);
  });

  it("garde le mode de départ quand le réglage est vide", async () => {
    set("tpref", {});
    expect((await mount('mode="edit"')).dataset.mode).toBe("edit");
  });

  it("n'efface rien hors du visuel seul", async () => {
    const el = await mount();
    await pass(el, 5000);
    expect(off(el, "tools")).toBe(false);
  });

  it("efface titre et outils au repos, les rend à l'appui", async () => {
    set("tpref", { vue: "visual" });
    const el = await mount();
    expect(off(el, "tools")).toBe(false);
    await pass(el, 1100);
    expect([off(el, "tools"), off(el, "title")]).toEqual([true, true]);
    el.querySelector("canvas")!.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await el.updateComplete;
    expect([off(el, "tools"), off(el, "title")]).toEqual([false, false]);
  });

  it("garde les outils tant qu'un menu est ouvert", async () => {
    set("tpref", { vue: "visual" });
    const el = await mount();
    const pop = el.querySelector("sonic-pop") as unknown as { open: boolean };
    pop.open = true;
    await pass(el, 3500);
    expect(off(el, "tools")).toBe(false);
    pop.open = false;
    await pass(el, 1100);
    expect(off(el, "tools")).toBe(true);
  });

  it("remontre le titre seul à son changement", async () => {
    set("tpref", { vue: "visual" });
    const el = await mount();
    await pass(el, 1100);
    set("ttitre", { nom: "Un" });
    await el.updateComplete;
    expect(off(el, "title")).toBe(true);
    set("ttitre", { nom: "Deux" });
    await el.updateComplete;
    expect([off(el, "title"), off(el, "tools")]).toEqual([false, true]);
    await pass(el, 2100);
    expect(off(el, "title")).toBe(true);
  });

  describe("poignée", () => {
    const grip = (el: SonicSplitView) => el.shadowRoot!.querySelector(".grip") as HTMLElement;
    const drag = async (el: SonicSplitView, from: number, to: number, end = "pointerup") => {
      const at = (type: string, y: number) => new MouseEvent(type, { bubbles: true, composed: true, clientY: y * window.innerHeight });
      grip(el).dispatchEvent(at("pointerdown", from));
      grip(el).dispatchEvent(at("pointermove", to));
      await el.updateComplete;
      const during = el.dataset.mode;
      grip(el).dispatchEvent(at(end, to));
      await el.updateComplete;
      await el.updateComplete;
      return during;
    };

    it("n'existe qu'avec size-from", async () => {
      expect(grip(await mount())).toBeNull();
      expect(grip(await mount('size-from="tpref.part"'))).not.toBeNull();
    });

    it("choisit le mode selon l'endroit où on la lâche", () => {
      expect([0, 0.13, 0.5, 0.8, 0.95].map((x) => splitAt(x))).toEqual([
        { mode: "edit", share: 0.16 },
        { mode: "split", share: 0.16 },
        { mode: "split", share: 0.5 },
        { mode: "split", share: 0.75 },
        { mode: "visual", share: 0.75 },
      ]);
    });

    it("règle la taille, va jusqu'à chaque bord et en revient", async () => {
      set("tpref", { vue: "split", part: 0.3 });
      const el = await mount('size-from="tpref.part"');
      await drag(el, 0.3, 0.5);
      expect(get("tpref")).toEqual({ vue: "split", part: 0.5 });
      expect(el.shadowRoot!.querySelector(".scene")!.getAttribute("style")).toContain("50.00svh");
      await drag(el, 0.5, 0.95);
      expect(get("tpref")).toEqual({ vue: "visual", part: 0.5 });
      expect(await drag(el, 1, 0.4)).toBe("split");
      expect(get("tpref")).toEqual({ vue: "split", part: 0.4 });
      await drag(el, 0.4, 0.02);
      expect(get("tpref")).toEqual({ vue: "edit", part: 0.4 });
    });

    it("ne change rien sur un simple appui ni un geste interrompu", async () => {
      set("tpref", { vue: "split", part: 0.3 });
      const el = await mount('size-from="tpref.part"');
      await drag(el, 0.3, 0.3);
      await drag(el, 0.3, 0.9, "pointercancel");
      expect(get("tpref")).toEqual({ vue: "split", part: 0.3 });
      expect(el.dataset.mode).toBe("split");
    });

    it("suit les flèches du clavier", async () => {
      set("tpref", { vue: "edit", part: 0.3 });
      const el = await mount('size-from="tpref.part"');
      const key = async (k: string) => {
        grip(el).dispatchEvent(new KeyboardEvent("keydown", { key: k }));
        await el.updateComplete;
        await el.updateComplete;
      };
      await key("ArrowUp");
      expect(el.dataset.mode).toBe("edit");
      await key("ArrowDown");
      expect(get("tpref")).toEqual({ vue: "split", part: 0.16 });
      for (let i = 0; i < 12; i++) await key("ArrowDown");
      expect(el.dataset.mode).toBe("visual");
    });
  });
});
