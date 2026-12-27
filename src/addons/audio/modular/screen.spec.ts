import { describe, expect, it } from "vitest";
import { struggling } from "./screen";

describe("struggling", () => {
  it("attend que la définition soit au plus bas et que la lenteur dure", () => {
    expect(struggling(200, 60, 0.3)).toBe(true);
    expect(struggling(200, 60, 0.5)).toBe(false);
    expect(struggling(100, 60, 0.3)).toBe(false);
    expect(struggling(200, 33, 0.3)).toBe(false);
  });
});
