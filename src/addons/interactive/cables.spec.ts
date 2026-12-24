import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { autoColor, cablePath, nearest, readLinks, wouldLoop } from "./cables-core";
import { registerStore, unregisterStore, type SonicActionMessage } from "./registry";
import "./cables";
import type { SonicCables, SonicJack } from "./cables";

describe("logique des câbles", () => {
  it("readLinks : ignore l'incomplet et les doublons, filtre les couleurs", () => {
    expect(readLinks([{ from: "1", to: "2.a" }, { from: 1, to: "2.a" }, { from: "1" }, null, { from: "a", to: "b", color: "url(x)" }, { from: "a", to: "c", color: "#f00" }])).toEqual([
      { from: "1", to: "2.a" }, { from: "a", to: "b" }, { from: "a", to: "c", color: "#f00" },
    ]);
    expect(readLinks({ from: "1", to: "2" })).toHaveLength(1);
    expect(readLinks("x")).toEqual([]);
  });
  it("wouldLoop : directe, indirecte, boucle déjà présente", () => {
    const l = [{ from: "1", to: "2.a" }, { from: "2", to: "3.a" }];
    expect(wouldLoop(l, "3", "1")).toBe(true);
    expect(wouldLoop(l, "1", "1")).toBe(true);
    expect(wouldLoop(l, "1", "3")).toBe(false);
    expect(wouldLoop([...l, { from: "3", to: "2.b" }], "9", "2")).toBe(false);
  });
  it("tracé, prise la plus proche, couleur stable", () => {
    expect(cablePath({ x: 0, y: 0 }, { x: 100, y: 0 }, "right", "left")).toBe("M0 0C56 0 44 0 100 0");
    expect(cablePath({ x: 0, y: 0 }, { x: 100, y: 0 })).toBe("M0 0C25 32 75 32 100 0");
    expect(nearest([{ x: 0, y: 0 }, { x: 20, y: 0 }], 14, 0)?.x).toBe(20);
    expect(nearest([{ x: 0, y: 0 }], 99, 0)).toBeNull();
    expect(autoColor("vcf.in")).toBe(autoColor("vcf"));
    expect(autoColor("1")).not.toBe(autoColor("2"));
  });
});

describe("sonic-cables", () => {
  let sent: SonicActionMessage[] = [];
  const at: Record<string, [number, number]> = { "1": [100, 10], "2": [100, 110], "3": [100, 210], "2.a": [0, 110], "3.a": [0, 210], "3.b": [0, 310] };
  const frame = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const jack = (id: string, kind: string) => document.querySelector<SonicJack>(`sonic-jack[jack-id="${id}"][kind="${kind}"]`)!;
  const fire = (el: EventTarget, type: string, x: number, y: number) =>
    el.dispatchEvent(Object.assign(new MouseEvent(type, { clientX: x, clientY: y, bubbles: true, composed: true, cancelable: true }), { pointerId: 1, pointerType: "touch" }));
  const button = (j: SonicJack) => j.renderRoot.querySelector("button")!;
  const drag = async (from: SonicJack, x: number, y: number) => {
    const c = from.center();
    fire(button(from), "pointerdown", c.x, c.y);
    fire(window, "pointermove", (c.x + x) / 2, (c.y + y) / 2);
    fire(window, "pointermove", x, y);
    await frame();
  };
  const drop = (x: number, y: number) => fire(window, "pointerup", x, y);

  beforeEach(async () => {
    // Le clic qui suit un glisser est avalé un court instant : ne pas déborder sur le test suivant.
    await new Promise((r) => setTimeout(r, 80));
    window.scrollBy = () => {};
    sent = [];
    registerStore({ id: "rackTest", dispatch: (a) => void sent.push(a), getState: () => ({}), reset: () => {} });
    set("cablesTest", { l: [{ from: "1", to: "2.a" }, { from: "2", to: "3.a" }] });
    document.body.innerHTML = `<sonic-cables group="g" links="cablesTest.l" target="rackTest" acyclic>
      ${["1", "2", "3"].map((i) => `<sonic-jack group="g" kind="out" jack-id="${i}"></sonic-jack>`).join("")}
      ${["2.a", "3.a", "3.b"].map((i) => `<sonic-jack group="g" kind="in" jack-id="${i}"></sonic-jack>`).join("")}
      <sonic-jack group="g" kind="in" id="vide"></sonic-jack></sonic-cables>`;
    for (const j of document.querySelectorAll<SonicJack>("sonic-jack")) {
      const p = at[j.getAttribute("jack-id") ?? ""];
      if (p) j.center = () => ({ x: p[0], y: p[1] });
    }
    // Pas de mise en page dans l'environnement de test : toutes les prises sont considérées visibles.
    (document as unknown as { elementFromPoint: unknown }).elementFromPoint = undefined;
    await frame();
    await frame();
  });
  afterEach(() => {
    document.body.innerHTML = "";
    unregisterStore("rackTest");
  });
  const payloads = () => sent.map((a) => [a.type, a.payload]);

  it("dessine les liaisons et marque les prises branchées", () => {
    const c = document.querySelector<SonicCables>("sonic-cables")!;
    expect(c.renderRoot.querySelectorAll(".wire")).toHaveLength(2);
    expect(jack("1", "out").hasAttribute("plugged")).toBe(true);
    expect(jack("3.b", "in").hasAttribute("plugged")).toBe(false);
    expect(document.getElementById("vide")!.hasAttribute("absent")).toBe(true);
  });
  it("suit la liste quand elle change", async () => {
    set("cablesTest", { l: [{ from: "1", to: "2.a" }] });
    await frame();
    await frame();
    expect(document.querySelector<SonicCables>("sonic-cables")!.renderRoot.querySelectorAll(".wire")).toHaveLength(1);
  });
  it("glisser d'une sortie vers une entrée, avec accroche", async () => {
    await drag(jack("1", "out"), 12, 300);
    expect(jack("3.b", "in").look).toBe("aim");
    drop(12, 300);
    expect(payloads()).toEqual([["plug", { from: "1", to: "3.b" }]]);
    expect(jack("3.b", "in").look).toBe("");
  });
  it("glisser d'une entrée libre vers une sortie", async () => {
    await drag(jack("3.b", "in"), 100, 12);
    drop(100, 12);
    expect(payloads()).toEqual([["plug", { from: "1", to: "3.b" }]]);
  });
  it("entrée branchée : déplacer, enlever, remettre", async () => {
    await drag(jack("2.a", "in"), 0, 310);
    drop(0, 310);
    await drag(jack("2.a", "in"), 500, 500);
    drop(500, 500);
    await drag(jack("2.a", "in"), 0, 150);
    fire(window, "pointermove", 0, 110);
    drop(0, 110);
    expect(payloads()).toEqual([["plug", { from: "1", to: "3.b", moved: "2.a" }], ["unplug", { from: "1", to: "2.a" }]]);
  });
  it("acyclic : refuse la boucle et le dit", async () => {
    await drag(jack("3", "out"), 0, 112);
    await frame();
    expect(document.querySelector<SonicCables>("sonic-cables")!.renderRoot.querySelector(".tip")?.textContent).toBe("Ça ferait une boucle");
    drop(0, 112);
    expect(sent).toEqual([]);
  });
  it("toucher puis toucher, Échap, Suppr ; un petit mouvement reste un toucher", () => {
    fire(button(jack("1", "out")), "pointerdown", 100, 10);
    fire(window, "pointermove", 102, 10);
    drop(102, 10);
    expect(sent).toEqual([]);
    button(jack("1", "out")).click();
    expect(jack("1", "out").look).toBe("held");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(jack("1", "out").look).toBe("");
    button(jack("1", "out")).click();
    button(jack("3.b", "in")).click();
    button(jack("3.a", "in")).dispatchEvent(new KeyboardEvent("keydown", { key: "Delete" }));
    expect(payloads()).toEqual([["plug", { from: "1", to: "3.b" }], ["unplug", { from: "2", to: "3.a" }]]);
  });
  it("toucher une prise refusée : raison affichée, rien d'envoyé", async () => {
    const c = document.querySelector<SonicCables>("sonic-cables")!;
    button(jack("3", "out")).click();
    button(jack("2.a", "in")).click();
    await c.updateComplete;
    expect(c.renderRoot.querySelector(".tip.refused")?.textContent).toBe("Ça ferait une boucle");
    expect(sent).toEqual([]);
  });
  it("deux prises de nature différente ne se relient pas", async () => {
    const c = document.querySelector<SonicCables>("sonic-cables")!;
    jack("3.b", "in").signal = "image";
    button(jack("1", "out")).click();
    button(jack("3.b", "in")).click();
    await c.updateComplete;
    expect(c.renderRoot.querySelector(".tip.refused")?.textContent).toBe("Prises incompatibles");
    expect(sent).toEqual([]);
    button(jack("1", "out")).click();
    jack("1", "out").signal = "image";
    button(jack("1", "out")).click();
    button(jack("3.b", "in")).click();
    expect(payloads()).toEqual([["plug", { from: "1", to: "3.b" }]]);
  });
  it("prise retirée pendant le geste : rien n'est envoyé", async () => {
    const j = jack("1", "out");
    await drag(j, 0, 310);
    j.remove();
    drop(0, 310);
    expect(sent).toEqual([]);
  });
});
