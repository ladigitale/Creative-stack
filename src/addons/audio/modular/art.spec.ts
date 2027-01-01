import { describe, expect, it } from "vitest";
import { ART_COUNT, FIRST, photosOf, stretch, WORKS, worksOf } from "./art";

describe("ART : tableaux du domaine public", () => {
  it("change de tableaux chaque jour, sans doublon", () => {
    expect(new Set([...FIRST, ...WORKS]).size).toBe(FIRST.length + WORKS.length);
    const [a, b] = [worksOf(20000), worksOf(20001)];
    for (const d of [a, b]) expect(new Set(d).size).toBe(44);
    expect(a.slice(0, ART_COUNT)).not.toEqual(b.slice(0, ART_COUNT));
    expect(worksOf(20000)).toEqual(a);
    // œuvres de femmes et art engagé : au moins vingt des vingt-quatre du jour
    for (const d of [a, b]) expect(d.slice(0, ART_COUNT).filter((w) => FIRST.includes(w)).length).toBe(20);
  });

  it("garde l'auteur et la licence, refuse sans licence, hors de Commons, trop long ou autre hôte", () => {
    const page = (over: Record<string, unknown> = {}, meta: Record<string, string> = { Artist: '<a href="//x">Ann &amp; Bob</a>', LicenseShortName: "Public domain", ObjectName: "<i>Vague</i>" }, repo = "shared") => ({
      title: "File:A b.jpg",
      imagerepository: repo,
      imageinfo: [{ width: 3000, height: 2000, mime: "image/jpeg", thumburl: "https://upload.wikimedia.org/a.jpg", descriptionurl: "https://commons.wikimedia.org/wiki/File:A_b.jpg", extmetadata: Object.fromEntries(Object.entries(meta).map(([k, value]) => [k, { value }])), ...over }],
    });
    expect(photosOf([page()], ["A_b.jpg"])).toEqual([{ title: "Vague", by: "Ann & Bob", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:A_b.jpg", src: "https://upload.wikimedia.org/a.jpg" }]);
    for (const p of [page({}, { Artist: "x" }), page({}, undefined, "local"), page({ width: 30000 }), page({ mime: "image/svg+xml" }), page({ thumburl: "https://ailleurs.example/a.jpg" })]) expect(photosOf([p], ["A_b.jpg"])).toEqual([]);
  });

  it("étale les gris sans toucher à l'opacité", () => {
    const px = new Uint8ClampedArray(400);
    for (let i = 0; i < 100; i++) px.set([100 + i / 2, 100 + i / 2, 100 + i / 2, 255], i * 4);
    stretch(px);
    expect(px[0]).toBeLessThan(5);
    expect(px[396]).toBeGreaterThan(140);
    expect(px[3]).toBe(255);
  });
});
