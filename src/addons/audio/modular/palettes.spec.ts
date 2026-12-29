import { describe, expect, it } from "vitest";
import { FIRST_PALETTE, PALETTES, PALETTE_NAMES, paletteLab } from "./palettes";

describe("palettes de l'écran", () => {
  it("48 palettes de cinq couleurs, aux noms distincts", () => {
    expect(PALETTES).toHaveLength(48);
    for (const p of PALETTES) expect(p).toMatch(/^\S+( [0-9a-f]{6}){5}$/);
    expect(new Set(PALETTE_NAMES).size).toBe(FIRST_PALETTE + 96);
  });
  it("chaque palette garde un fort écart de clarté entre ses couleurs", () => {
    PALETTES.forEach((p, i) => {
      const lab = paletteLab(FIRST_PALETTE + i)!;
      const l = [0, 3, 6, 9, 12].map((k) => lab[k]);
      expect(Math.max(...l) - Math.min(...l), p).toBeGreaterThan(0.38);
      expect(Math.min(...l), p).toBeGreaterThan(0);
      expect(Math.max(...l), p).toBeLessThan(1.02);
    });
  });
  it("le blanc reste neutre, les accords calculés n'ont pas de palette", () => {
    const snow = paletteLab(PALETTE_NAMES.indexOf("Sérigraphie"))!;
    expect(snow[12]).toBeCloseTo(0.98, 1);
    expect(Math.abs(snow[13]) + Math.abs(snow[14])).toBeLessThan(0.01);
    expect(paletteLab(2)).toBeNull();
    expect(paletteLab(FIRST_PALETTE + 48)).toEqual(paletteLab(FIRST_PALETTE));
    expect(paletteLab(FIRST_PALETTE + 96)).toBeNull();
  });
});

it("l'en-tête commun compile aussi pour les sommets : rien de propre aux pixels", async () => {
  const { readFileSync } = await import("node:fs");
  const src = readFileSync("src/addons/audio/modular/image.ts", "utf8");
  const head = src.slice(src.indexOf("const float TAU"), src.indexOf("vec2 hash2")).replace(/^#define.*$|\/\/.*$/gm, "");
  expect(head.length).toBeGreaterThan(500);
  expect(head).not.toMatch(/gl_FragCoord|\bu\b|dFdx|dFdy|fwidth/);
});

it("un grand patch garde ses derniers câbles : l'écran reste relié", async () => {
  const { readRack } = await import("./core");
  const modules = [...Array.from({ length: 250 }, (_, i) => ({ id: String(i + 1), type: "mix" })), { id: "900", type: "iplas" }, { id: "901", type: "screen" }];
  const cables = Array.from({ length: 249 }, (_, i) => ["1", "2"].map((k) => ({ from: `${i + 1}.oout`, to: `${i + 2}.${k}` }))).flat();
  const rack = readRack({ modules, cables: [...cables, { from: "900.oimg", to: "901.img" }] });
  expect(rack.cables.length).toBe(499);
  expect(rack.cables.at(-1)).toMatchObject({ from: "900.oimg", to: "901.img" });
});
