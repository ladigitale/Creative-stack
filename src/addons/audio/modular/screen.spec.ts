import { describe, expect, it } from "vitest";
import { struggling, wallpaper } from "./screen";

describe("struggling", () => {
  it("attend que la définition soit au plus bas et que la lenteur dure", () => {
    expect(struggling(200, 60, 0.3)).toBe(true);
    expect(struggling(200, 60, 0.5)).toBe(false);
    expect(struggling(100, 60, 0.3)).toBe(false);
    expect(struggling(200, 33, 0.3)).toBe(false);
  });
});

describe("wallpaper", () => {
  it("garde les pixels de l'écran et ses proportions, sans dépasser la limite", () => {
    expect(wallpaper(1290, 2796)).toEqual({ width: 1290, height: 2796 });
    expect(wallpaper(5120, 2880)).toEqual({ width: 4096, height: 2304 });
  });
});
