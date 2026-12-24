/** Spectre d'une fenêtre d'échantillons et timbre (échelle mel), sans WebAudio : pour décrire un son hors temps réel. */

export class Spectrum {
  readonly bins: number;
  private readonly win: Float64Array;
  private readonly re: Float64Array;
  private readonly im: Float64Array;
  private readonly cos: Float64Array;
  private readonly sin: Float64Array;
  private readonly rev: Uint32Array;

  /** `size` : puissance de 2. */
  constructor(readonly size: number) {
    if (size < 4 || (size & (size - 1)) !== 0) throw new Error("taille de spectre : puissance de 2 attendue");
    this.bins = size / 2;
    this.win = Float64Array.from({ length: size }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1)));
    this.re = new Float64Array(size);
    this.im = new Float64Array(size);
    this.cos = Float64Array.from({ length: this.bins }, (_, i) => Math.cos((2 * Math.PI * i) / size));
    this.sin = Float64Array.from({ length: this.bins }, (_, i) => -Math.sin((2 * Math.PI * i) / size));
    const bits = Math.log2(size);
    this.rev = Uint32Array.from({ length: size }, (_, i) => { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); return r; });
  }

  /** Amplitudes (sinus d'amplitude 1 ≈ 1) des échantillons à partir de `from` ; hors du son : silence. */
  magnitudes(x: ArrayLike<number>, from: number, out = new Float64Array(this.bins)): Float64Array {
    const { size, re, im, rev, cos, sin } = this;
    for (let i = 0; i < size; i++) {
      const j = from + i;
      re[rev[i]] = j >= 0 && j < x.length ? x[j] * this.win[i] : 0;
      im[i] = 0;
    }
    for (let len = 2; len <= size; len *= 2) {
      const half = len / 2, stride = size / len;
      for (let i = 0; i < size; i += len) {
        for (let k = 0; k < half; k++) {
          const c = cos[k * stride], s = sin[k * stride], a = i + k, b = a + half;
          const tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
        }
      }
    }
    for (let i = 0; i < this.bins; i++) out[i] = (Math.hypot(re[i], im[i]) * 4) / size;
    return out;
  }
}

const mel = (hz: number) => 2595 * Math.log10(1 + hz / 700);
const unmel = (m: number) => 700 * (10 ** (m / 2595) - 1);

/** Coefficients cepstraux (MFCC) : la « couleur » d'un spectre en quelques nombres, le niveau (coefficient 0) mis à part. */
export class Timbre {
  private readonly filters: { from: number; weights: number[] }[] = [];

  constructor(bins: number, sampleRate: number, readonly count = 12, bands = 26) {
    const top = Math.min(sampleRate / 2, 16000), lo = mel(60), hi = mel(top), hzPerBin = sampleRate / 2 / bins;
    const edge = (i: number) => unmel(lo + ((hi - lo) * i) / (bands + 1)) / hzPerBin;
    for (let b = 0; b < bands; b++) {
      const l = edge(b), c = edge(b + 1), r = edge(b + 2), from = Math.max(0, Math.floor(l)), weights: number[] = [];
      for (let i = from; i <= Math.min(bins - 1, Math.ceil(r)); i++) weights.push(Math.max(0, i <= c ? (i - l) / (c - l) : (r - i) / (r - c)));
      if (!weights.some((w) => w > 0)) weights[Math.max(0, Math.round(c) - from)] = 1; // bande plus fine qu'une raie
      this.filters.push({ from, weights });
    }
  }

  read(mags: ArrayLike<number>): number[] {
    const logs = this.filters.map((f) => {
      let e = 0;
      for (let i = 0; i < f.weights.length; i++) e += (f.weights[i] || 0) * (mags[f.from + i] || 0) ** 2;
      return Math.log(e + 1e-8);
    });
    const n = logs.length;
    return Array.from({ length: this.count }, (_, k) => logs.reduce((s, v, i) => s + v * Math.cos((Math.PI * (k + 1) * (i + 0.5)) / n), 0) * Math.sqrt(2 / n));
  }
}
