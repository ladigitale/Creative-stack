import { afterEach, describe, expect, it } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./macros";
import "./rack";
import type { SonicModularMacros } from "./macros";
import type { SonicModularRack } from "./rack";

const later = () => new Promise((r) => setTimeout(r, 30));

describe("textes traduits du synthé", () => {
  afterEach(() => document.body.replaceChildren());

  it("la façade suit le DataProvider `words`, un texte absent reste en français", async () => {
    set("rackMots", { modules: [{ id: "1", type: "strum", p: {} }, { id: "2", type: "sub", p: {} }], cables: [] } as never);
    set("mots", {} as never);
    const el = document.createElement("sonic-modular-rack") as SonicModularRack;
    el.rack = "rackMots";
    el.words = "mots";
    document.body.append(el);
    await later();
    const heads = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>("button.name")].map((b) => [b.textContent, b.title]);
    expect(heads()).toContainEqual(["SUB", "Une et deux octaves en dessous"]);
    expect(heads().map((x) => x[0])).toContain("ÉGRÈNE");
    set("mots", { "ÉGRÈNE": "STRUM", "Une et deux octaves en dessous": "One and two octaves below" } as never);
    await later();
    expect(heads()).toContainEqual(["SUB", "One and two octaves below"]);
    expect(heads().map((x) => x[0])).toContain("STRUM");
    set("mots", {} as never);
    await later();
    expect(heads().map((x) => x[0])).toContain("ÉGRÈNE");
  });

  it("les valeurs prennent la place de %", async () => {
    set("mots2", { "% réglages au plus par macro.": "% settings at most per macro." } as never);
    const el = document.createElement("sonic-modular-macros") as SonicModularMacros;
    el.words = "mots2";
    document.body.append(el);
    await later();
    const tr = (el as unknown as { tr: (t: string, v?: number) => string }).tr;
    expect(tr("% réglages au plus par macro.", 12)).toBe("12 settings at most per macro.");
    expect(tr("Piste %", 3)).toBe("Piste 3");
    expect(tr("constructor")).toBe("constructor");
  });
});
