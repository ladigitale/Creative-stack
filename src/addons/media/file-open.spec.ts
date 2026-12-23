import { afterEach, describe, expect, it, vi } from "vitest";
import { dp } from "@supersoniks/concorde/core/utils/PublisherProxy";
import "./index";

describe("sonic-file-open : multiple", () => {
  afterEach(() => { document.body.innerHTML = ""; vi.restoreAllMocks(); });
  const open = async (multiple: boolean) => {
    let n = 0;
    URL.createObjectURL = vi.fn(() => `blob:${++n}`);
    URL.revokeObjectURL = vi.fn();
    const el = document.createElement("sonic-file-open");
    el.setAttribute("ref-provider", "fo");
    el.toggleAttribute("multiple", multiple);
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const input = el.shadowRoot!.querySelector("input")!;
    const files = ["a", "b", "c"].map((x) => new File([x], `${x}.txt`, { type: "text/plain" }));
    Object.defineProperty(input, "files", { value: files });
    input.dispatchEvent(new Event("change"));
    const last = multiple ? "c.txt" : "a.txt";
    const name = () => (dp("fo") as unknown as { get(): { name?: string } | null }).get()?.name;
    for (let i = 0; i < 100 && name() !== last; i++) await new Promise((r) => setTimeout(r, 5));
    await new Promise((r) => setTimeout(r, 20));
    expect(name()).toBe(last);
    return { input, n };
  };

  it("ouvre tous les fichiers et garde leurs adresses", async () => {
    const { input, n } = await open(true);
    expect(input.multiple).toBe(true);
    expect(n).toBe(3);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });

  it("sans `multiple`, un seul", async () => {
    expect((await open(false)).n).toBe(1);
  });
});
