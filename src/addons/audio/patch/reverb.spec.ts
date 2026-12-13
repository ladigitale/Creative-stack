import { describe, expect, it } from "vitest";
import { reverbNetwork } from "./nodes";

/* Faux contexte : garde les nœuds créés et leurs connexions, refuse le ConvolverNode. */
type FakeNode = { kind: string; outs: FakeNode[]; [k: string]: unknown };

class Ctx {
  sampleRate = 48000;
  nodes: FakeNode[] = [];
  private make(kind: string, extra: Record<string, unknown> = {}): FakeNode {
    const n: FakeNode = {
      kind,
      outs: [],
      ...extra,
      connect(to: FakeNode) {
        n.outs.push(to);
        return to;
      },
    };
    this.nodes.push(n);
    return n;
  }
  createGain() {
    return this.make("gain", { gain: { value: 1 } });
  }
  createDelay(max: number) {
    return this.make("delay", { max, delayTime: { value: 0 } });
  }
  createIIRFilter(ff: number[], fb: number[]) {
    return this.make("iir", { ff, fb });
  }
  createChannelMerger() {
    return this.make("merger");
  }
  createConvolver(): never {
    throw new Error("ConvolverNode interdit");
  }
}

function build(size: number, damp: number) {
  const ac = new Ctx();
  const created: unknown[] = [];
  const net = reverbNetwork(ac as unknown as BaseAudioContext, size, damp, (n) => {
    created.push(n);
    return n;
  });
  return { ac, net, created };
}

/** Nœuds atteints depuis les sorties de `from` sans traverser de retard (le retard d'arrivée est inclus). */
function reachUntilDelay(from: FakeNode): Set<FakeNode> {
  const seen = new Set<FakeNode>();
  const stack = [...from.outs];
  while (stack.length) {
    const n = stack.pop()!;
    if (seen.has(n)) continue;
    seen.add(n);
    if (n.kind !== "delay") stack.push(...n.outs);
  }
  return seen;
}

describe("sonic-reverb : réverbération algorithmique en nœuds natifs", () => {
  it("n'utilise pas de ConvolverNode et suit chaque nœud créé pour la libération", () => {
    const { ac, net, created } = build(1.4, 0.6);
    expect(ac.nodes.length).toBeGreaterThan(0);
    expect(created.length).toBe(ac.nodes.length);
    expect(ac.nodes.some((n) => n.kind === "delay")).toBe(true);
    expect((net.output as unknown as FakeNode).kind).toBe("merger");
  });

  it("chaque boucle passe par un seul retard (pas de lignes bouclées entre elles, qui divergent dans Chrome)", () => {
    const { ac } = build(3, 0.5);
    // sans les retards, le graphe n'a plus de cycle
    const state = new Map<FakeNode, number>();
    const visit = (n: FakeNode): void => {
      state.set(n, 1);
      for (const m of n.outs) {
        if (m.kind === "delay") continue;
        expect(state.get(m), "cycle sans retard").not.toBe(1);
        if (!state.has(m)) visit(m);
      }
      state.set(n, 2);
    };
    for (const n of ac.nodes) if (n.kind !== "delay" && !state.has(n)) visit(n);
    // aucun couple de retards ne s'atteint mutuellement
    const delays = ac.nodes.filter((n) => n.kind === "delay");
    const reach = new Map(delays.map((d) => [d, reachUntilDelay(d)]));
    for (const a of delays) for (const b of delays) if (a !== b) expect(reach.get(a)!.has(b) && reach.get(b)!.has(a)).toBe(false);
    // et chaque retard est bien dans une boucle avec lui-même (peigne, passe-tout)
    for (const d of delays) expect(reach.get(d)!.has(d)).toBe(true);
  });

  it("gain de boucle < 1 : décroissance de 60 dB en size-s secondes, passe-bas de gain unité au continu", () => {
    for (const [size, damp] of [
      [0.1, 0],
      [1.4, 0.6],
      [10, 1],
    ]) {
      const { ac } = build(size, damp);
      for (const d of ac.nodes.filter((n) => n.kind === "delay")) {
        const ms = (d.delayTime as { value: number }).value * 1000;
        expect(ms).toBeGreaterThan(128 / 44100 * 1000); // au moins un bloc de rendu dans une boucle
        expect(ms / 1000).toBeLessThanOrEqual(d.max as number);
      }
      for (const f of ac.nodes.filter((n) => n.kind === "iir")) {
        const [b0] = f.ff as number[];
        const [, a1] = f.fb as number[];
        expect(-a1).toBeGreaterThanOrEqual(0);
        expect(-a1).toBeLessThan(1);
        expect(b0 / (1 + a1)).toBeCloseTo(1, 9);
        // boucle du peigne : iir → gain de rebouclage → somme → retard
        const loopDelay = (o: FakeNode) => o.outs[0]?.outs.find((y) => y.kind === "delay" && y.outs.includes(f));
        const fb = f.outs.find((o) => o.kind === "gain" && loopDelay(o))!;
        const g = (fb.gain as { value: number }).value;
        const delay = loopDelay(fb)!;
        const ms = (delay.delayTime as { value: number }).value * 1000;
        expect(g).toBeLessThan(1);
        expect(20 * Math.log10(g) * (size * 1000 / ms)).toBeCloseTo(-60, 6);
      }
    }
  });
});
