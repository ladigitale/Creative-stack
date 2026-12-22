import { describe, expect, it } from "vitest";
import { encodeOnnx } from "./onnx";

type Field = { field: number; value: number | Uint8Array };

/** Lecteur protobuf minimal, indépendant de l'écriture. */
function decode(b: Uint8Array): Field[] {
  const out: Field[] = [];
  let at = 0;
  const varint = () => {
    let v = 0n, shift = 0n;
    for (;;) {
      const x = b[at++];
      v |= BigInt(x & 127) << shift;
      shift += 7n;
      if (x < 128) return Number(BigInt.asIntN(64, v));
    }
  };
  while (at < b.length) {
    const key = varint();
    const field = key >> 3, wire = key & 7;
    if (wire === 0) out.push({ field, value: varint() });
    else if (wire === 5) {
      out.push({ field, value: new DataView(b.buffer, b.byteOffset + at, 4).getFloat32(0, true) });
      at += 4;
    } else {
      const n = varint();
      out.push({ field, value: b.subarray(at, at + n) });
      at += n;
    }
  }
  return out;
}
const all = (f: Field[], n: number) => f.filter((x) => x.field === n).map((x) => x.value);
const sub = (f: Field[], n: number) => all(f, n).map((v) => decode(v as Uint8Array));
const str = (v: unknown) => new TextDecoder().decode(v as Uint8Array);

const model = () => ({
  name: "réseau",
  inputs: [{ name: "xy", shape: ["N", 2] }],
  outputs: [{ name: "out", shape: ["N", 200] }],
  tensors: [{ name: "w", shape: [1, 2], data: [0.1, -2] }],
  nodes: [
    { op: "Gemm", inputs: ["xy", "w"], outputs: ["z"], attributes: { transB: 1, alpha: { float: 1 }, axis: -1 } },
    { op: "Clip", inputs: ["z", ""], outputs: ["out"], attributes: { ints: [1, 2], mode: "m" } },
  ] as Record<string, unknown>[],
});

describe("encodeOnnx", () => {
  it("écrit graphe, poids, ports et attributs aux champs du format", () => {
    const file = decode(encodeOnnx(model()));
    expect(all(file, 1)).toEqual([8]);
    expect(all(sub(file, 8)[0], 2)).toEqual([13]);
    const graph = sub(file, 7)[0];
    expect(str(all(graph, 2)[0])).toBe("réseau");
    const [gemm, clip] = sub(graph, 1);
    expect(all(gemm, 1).map(str)).toEqual(["xy", "w"]);
    expect(str(all(gemm, 4)[0])).toBe("Gemm");
    const [transB, alpha, axis] = sub(gemm, 5);
    expect([all(transB, 3)[0], all(transB, 20)[0]]).toEqual([1, 2]);
    expect([all(alpha, 2)[0], all(alpha, 20)[0]]).toEqual([1, 1]);
    expect(all(axis, 3)).toEqual([-1]);
    expect(all(clip, 1).map(str)).toEqual(["z", ""]);
    expect(all(sub(clip, 5)[0], 8)).toEqual([1, 2]);
    const w = sub(graph, 5)[0];
    expect(all(w, 1)).toEqual([1, 2]);
    const raw = all(w, 9)[0] as Uint8Array;
    expect(Array.from(new Float32Array(raw.slice().buffer))).toEqual([Math.fround(0.1), -2]);
    const dims = sub(sub(sub(sub(graph, 12)[0], 2)[0], 1)[0], 2)[0];
    expect(dims.map((d) => decode(d.value as Uint8Array)[0].field)).toEqual([2, 1]);
    expect(decode(dims[1].value as Uint8Array)[0].value).toBe(200);
  });

  it("refuse une description incohérente avec une raison lisible", () => {
    const bad = (change: (m: ReturnType<typeof model>) => void) => () => { const m = model(); change(m); encodeOnnx(m); };
    expect(() => encodeOnnx(null)).toThrow("aucun nœud");
    expect(bad((m) => m.tensors[0].data.pop())).toThrow("1 valeurs au lieu de 2");
    expect(bad((m) => { m.tensors[0].data[0] = NaN; })).toThrow("pas un nombre");
    expect(bad((m) => { m.nodes[0].inputs = ["zz"]; })).toThrow("inconnu");
    expect(bad((m) => { m.outputs[0].name = "rien"; })).toThrow("calculée par aucun nœud");
    expect(bad((m) => { m.outputs = []; })).toThrow("aucune sortie");
  });
});
