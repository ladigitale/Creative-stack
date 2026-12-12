import { describe, expect, it } from "vitest";
import jsonata from "./jsonata-shim";
import { contrastColor, contrastRatio, luminance, parseColor } from "./contrast";

describe("contraste WCAG", () => {
  it("lit #rgb, #rrggbb, #rrggbbaa et rgb()", () => {
    expect(parseColor("#fff")).toEqual([1, 1, 1]);
    expect(parseColor("#000000cc")).toEqual([0, 0, 0]);
    expect(parseColor("rgb(255, 0, 0)")).toEqual([1, 0, 0]);
    expect(parseColor("bleu")).toBeNull();
  });

  it("rapports de référence", () => {
    expect(contrastRatio("#000", "#fff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(luminance("#ffffff")).toBeCloseTo(1, 5);
  });

  it("noir ou blanc par défaut, comme contrast-color()", () => {
    expect(contrastColor("#ffef8a")).toBe("#000000");
    expect(contrastColor("#1d1240")).toBe("#ffffff");
  });

  it("première candidate lisible, sinon la plus contrastée", () => {
    expect(contrastColor("#ffffff", ["#ffeb3b", "#1565c0", "#000000"])).toBe("#1565c0");
    expect(contrastColor("#808080", ["#999999", "#707070"], 7)).toBe("#999999");
    expect(contrastColor("#123", "nimporte")).toBe("#ffffff");
  });

  it("$contrastColor et $contrastRatio dans JSONata", async () => {
    const r = await jsonata(`{"texte": $contrastColor(fond), "accent": $contrastColor(fond, ["#d7f23f", "#3b2a8c"]), "ratio": $contrastRatio(fond, "#ffffff")}`).evaluate({ fond: "#f3ede1" });
    expect(r).toEqual({ texte: "#000000", accent: "#3b2a8c", ratio: 1.17 });
  });
});
