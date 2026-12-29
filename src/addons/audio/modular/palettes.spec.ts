import { describe, expect, it } from "vitest";
import { spread } from "./image";
import { FIRST_PALETTE, PALETTES, PALETTE_NAMES, paletteLab, paletteTones } from "./palettes";

describe("palettes de l'écran", () => {
  it("48 palettes de cinq couleurs, aux noms distincts", () => {
    expect(PALETTES).toHaveLength(48);
    for (const p of PALETTES) expect(p).toMatch(/^\S+( [0-9a-f]{6}){5}$/);
    expect(new Set(PALETTE_NAMES).size).toBe(FIRST_PALETTE + 144);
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
    expect(paletteLab(FIRST_PALETTE + 144)).toBeNull();
  });
});

describe("trois tons au plus", () => {
  it("vont du sombre au clair, sans noir ni blanc étranger à la palette", () => {
    for (let i = 0; i < 144; i++) {
      const t = paletteTones(FIRST_PALETTE + i)!;
      expect(t).toHaveLength(9);
      expect(t[0], PALETTE_NAMES[FIRST_PALETTE + i]).toBeLessThan(t[3]);
      expect(t[3], PALETTE_NAMES[FIRST_PALETTE + i]).toBeLessThan(t[6]);
      expect(t[6] - t[0]).toBeGreaterThan(0.3);
      for (const k of [0, 6]) expect(Math.hypot(t[k + 1], t[k + 2]), PALETTE_NAMES[FIRST_PALETTE + i]).toBeGreaterThan(0.001);
    }
    expect(paletteTones(3)).toBeNull();
  });
  it("les niveaux étirent une image pâle ou sombre, pas une image unie", () => {
    const px = (f: (i: number) => number) => Uint8Array.from({ length: 512 }, (_, i) => (i < 256 ? f(i >> 2) : 0));
    const [lo, gain] = spread(px((i) => 160 + i));
    expect(lo).toBeGreaterThan(0.55);
    expect(gain).toBeGreaterThan(3.5);
    expect(spread(px(() => 128))[1]).toBeCloseTo(5);
    // surtout claire : la courbe redonne de la place aux tons sombres
    expect(spread(px((i) => (i < 8 ? 0 : 230)))[2]).toBeGreaterThan(1);
    expect(spread(px((i) => (i < 50 ? 10 : 250)))[2]).toBeLessThan(1);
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
