import { describe, expect, it } from "vitest";
import { findFaces, loadCascade } from "./faces";
import { eventsOf, photosOf, recent, stretch } from "./news";

const now = Date.parse("2026-12-30T05:00:00Z");
const page = (title: string, over: Record<string, unknown> = {}, repo = "shared") => ({ title: `File:${title}`, imagerepository: repo, imageinfo: [{ timestamp: "2026-12-28T10:00:00Z", width: 3000, height: 2000, mime: "image/jpeg", ...over }] });

describe("ACTU : photos de l'actualité", () => {
  it("garde les événements, ni les personnes ni les pays", () => {
    const t = ["Cuba", "Clint Eastwood", "Deaths in 2026", "2026 Yemen offensives", "2026–27 North American winter", "Haitian crisis", "United Nations", "List of protests", "2026 Yemen offensives"];
    expect(eventsOf(t, new Date(now))).toEqual(["2026 Yemen offensives", "2026–27 North American winter", "Haitian crisis"]);
    // en janvier, l'année d'avant compte encore
    expect(eventsOf(["2026 Yemen offensives"], new Date("2027-01-03"))).toHaveLength(1);
  });

  it("garde les photos larges, récentes et libres", () => {
    const good = ["Rally in Paris.jpg", "Shipyard.jpg", "Storm.jpg", "Clouds.jpg", "Port.jpg", "March.jpg", "Street.jpg", "Snow.jpg"].map((t) => page(t));
    const bad = [page("Tall.jpg", { height: 4000 }), page("Location map.jpg"), page("Minister 2025 (cropped).jpg"), page("Flag of Cuba.svg", { mime: "image/svg+xml" }), page("Old.jpg", { timestamp: "2012-01-01T00:00:00Z" }), page("Tiny.jpg", { width: 300, height: 200 }), page("Fair use.jpg", {}, "local"), page("US casualties.jpg")];
    expect(recent([...bad, ...good], now).sort()).toEqual(good.map((p) => p.title).sort());
  });

  it("garde l'auteur et la licence, refuse sans licence, portrait déclaré ou autre hôte", () => {
    const info = (meta: Record<string, string>, thumburl = "https://thumb.wikimedia.org/a.jpg") => ({ title: "File:A.jpg", imageinfo: [{ thumburl, descriptionurl: "https://commons.wikimedia.org/wiki/File:A.jpg", extmetadata: Object.fromEntries(Object.entries(meta).map(([k, value]) => [k, { value }])) }] });
    const ok = { Artist: '<a href="//x">Ann &amp; Bob</a>', LicenseShortName: "CC BY-SA 4.0", Categories: "Protests in Paris" };
    expect(photosOf([info(ok)], ["File:A.jpg"])).toEqual([{ title: "A", by: "Ann & Bob", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:A.jpg", src: "https://thumb.wikimedia.org/a.jpg" }]);
    for (const p of [info({ Artist: "x" }), info({ ...ok, Categories: "Portrait photographs of men" }), info({ ...ok, Categories: "Paris|1960 births" }), info(ok, "https://ailleurs.example/a.jpg")]) expect(photosOf([p], ["File:A.jpg"])).toEqual([]);
  });

  it("étale les gris sans toucher à l'opacité", () => {
    const px = new Uint8ClampedArray(400);
    for (let i = 0; i < 100; i++) px.set([100 + i / 2, 100 + i / 2, 100 + i / 2, 255], i * 4);
    stretch(px);
    expect(px[0]).toBeLessThan(5);
    expect(px[396]).toBeGreaterThan(140);
    expect(px[3]).toBe(255);
  });

  it("ne voit pas de visage dans du bruit ni dans un dégradé", async () => {
    const c = await loadCascade();
    let seed = 7;
    const noise = Uint8Array.from({ length: 240 * 160 }, () => (seed = (seed * 16807) % 2147483647) & 255);
    const ramp = Uint8Array.from({ length: 240 * 160 }, (_, i) => i % 240);
    for (const g of [noise, ramp]) expect(findFaces(c, g, 240, 160, 30).filter((f) => f.q > 4)).toEqual([]);
  });
});
