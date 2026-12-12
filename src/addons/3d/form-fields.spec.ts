import { describe, expect, it } from "vitest";
import { formFields } from "./form-fields";
import type { FormBindHost } from "./form-params";

describe("formFields.applyAsset", () => {
  it("ne recharge pas quand le même asset est republié", () => {
    const host = { asset: null, glb: "", src: "" } as unknown as FormBindHost;
    expect(formFields.applyAsset(host, { asset: { kind: "glb", url: "blob:a" }, status: "running" })).toBe(true);
    expect(formFields.applyAsset(host, { asset: { kind: "glb", url: "blob:a" }, status: "ready" })).toBe(false);
    expect(formFields.applyAsset(host, { asset: { kind: "glb", url: "blob:b" } })).toBe(true);
    expect(host.asset?.url).toBe("blob:b");
  });
});
