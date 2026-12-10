import { describe, expect, it } from "vitest";
import { dropMessage, dropStateFor, movedBeyond, pickDropZone, type DropZoneInfo } from "./drag-core";

const zone = (id: string, left: number, top: number, w: number, h: number, extra: Partial<DropZoneInfo> = {}): DropZoneInfo => ({
  id,
  group: "agenda",
  disabled: false,
  rect: { left, top, right: left + w, bottom: top + h },
  ...extra,
});

describe("glisser-déposer : zone survolée", () => {
  const zones = [zone("lun_09", 0, 0, 100, 60), zone("lun_10", 0, 60, 100, 60, { disabled: true }), zone("autre", 0, 0, 100, 60, { group: "x" })];

  it("trouve la zone du groupe sous le pointeur", () => {
    expect(pickDropZone(zones, 50, 30, "agenda")?.id).toBe("lun_09");
    expect(pickDropZone(zones, 50, 90, "agenda")?.id).toBe("lun_10");
    expect(pickDropZone(zones, 500, 30, "agenda")).toBeNull();
    expect(pickDropZone(zones, 50, 30, "x")?.id).toBe("autre");
  });

  it("la plus petite zone gagne quand elles se chevauchent", () => {
    const nested = [zone("grand", 0, 0, 400, 400), zone("petit", 10, 10, 50, 50)];
    expect(pickDropZone(nested, 20, 20, "agenda")?.id).toBe("petit");
  });

  it("distingue origine, zone libre, zone refusée et vide", () => {
    expect(dropStateFor(null, "lun_09")).toBe("none");
    expect(dropStateFor(zones[0], "lun_09")).toBe("origin");
    expect(dropStateFor(zones[0], "mar_09")).toBe("valid");
    expect(dropStateFor(zones[1], "mar_09")).toBe("blocked");
  });

  it("message de l'étiquette", () => {
    const t = { hint: "Glisse ici", origin: "Origine", blocked: "Occupé" };
    expect(dropMessage("valid", "Jeudi · 14 h", t)).toBe("→ Jeudi · 14 h");
    expect(dropMessage("blocked", "x", t)).toBe("Occupé");
    expect(dropMessage("origin", "x", t)).toBe("Origine");
    expect(dropMessage("none", "", t)).toBe("Glisse ici");
  });

  it("seuil de déplacement", () => {
    expect(movedBeyond(3, 3, 5)).toBe(false);
    expect(movedBeyond(4, 4, 5)).toBe(true);
  });
});
