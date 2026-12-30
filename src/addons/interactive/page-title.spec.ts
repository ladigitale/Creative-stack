import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { pageTitle, type SonicPageTitle } from "./page-title";

describe("sonic-page-title", () => {
  beforeEach(() => {
    document.title = "Radio";
    set("ptitre", { nom: "Un" });
  });
  afterEach(() => (document.body.innerHTML = ""));

  it("compose le titre", () => {
    expect(["Un", "", undefined, "Radio", { a: 1 }].map((v) => pageTitle(v, "Radio"))).toEqual(["Un — Radio", "Radio", "Radio", "Radio", "Radio"]);
  });

  it("suit la valeur et rend l'ancien titre", async () => {
    document.body.innerHTML = '<sonic-page-title from="ptitre.nom"></sonic-page-title>';
    const el = document.querySelector("sonic-page-title") as SonicPageTitle;
    await el.updateComplete;
    expect(document.title).toBe("Un — Radio");
    set("ptitre.nom", "Deux");
    expect(document.title).toBe("Deux — Radio");
    el.remove();
    expect(document.title).toBe("Radio");
  });
});
