import { describe, expect, it } from "vitest";
import { FIRST_PALETTE, PALETTES, PALETTE_NAMES, paletteLab, paletteTones } from "./palettes";

describe("palettes de l'écran", () => {
  it("48 palettes de cinq couleurs, aux noms distincts", () => {
    expect(PALETTES).toHaveLength(48);
    for (const p of PALETTES) expect(p).toMatch(/^\S+( [0-9a-f]{6}){5}$/);
    expect(new Set(PALETTE_NAMES).size).toBe(FIRST_PALETTE + 384);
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
    expect(paletteLab(FIRST_PALETTE + 384)).toBeNull();
  });
});

describe("deux couleurs par calque", () => {
  const all = Array.from({ length: 144 }, (_, i) => paletteTones(FIRST_PALETTE + 144 + i)!);
  it("quatre couleurs de la palette, premier plan détaché du fond", () => {
    expect(PALETTE_NAMES.length).toBe(FIRST_PALETTE + 384);
    all.forEach((t, i) => {
      const name = PALETTE_NAMES[FIRST_PALETTE + 144 + i];
      const five = paletteLab(FIRST_PALETTE + i)!;
      const c = [0, 3, 6, 9].map((k) => [t[k], t[k + 1], t[k + 2]]);
      expect(new Set(c.map(String)).size, name).toBe(4);
      for (const x of c) expect([0, 3, 6, 9, 12].some((k) => x.every((v, j) => v === five[k + j])), name).toBe(true);
      expect(Math.min(Math.abs(c[3][0] - c[0][0]), Math.abs(c[3][0] - c[1][0])), name).toBeGreaterThan(0.1);
    });
    for (let i = 0; i < 48; i++) expect(new Set([0, 48, 96].map((k) => all[i + k].join())).size).toBe(3);
    const changed = Array.from({ length: 48 }, (_, i) => i).filter((i) => all[i].slice(9).join() !== all[i + 96].slice(9).join());
    expect(changed.length).toBeGreaterThan(40);
  });
});

describe("encres et couleurs indexées", () => {
  it("un papier clair et trois encres qui, l'une sur l'autre, vont au sombre", () => {
    for (let i = 0; i < 48; i++) {
      const t = paletteTones(FIRST_PALETTE + 288 + i)!;
      const name = PALETTE_NAMES[FIRST_PALETTE + 288 + i];
      expect(name).toMatch(/ encres$/);
      expect(t.length).toBe(12);
      expect(t[0], name).toBeGreaterThan(0.8);
      expect((t[3] / t[0]) * (t[6] / t[0]) * (t[9] / t[0]), name).toBeLessThan(0.45);
    }
  });
  it("les cinq couleurs de la palette, telles quelles", () => {
    expect(paletteTones(FIRST_PALETTE + 336)).toEqual(paletteLab(FIRST_PALETTE));
    expect(PALETTE_NAMES[FIRST_PALETTE + 383]).toMatch(/ indexées$/);
  });
});

describe("trois couleurs par image", () => {
  const all = Array.from({ length: 144 }, (_, i) => paletteTones(FIRST_PALETTE + i)!);
  const three = (t: Float32Array) => [0, 3, 6].map((k) => [t[k], t[k + 1], t[k + 2]]);
  it("viennent de la palette, se distinguent et gardent un écart de clarté", () => {
    all.forEach((t, i) => {
      const name = PALETTE_NAMES[FIRST_PALETTE + i];
      const five = paletteLab(FIRST_PALETTE + i)!;
      const c = three(t);
      for (const x of c) expect([0, 3, 6, 9, 12].some((k) => x.every((v, j) => v === five[k + j])), name).toBe(true);
      for (const [a, b] of [[0, 1], [1, 2], [0, 2]]) expect(Math.hypot(...c[a].map((v, j) => v - c[b][j])), name).toBeGreaterThan(0.1);
      const l = c.map((x) => x[0]);
      expect(Math.max(...l) - Math.min(...l), name).toBeGreaterThan(0.25);
    });
    expect(paletteTones(3)).toBeNull();
  });
  it("sont sombres, claires ou moyennes à n'importe quelle place, et changent d'un tirage à l'autre", () => {
    const black = all.map((t) => t[0]);
    const white = all.map((t) => t[6]);
    for (const l of [black, white]) {
      expect(l.filter((v) => v < 0.45).length).toBeGreaterThan(15);
      expect(l.filter((v) => v > 0.75).length).toBeGreaterThan(15);
    }
    for (let i = 0; i < 48; i++) expect(new Set([0, 48, 96].map((k) => all[i + k].join())).size).toBe(3);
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
