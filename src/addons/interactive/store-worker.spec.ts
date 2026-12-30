import { afterEach, describe, expect, it, vi } from "vitest";
import { compileReducer } from "./reducer";
import { ReducerWorker, merge } from "./store-worker";
import { STORE_WORKER_SOURCE } from "./store-worker-source";

/** Fait tourner le vrai script du Worker dans la page. */
class FakeWorker {
  onmessage: ((e: { data: unknown }) => void) | null = null;
  onerror: (() => void) | null = null;
  private self: { onmessage?: (e: { data: unknown }) => void; postMessage: (m: unknown) => void };
  constructor() {
    this.self = { postMessage: (m) => this.onmessage?.({ data: structuredClone(m) }) };
    new Function("self", STORE_WORKER_SOURCE)(this.self);
  }
  postMessage(m: unknown) {
    this.self.onmessage!({ data: structuredClone(m) });
  }
  terminate() {}
}

describe("réducteur dans un Worker", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("rend le même résultat que dans la page", async () => {
    vi.stubGlobal("Worker", FakeWorker);
    URL.createObjectURL = () => "blob:x";
    const src = '$merge([$state, {"n": $state.n + $action.payload, "r": $rand($state.n).value, "l": [1..3].{"v": $}}])';
    const w = new ReducerWorker(src);
    const bindings = { action: { type: "a", payload: 4 }, env: {} };
    const back = await w.run({ n: 2 }, bindings);
    const here = await compileReducer(src).evaluate({ n: 2 }, { ...bindings, state: { n: 2 } });
    expect(back!.result).toEqual(JSON.parse(JSON.stringify(here)));
    await expect(new ReducerWorker("$random()").run({}, bindings)).rejects.toThrow(/interdit/);
    w.close();
    expect(await w.run({ n: 1 }, bindings)).toBeNull();
  });

  it("reprend les branches inchangées et garde ce qui a été écrit pendant le calcul", () => {
    const before = { a: { x: 1 }, b: 1, c: "ici" };
    const out = merge({ a: { x: 1 }, b: 2, c: "ici" }, before, { ...before, c: "là" }) as typeof before;
    expect(out.a).toBe(before.a);
    expect(out).toEqual({ a: { x: 1 }, b: 2, c: "là" });
  });
});
