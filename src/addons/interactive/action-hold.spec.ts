import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "./action";
import { registerStore, unregisterStore, type SonicActionMessage } from "./registry";

describe("sonic-action : hold-repeat", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const mount = async (id: string) => {
    const got: SonicActionMessage[] = [];
    registerStore({ id, dispatch: (a: SonicActionMessage) => got.push(a) } as never);
    const act = document.createElement("sonic-action");
    act.setAttribute("target", id);
    act.setAttribute("type", "go");
    act.setAttribute("hold-repeat", "100,50");
    const child = document.createElement("div");
    const icon = document.createElement("span");
    child.appendChild(icon);
    act.appendChild(child);
    document.body.appendChild(act);
    await (act as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const ev = (type: string, init: Record<string, unknown> = {}) => {
      const e = new Event(type, { bubbles: type !== "pointerleave", composed: true });
      Object.assign(e, { pointerId: 1, button: 0, ...init });
      return e;
    };
    return { got, act, child, icon, ev, done: () => { act.remove(); unregisterStore(id); } };
  };

  it("répète tant que l'appui dure, puis s'arrête au relâchement sur le bouton", async () => {
    const t = await mount("holdA");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(260);
    expect(t.got).toHaveLength(5);
    t.icon.dispatchEvent(t.ev("pointerup"));
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(5);
    t.done();
  });

  it("marque les répétitions (repeat: true), pas le premier appui", async () => {
    const t = await mount("holdR");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(160);
    expect(t.got.map((a) => a.repeat === true)).toEqual([false, true, true]);
    t.icon.dispatchEvent(t.ev("pointerup"));
    t.done();
  });

  it("s'arrête quand on relâche hors du bouton", async () => {
    const t = await mount("holdB");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(160);
    const n = t.got.length;
    document.body.dispatchEvent(t.ev("pointerup"));
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(n);
    t.done();
  });

  it("s'arrête quand le pointeur quitte le bouton, pas quand il quitte l'icône", async () => {
    const t = await mount("holdC");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    t.icon.dispatchEvent(t.ev("pointerleave"));
    await vi.advanceTimersByTimeAsync(160);
    expect(t.got.length).toBeGreaterThan(1);
    const n = t.got.length;
    t.child.dispatchEvent(t.ev("pointerleave"));
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(n);
    t.done();
  });

  it("un second appui remplace le premier : un seul relâchement arrête tout", async () => {
    const t = await mount("holdD");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(160);
    t.icon.dispatchEvent(t.ev("pointerdown", { pointerId: 2 }));
    await vi.advanceTimersByTimeAsync(160);
    window.dispatchEvent(t.ev("pointerup", { pointerId: 1 }));
    await vi.advanceTimersByTimeAsync(60);
    expect(t.got.length).toBeGreaterThan(0);
    window.dispatchEvent(t.ev("pointerup", { pointerId: 2 }));
    const n = t.got.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(n);
    t.done();
  });

  it("s'arrête quand la fenêtre perd le focus ou quand l'élément est retiré", async () => {
    const t = await mount("holdE");
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(160);
    window.dispatchEvent(new Event("blur"));
    const n = t.got.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(n);
    t.icon.dispatchEvent(t.ev("pointerdown"));
    await vi.advanceTimersByTimeAsync(160);
    t.act.remove();
    const m = t.got.length;
    await vi.advanceTimersByTimeAsync(500);
    expect(t.got).toHaveLength(m);
    unregisterStore("holdE");
  });
  it("annule le touchstart en mode appui (loupe et sélection d'iOS), pas en mode clic", async () => {
    const t = await mount("holdT");
    const ts = new Event("touchstart", { bubbles: true, composed: true, cancelable: true });
    t.icon.dispatchEvent(ts);
    expect(ts.defaultPrevented).toBe(true);
    t.act.removeAttribute("hold-repeat");
    await (t.act as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const ts2 = new Event("touchstart", { bubbles: true, composed: true, cancelable: true });
    t.icon.dispatchEvent(ts2);
    expect(ts2.defaultPrevented).toBe(false);
    t.done();
  });
});
