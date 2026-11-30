import { describe, expect, it } from "vitest";
import { isDataTextureValue, parseDataTexture } from "./data-texture";
import { parseChannelSource } from "./gl-runtime";

describe("parseDataTexture", () => {
  it("décode `nibbles` (1 chiffre hexa par valeur, étiré sur 0…255) avec 3 canaux, alpha à 255", () => {
    const t = parseDataTexture({ width: 2, height: 1, channels: 3, nibbles: "1f0" + "a05" });
    expect(t).not.toBeNull();
    expect([...t!.bytes]).toEqual([17, 255, 0, 255, 170, 0, 85, 255]);
  });

  it("décode `hex` (2 chiffres par valeur) et `data` (nombres bornés à 0…255)", () => {
    expect([...parseDataTexture({ width: 1, height: 1, hex: "ff0080c0" })!.bytes]).toEqual([255, 0, 128, 192]);
    expect([...parseDataTexture({ width: 1, height: 1, channels: 1, data: [300] })!.bytes]).toEqual([255, 0, 0, 255]);
    expect([...parseDataTexture({ width: 1, height: 1, data: [-4, 1.6, "x", 7] })!.bytes]).toEqual([0, 2, 0, 7]);
  });

  it("complète les valeurs manquantes par 0 et ignore celles en trop", () => {
    const t = parseDataTexture({ width: 2, height: 1, channels: 1, nibbles: "f" });
    expect([...t!.bytes]).toEqual([255, 0, 0, 255, 0, 0, 0, 255]);
    expect(parseDataTexture({ width: 1, height: 1, channels: 1, nibbles: "123" })!.bytes[0]).toBe(17);
  });

  it("refuse ce qui n'est pas une texture de données (MediaRef, tailles invalides, chaîne non hexadécimale)", () => {
    expect(parseDataTexture({ url: "https://example.test/a.png", width: 4, height: 4 })).toBeNull();
    expect(parseDataTexture({ width: 0, height: 4, data: [] })).toBeNull();
    expect(parseDataTexture({ width: 2048, height: 1, data: [] })).toBeNull();
    expect(parseDataTexture({ width: 1, height: 1, hex: "zz" })).toBeNull();
    expect(parseDataTexture("dp-data:channel0")).toBeNull();
    expect(isDataTextureValue({ width: 16, height: 33, nibbles: "" })).toBe(true);
  });
});

describe("parseChannelSource — texture de données", () => {
  it("reconnaît la clé `dp-data:` (pas une URL)", () => {
    expect(parseChannelSource("dp-data:channel0", "")).toEqual({ kind: "data", key: "dp-data:channel0" });
    // Un canal de passe vide hérite de `channelN` : la texture de données reste une texture de données.
    expect(parseChannelSource("", "dp-data:channel1")).toEqual({ kind: "data", key: "dp-data:channel1" });
  });
});
