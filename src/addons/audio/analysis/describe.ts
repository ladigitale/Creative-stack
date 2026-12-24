import { Spectrum, Timbre } from "../../../shared/audio/spectrum";
import { OnsetDetector, spectralFlux } from "./onset";
import { yinPitch } from "./pitch";

/** Découpe d'un son et description de chaque morceau par quelques nombres comparables. Fonctions pures. */

const SIZE = 1024, HOP = 512;

export type Slice = { start: number; end: number };
export type SliceMode = "none" | "onset" | "fixed";
export type SliceOptions = { mode: SliceMode; /** Longueur d'un morceau (`fixed`) ou la plus grande (`onset`), s. */ seconds: number; /** Seuil des attaques (plus haut = moins de morceaux). */ threshold: number };

export type SoundTraits = {
  /** Durée (s). */
  duration: number;
  /** Niveau efficace (dB, 0 = pleine échelle). */
  loudness: number;
  /** Du sourd au brillant, 0 à 1 (centre du spectre, 40 Hz à 16 kHz en échelle log). */
  brightness: number;
  /** Du son pur au souffle, 0 à 1. */
  noise: number;
  /** Netteté de la hauteur, 0 à 1. */
  tonal: number;
  /** Hauteur en numéro MIDI ; `null` sans hauteur nette. */
  pitch: number | null;
  /** Temps jusqu'au plus fort (s). */
  attack: number;
  /** Couleur du son : 12 coefficients cepstraux. */
  timbre: number[];
};

function rmsAt(x: ArrayLike<number>, from: number, to: number): number {
  let e = 0;
  const a = Math.max(0, from), b = Math.min(x.length, to);
  for (let i = a; i < b; i++) e += x[i] * x[i];
  return b > a ? Math.sqrt(e / (b - a)) : 0;
}

/** Morceaux d'un son (s). `onset` : un par attaque, coupé au silence ou à l'attaque suivante. */
export function sliceSound(x: ArrayLike<number>, sampleRate: number, opts: SliceOptions): Slice[] {
  const total = x.length / sampleRate, longest = Math.max(0.03, opts.seconds);
  if (!x.length) return [];
  if (opts.mode === "none") return [{ start: 0, end: total }];
  const frames = Math.ceil(x.length / HOP);
  const levels = Float64Array.from({ length: frames }, (_, i) => rmsAt(x, i * HOP, (i + 1) * HOP));
  const quiet = Math.max(1e-4, levels.reduce((m, v) => Math.max(m, v), 0) * 0.006); // −44 dB sous le plus fort
  if (opts.mode === "fixed") {
    const out: Slice[] = [];
    for (let s = 0; s < total - 0.03; s += longest) {
      const end = Math.min(total, s + longest);
      if (rmsAt(x, Math.floor(s * sampleRate), Math.floor(end * sampleRate)) > quiet) out.push({ start: s, end });
    }
    return out;
  }
  const spec = new Spectrum(SIZE), detector = new OnsetDetector({ threshold: opts.threshold, delta: 0.004, windowMs: 300, minGapMs: 60 });
  // Niveau lissé sur ~50 ms (un grave n'y tremble pas) : une attaque doit aussi faire monter le son, pas seulement le changer.
  const soft = levels.map((_, i) => rmsAt(x, i * HOP, (i + 4) * HOP)), before = (i: number) => rmsAt(x, (i - 4) * HOP, i * HOP);
  const ms = (HOP / sampleRate) * 1000, marks: { at: number; end: number }[] = [];
  let prev: Float64Array | null = null, silent = 99, open: { at: number; end: number } | null = null;
  for (let i = 0; i < frames; i++) {
    const m = spec.magnitudes(x, i * HOP - (SIZE - HOP) / 2);
    const cur = m.map((v) => Math.min(1, Math.log1p(v * 1000) / 7));
    const { onset } = detector.push(spectralFlux(prev, cur), i * ms);
    prev = cur;
    const loud = levels[i] > quiet;
    if (loud && (silent >= 3 || (onset && soft[i] > before(i) * 1.25))) {
      if (open) open.end = Math.min(open.end, i);
      marks.push((open = { at: i, end: frames }));
    }
    silent = loud ? 0 : silent + 1;
    if (open && silent === 4) { open.end = Math.min(open.end, i - 2); open = null; }
  }
  const out: Slice[] = [];
  for (const k of marks) {
    // L'attaque peut précéder l'image où elle se voit : on recule jusqu'au bas du son dans les 12 ms d'avant.
    const from = k.at * HOP, back = Math.floor(sampleRate * 0.012);
    let s = from;
    for (let j = from, low = Infinity; j > Math.max(0, from - back); j -= 32) { const r = rmsAt(x, j - 32, j); if (r < low) { low = r; s = j - 32; } }
    const start = Math.max(0, s, out.length ? out[out.length - 1].start * sampleRate : 0) / sampleRate;
    const end = Math.min(total, (k.end * HOP) / sampleRate, start + longest);
    const last = out[out.length - 1];
    if (last && last.end > start) last.end = start;
    if (end - start >= 0.03) out.push({ start, end });
  }
  return out.filter((s) => s.end - s.start >= 0.03);
}

/** Décrit le morceau `[start, end[` ; `null` s'il est silencieux. */
export function describeSound(x: ArrayLike<number>, sampleRate: number, slice: Slice, tools = describeTools(sampleRate)): SoundTraits | null {
  const a = Math.max(0, Math.floor(slice.start * sampleRate)), b = Math.min(x.length, Math.ceil(slice.end * sampleRate));
  const rms = rmsAt(x, a, b);
  if (!(rms > 1e-4)) return null;
  const { spec, timbre } = tools;
  // 200 images au plus : un long son n'est pas plus lent à décrire qu'un court.
  const step = Math.max(HOP / 2, Math.floor((b - a) / 200));
  const mags = new Float64Array(spec.bins), color = new Array(timbre.count).fill(0);
  let weight = 0, bright = 0, noise = 0, best = 0, bestAt = a;
  const hz = sampleRate / SIZE, first = Math.max(1, Math.round(60 / hz)), last = Math.min(spec.bins, Math.round(12000 / hz));
  for (let i = a; i < b; i += step) {
    const w = rmsAt(x, i, Math.min(b, i + HOP));
    if (w > best * 1.02) { best = w; bestAt = i; }
    if (w < 1e-5) continue;
    spec.magnitudes(x, i - (SIZE - HOP) / 2, mags);
    let sum = 0, logs = 0, moment = 0;
    for (let k = first; k < last; k++) { const p = mags[k] ** 2 + 1e-12; sum += p; logs += Math.log(p); moment += p * Math.log2(k * hz); }
    bright += (w * (moment / sum - Math.log2(40))) / Math.log2(16000 / 40);
    noise += w * Math.min(1, Math.sqrt(Math.exp(logs / (last - first)) / (sum / (last - first))) * 1.3);
    timbre.read(mags).forEach((v, k) => { color[k] += w * v; });
    weight += w;
  }
  if (!weight) return null;
  const size = Math.min(4096, x.length), at = Math.max(0, Math.min(x.length - size, bestAt + Math.floor(sampleRate * 0.02)));
  const p = yinPitch(Array.prototype.slice.call(x, at, Math.min(b, at + size)), sampleRate, { maxSize: 4096, silence: 1e-3, minClarity: 0, minHz: 40 });
  const round = (v: number, d = 1000) => Math.round(v * d) / d;
  const tonal = Math.max(0, Math.min(1, p?.clarity ?? 0));
  return {
    duration: round((b - a) / sampleRate), loudness: round(20 * Math.log10(rms), 10),
    brightness: round(Math.max(0, Math.min(1, bright / weight))), noise: round(noise / weight), tonal: round(tonal),
    pitch: p && tonal >= 0.7 ? round(69 + 12 * Math.log2(p.hz / 440), 10) : null,
    attack: round((bestAt - a) / sampleRate), timbre: color.map((v) => round(v / weight)),
  };
}

export function describeTools(sampleRate: number): { spec: Spectrum; timbre: Timbre } {
  const spec = new Spectrum(SIZE);
  return { spec, timbre: new Timbre(spec.bins, sampleRate) };
}
