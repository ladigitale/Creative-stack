import { describe, expect, it } from "vitest";
import { encodeWav } from "./wav";

describe("encodeWav", () => {
  it("écrit l'en-tête et les échantillons entrelacés, bornés", () => {
    const b = encodeWav([new Float32Array([0, 1, -2]), new Float32Array([0.5, -1, 0])], 48000);
    const v = new DataView(b.buffer);
    expect(new TextDecoder().decode(b.slice(0, 4)) + new TextDecoder().decode(b.slice(8, 12))).toBe("RIFFWAVE");
    expect([v.getUint16(22, true), v.getUint32(24, true), v.getUint32(28, true), v.getUint32(40, true), b.length]).toEqual([2, 48000, 192000, 12, 56]);
    expect([0, 1, 2, 3, 4, 5].map((i) => v.getInt16(44 + i * 2, true))).toEqual([0, 16383, 32767, -32768, -32768, 0]);
  });
});
