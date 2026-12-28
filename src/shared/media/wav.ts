/** WAV PCM 16 bits, canaux entrelacés. */
export function encodeWav(channels: Float32Array[], rate: number): Uint8Array {
  const n = channels[0]?.length ?? 0;
  const c = Math.max(1, channels.length);
  const bytes = new Uint8Array(44 + n * c * 2);
  const v = new DataView(bytes.buffer);
  const text = (at: number, s: string) => [...s].forEach((ch, i) => v.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF");
  v.setUint32(4, 36 + n * c * 2, true);
  text(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, c, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * c * 2, true);
  v.setUint16(32, c * 2, true);
  v.setUint16(34, 16, true);
  text(36, "data");
  v.setUint32(40, n * c * 2, true);
  for (let i = 0, at = 44; i < n; i++)
    for (let k = 0; k < c; k++, at += 2) {
      const x = Math.max(-1, Math.min(1, channels[k]?.[i] ?? 0));
      v.setInt16(at, x < 0 ? x * 0x8000 : x * 0x7fff, true);
    }
  return bytes;
}
