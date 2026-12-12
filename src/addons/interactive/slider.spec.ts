import { afterEach, describe, expect, it } from "vitest";
import { PublisherManager } from "@supersoniks/concorde/utils";
import "./slider";
import type { SonicSlider } from "./slider";

const mount = async (attrs: Record<string, string>) => {
  const el = document.createElement("sonic-slider") as SonicSlider;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  await el.updateComplete;
  return el;
};
const input = (el: SonicSlider) => el.shadowRoot!.querySelector("input") as HTMLInputElement;

describe("sonic-slider", () => {
  afterEach(() => { document.body.innerHTML = ""; });

  it("lit et écrit un nombre au chemin pointé du DataProvider, borné", async () => {
    PublisherManager.get("slJob").set({ photo: { lum: 10, gamma: 1 } });
    const el = await mount({ formDataProvider: "slJob", name: "photo.lum", min: "-100", max: "100", step: "5", label: "Luminosité" });
    expect(input(el).value).toBe("10");
    input(el).value = "35";
    input(el).dispatchEvent(new Event("input"));
    const v = PublisherManager.get("slJob").get() as { photo: { lum: unknown; gamma: number } };
    expect(v.photo.lum).toBe(35);
    expect(typeof v.photo.lum).toBe("number");
    expect(v.photo.gamma).toBe(1);
    // Écriture ailleurs : le curseur suit.
    PublisherManager.get("slJob").photo.lum.set(-20);
    await el.updateComplete;
    expect(input(el).value).toBe("-20");
    expect(el.shadowRoot!.textContent).toContain("Luminosité");
  });

  it("DataProvider de l'ancêtre, décimales du pas, valeur texte numérique acceptée", async () => {
    PublisherManager.get("slJob2").set({ g: "1.5" });
    const box = document.createElement("div");
    box.setAttribute("formDataProvider", "slJob2");
    document.body.append(box);
    const el = document.createElement("sonic-slider") as SonicSlider;
    el.setAttribute("name", "g"); el.setAttribute("min", "0.2"); el.setAttribute("max", "3"); el.setAttribute("step", "0.1"); el.setAttribute("unit", "×");
    box.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".val")!.textContent).toContain("1,5");
    input(el).value = "9";
    input(el).dispatchEvent(new Event("input"));
    expect((PublisherManager.get("slJob2").get() as { g: number }).g).toBe(3);
  });

  it("no-grouping : une année sans séparateur de milliers", async () => {
    PublisherManager.get("slAn").set({ depuis: 1958 });
    const el = document.createElement("sonic-slider") as SonicSlider;
    el.setAttribute("formDataProvider", "slAn"); el.setAttribute("name", "depuis"); el.setAttribute("min", "1950"); el.setAttribute("max", "2030");
    document.body.append(el);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".val")!.textContent).toMatch(/\u202f|\s/);
    el.setAttribute("no-grouping", "");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".val")!.textContent!.trim()).toBe("1958");
  });

  it("montre `value` tant que le chemin est vide, puis crée la clé au premier mouvement", async () => {
    PublisherManager.get("slJob3").set({ vals: {} });
    const el = await mount({ formDataProvider: "slJob3", name: "vals.grille.pas", min: "1", max: "50", value: "12" });
    expect(input(el).value).toBe("12");
    input(el).value = "20";
    input(el).dispatchEvent(new Event("input"));
    expect((PublisherManager.get("slJob3").get() as { vals: { grille: { pas: number } } }).vals.grille.pas).toBe(20);
  });

  it("display-factor / display-offset : affichage mis à l'échelle, écriture dans l'unité du DataProvider", async () => {
    PublisherManager.get("slEch").set({ op: 0.35, yaw: -0.3, grain: 9 });
    const op = await mount({ formDataProvider: "slEch", name: "op", min: "0.05", max: "1", step: "0.05", "display-factor": "100", unit: "%" });
    const val = (el: SonicSlider) => el.shadowRoot!.querySelector(".val")!.textContent!;
    expect(val(op)).toBe("35\u202f%");
    expect(input(op).getAttribute("aria-valuetext")).toBe("35\u202f%");
    input(op).value = "0.6";
    input(op).dispatchEvent(new Event("input"));
    expect((PublisherManager.get("slEch").get() as { op: number }).op).toBe(0.6);
    await op.updateComplete;
    expect(val(op)).toBe("60\u202f%");
    // Degrés : collés au nombre ; décimales déduites du pas mis à l'échelle (0,1 × 90 = 9 → 0).
    const yaw = await mount({ formDataProvider: "slEch", name: "yaw", min: "-1", max: "1", step: "0.1", "display-factor": "90", unit: "°" });
    expect(val(yaw)).toBe("-27°");
    // Demi-unités : 9 × 0,5 = 4,5 ; decimals explicite.
    const g = await mount({ formDataProvider: "slEch", name: "grain", min: "1", max: "16", step: "1", "display-factor": "0.5", decimals: "1" });
    expect(val(g)).toBe("4,5");
    // Décalage : 0 → 1 (numérotation à partir de 1).
    PublisherManager.get("slEch").set({ i: 0 });
    const i = await mount({ formDataProvider: "slEch", name: "i", min: "0", max: "9", "display-offset": "1" });
    expect(val(i)).toBe("1");
  });

  it("unité séparée par une espace insécable fine, pas de « -0 »", async () => {
    PublisherManager.get("slU").set({ h: 6, t: -0.004 });
    const h = await mount({ formDataProvider: "slU", name: "h", min: "6", max: "9", step: "0.5", unit: "têtes" });
    expect(h.shadowRoot!.querySelector(".val")!.textContent).toBe("6,0\u202ftêtes");
    const t = await mount({ formDataProvider: "slU", name: "t", min: "-1", max: "1", step: "0.1" });
    expect(t.shadowRoot!.querySelector(".val")!.textContent).toBe("0,0");
  });
});
