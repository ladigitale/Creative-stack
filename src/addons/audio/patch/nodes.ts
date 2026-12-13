/**
 * Construction WebAudio d'un module compilé. Chaque builder renvoie ses
 * entrées / sortie, ses AudioParam modulables et ses réglages « composites ».
 * Les valeurs de base des AudioParam sont écrites par le runtime.
 */
import { MODULES, loopOn, tempoToSeconds } from "./modules";
import { midiToFreq, toMidi } from "../../../shared/audio/notes";
import type { CompiledModule } from "./compile";
import { SampleBank } from "../../../shared/audio/samples";
import { rampParam } from "../../../shared/audio/params";

export type Built = {
  /** Entrée audio (null pour une source ou un module de contrôle). */
  input: AudioNode | null;
  /** Entrée n° i (mixer : un gain par entrée). */
  inputAt?(i: number): AudioNode;
  output: AudioNode;
  /** AudioParam modulables, par nom de paramètre. */
  params: Record<string, AudioParam>;
  /** Réglages non portés par un AudioParam (mix, type, forme…), appliqués en direct si possible. */
  setters: Record<string, (value: number | string | number[], time: number, rampS: number) => void>;
  /** Démarrage / arrêt des sources internes. */
  start(time: number): void;
  stop(time: number): void;
  /** Enveloppe / gate : déclenchement et relâchement. */
  trigger?(time: number): void;
  release?(time: number): number;
  /** Synchro dure : fréquence de l'oscillateur maître. */
  setSync?(hz: number, time: number): void;
  nodes: AudioNode[];
};

export type BuildContext = {
  bpm: number;
  /** Processeurs AudioWorklet chargés dans ce contexte (sinon : repli natif). */
  worklet?: boolean;
  /** Fréquence de la note (voix) : hauteur relative des grains. */
  freq?: number;
  /** Tirage aléatoire de la voix (désaccord des partiels…). */
  random?: () => number;
};

/** Partiels d'un résonateur : rapports, niveaux (défaut 1/√rang), désaccord aléatoire (cents). */
export function resonatorPartials(p: CompiledModule["params"], random: () => number = Math.random): { ratios: number[]; gains: number[]; cents: number[] } {
  const ratios = (Array.isArray(p.partials) && p.partials.length ? p.partials : [1, 2, 3, 4, 5, 6]).slice(0, 32);
  const g = Array.isArray(p.gains) ? p.gains : [];
  const jitter = Number(p.jitter) || 0;
  return {
    ratios,
    gains: ratios.map((_, i) => (Number.isFinite(g[i]) ? g[i] : 1 / Math.sqrt(i + 1))),
    cents: ratios.map(() => (jitter ? (random() * 2 - 1) * jitter : 0)),
  };
}

/**
 * Vitesse de lecture d'un sonic-sample-osc : `hz` (note de la voix) / fréquence de `root`, puis `semi` demi-tons.
 * A5 (880 Hz) sur un sample en A4 → 2. Root invalide → C4.
 */
export function sampleOscRate(hz: number, root: unknown, semi = 0): number {
  const midi = toMidi(root) ?? 60;
  const rate = (hz / midiToFreq(midi)) * Math.pow(2, (Number(semi) || 0) / 12);
  return Number.isFinite(rate) && rate > 0 ? Math.min(64, Math.max(1 / 64, rate)) : 1;
}

/** Modules dont la version native (sans AudioWorklet) perd quelque chose : message pour l'état du patch. */
export function fallbackWarning(mod: CompiledModule): string | null {
  if (mod.type === "sonic-osc" && mod.params.sync) return `${mod.name} : synchro dure indisponible sans AudioWorklet (oscillateur simple)`;
  if (mod.type === "sonic-ladder") return `${mod.name} : ladder remplacé par deux filtres natifs (sans AudioWorklet)`;
  if (mod.type === "sonic-fold") return `${mod.name} : fold natif, amount et bias non modulables (sans AudioWorklet)`;
  if (mod.type === "sonic-karplus") return `${mod.name} : corde approchée par un filtre résonant (sans AudioWorklet)`;
  if (mod.type === "sonic-resonator") return `${mod.name} : résonateur en filtres natifs, plus coûteux (sans AudioWorklet)`;
  return null;
}

function workletNode(ac: BaseAudioContext, name: string, opts: AudioWorkletNodeOptions): AudioWorkletNode {
  return new AudioWorkletNode(ac, name, { outputChannelCount: [1], ...opts });
}

/** Arrête le processeur après `t` (sinon il resterait actif après déconnexion). */
function stopWorklet(ac: BaseAudioContext, node: AudioWorkletNode, t: number): void {
  const delay = Math.max(0, (t - ac.currentTime) * 1000) + 50;
  setTimeout(() => {
    try {
      node.port.postMessage("stop");
    } catch {
      /* déjà fermé */
    }
  }, delay);
}

/** Nuage de grains (natif : AudioBufferSource programmés en avance). */
class GrainCloud {
  readonly out: GainNode;
  position = 0.5;
  spread = 0.05;
  size = 0.08;
  density = 24;
  pitch = 0;
  jitter = 0;
  private nextT = 0;
  private stopAt = Infinity;
  private timer: ReturnType<typeof setInterval> | null = null;
  private seed = 0x2f6b9a31;

  constructor(
    private ac: BaseAudioContext,
    private spec: string,
    private ratio: number,
  ) {
    this.out = ac.createGain();
    SampleBank.get().request(spec);
  }

  private rnd(): number {
    let s = this.seed;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.seed = s;
    return (s >>> 0) / 4294967296;
  }

  start(t: number): void {
    this.nextT = t;
    this.timer = setInterval(() => this.tick(), 25);
    this.tick();
  }

  stop(t: number): void {
    this.stopAt = t;
  }

  private tick(): void {
    const ac = this.ac;
    const horizon = ac.currentTime + 0.12;
    if (this.nextT >= this.stopAt || ac.currentTime > this.stopAt) {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      return;
    }
    const buf = SampleBank.get().buffer(this.spec);
    let n = 0;
    while (this.nextT < horizon && this.nextT < this.stopAt && n++ < 64) {
      const t = Math.max(this.nextT, ac.currentTime);
      if (buf) this.grain(buf, t);
      const period = 1 / Math.max(0.5, this.density);
      this.nextT += period * (0.85 + this.rnd() * 0.3);
    }
  }

  private grain(buf: AudioBuffer, t: number): void {
    const ac = this.ac;
    const size = Math.max(0.005, this.size);
    const rate = this.ratio * Math.pow(2, (this.pitch + this.jitter * (this.rnd() * 2 - 1)) / 12);
    const span = size * rate;
    const pos = Math.min(1, Math.max(0, this.position + this.spread * (this.rnd() * 2 - 1)));
    const offset = Math.max(0, Math.min(buf.duration - span, pos * buf.duration - span / 2));
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = ac.createGain();
    const peak = 1 / Math.sqrt(Math.max(1, this.density * size));
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + size * 0.4);
    g.gain.setValueAtTime(peak, t + size * 0.6);
    g.gain.linearRampToValueAtTime(0, t + size);
    src.connect(g).connect(this.out);
    src.start(t, offset, span);
    src.stop(t + size + 0.01);
    src.onended = () => {
      try {
        g.disconnect();
      } catch {
        /* ok */
      }
    };
  }
}

/* ------------------------------------------------------------------ */
/* Ressources générées (une fois par contexte)                         */
/* ------------------------------------------------------------------ */

const noiseCache = new WeakMap<BaseAudioContext, Record<string, AudioBuffer>>();

export function noiseBuffer(ac: BaseAudioContext, color: string): AudioBuffer {
  let byColor = noiseCache.get(ac);
  if (!byColor) noiseCache.set(ac, (byColor = {}));
  if (byColor[color]) return byColor[color];
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let seed = 0x2545f491;
  const rnd = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return ((seed >>> 0) / 4294967296) * 2 - 1;
  };
  if (color === "pink") {
    // Paul Kellet (version économique)
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = rnd();
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.25;
    }
  } else if (color === "brown") {
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * rnd()) / 1.02;
      d[i] = last * 3.5;
    }
  } else {
    for (let i = 0; i < len; i++) d[i] = rnd();
  }
  byColor[color] = buf;
  return buf;
}

/** Filtres en peigne de la réverbération (ms), longueurs de Freeverb : proches mais premières entre elles. */
const REVERB_COMBS_MS = [25.3, 26.9, 29.0, 30.7, 32.2, 33.8, 35.3, 36.6];
/** Passe-tout de diffusion (ms), en série après les peignes ; le canal droit est décalé de 0,52 ms. */
const REVERB_ALLPASS_MS = [12.6, 10.0, 7.7, 5.1];
const REVERB_ALLPASS_GAIN = 0.5;
const REVERB_STEREO_SPREAD_MS = 0.52;
/** Niveau de sortie : énergie de la queue comparable à l'ancienne réverb à convolution. */
const REVERB_OUT_GAIN = 0.08;

/** Passe-tout de Schroeder : v = x + g·v(n−D) ; y = −g·v + v(n−D). */
function allpass(ac: BaseAudioContext, from: AudioNode, ms: number, g: number, track: <T extends AudioNode>(n: T) => T): AudioNode {
  const v = track(ac.createGain());
  const d = track(ac.createDelay(0.1));
  d.delayTime.value = ms / 1000;
  const fb = track(ac.createGain());
  fb.gain.value = g;
  const ff = track(ac.createGain());
  ff.gain.value = -g;
  const y = track(ac.createGain());
  from.connect(v);
  v.connect(d).connect(fb).connect(v);
  v.connect(ff).connect(y);
  d.connect(y);
  return y;
}

/**
 * Réverbération algorithmique en nœuds natifs, de type Freeverb : filtres en peigne parallèles, chacun bouclé
 * sur lui-même et amorti par un passe-bas du premier ordre (gain ≤ 1 à toute fréquence), puis passe-tout en
 * série par canal. Le gain de boucle donne une décroissance de 60 dB en `sizeS` secondes, comme l'ancienne
 * réponse impulsionnelle. Chaque boucle ne contient qu'un retard : des lignes bouclées les unes sur les autres
 * (réseau FDN) divergent dans Chrome. Pas de ConvolverNode : sa convolution d'une réponse de plusieurs secondes
 * tourne sur un fil de fond qui décroche sur Android.
 */
export function reverbNetwork(
  ac: BaseAudioContext,
  sizeS: number,
  damp: number,
  track: <T extends AudioNode>(n: T) => T,
): { input: AudioNode; output: AudioNode } {
  const input = track(ac.createGain());
  input.channelCount = 1;
  input.channelCountMode = "explicit";
  const t60 = Math.max(0.1, Number.isFinite(sizeS) ? sizeS : 2);
  // amortissement à la Freeverb : pôle du passe-bas = damp × 0,4
  const pole = Math.min(1, Math.max(0, Number.isFinite(damp) ? damp : 0.5)) * 0.4;
  const left = track(ac.createGain());
  const right = track(ac.createGain());
  left.gain.value = right.gain.value = REVERB_OUT_GAIN;
  REVERB_COMBS_MS.forEach((ms, i) => {
    const v = track(ac.createGain());
    const d = track(ac.createDelay(0.1));
    d.delayTime.value = ms / 1000;
    const lp = track(ac.createIIRFilter([1 - pole], [1, -pole]));
    const fb = track(ac.createGain());
    fb.gain.value = Math.pow(10, (-3 * ms) / 1000 / t60);
    input.connect(v);
    v.connect(d).connect(lp).connect(fb).connect(v);
    lp.connect(left);
    // à droite, un peigne sur deux inversé : les deux canaux sont décorrélés
    if (i % 2) {
      const inv = track(ac.createGain());
      inv.gain.value = -1;
      lp.connect(inv).connect(right);
    } else lp.connect(right);
  });
  let l: AudioNode = left;
  let r: AudioNode = right;
  for (const ms of REVERB_ALLPASS_MS) {
    l = allpass(ac, l, ms, REVERB_ALLPASS_GAIN, track);
    r = allpass(ac, r, ms + REVERB_STEREO_SPREAD_MS, REVERB_ALLPASS_GAIN, track);
  }
  const output = track(ac.createChannelMerger(2));
  l.connect(output, 0, 0);
  r.connect(output, 0, 1);
  return { input, output };
}

function shaperCurve(kind: string, drive: number) {
  const n = 2048;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1;
    let y: number;
    if (kind === "hard") y = Math.max(-1, Math.min(1, x * drive));
    else if (kind === "fold") y = Math.sin((x * drive * Math.PI) / 2);
    else if (kind === "bit") {
      const steps = Math.max(2, Math.round(32 / drive));
      y = Math.round(x * steps) / steps;
    } else y = Math.tanh(x * drive) / Math.tanh(drive);
    curve[i] = y;
  }
  return curve;
}

function periodicWave(ac: BaseAudioContext, mod: CompiledModule): PeriodicWave | null {
  const harmonics = mod.params.harmonics as number[];
  if (harmonics?.length) {
    const real = new Float32Array(harmonics.length + 1);
    const imag = new Float32Array(harmonics.length + 1);
    harmonics.forEach((h, i) => (imag[i + 1] = h));
    return ac.createPeriodicWave(real, imag);
  }
  if (mod.params.wave === "pulse") {
    const pw = Number(mod.params.pw);
    const N = 64;
    const real = new Float32Array(N);
    const imag = new Float32Array(N);
    for (let k = 1; k < N; k++) {
      // série de Fourier d'une impulsion de rapport cyclique pw
      real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * pw);
    }
    return ac.createPeriodicWave(real, imag);
  }
  return null;
}

function seconds(value: number | string | number[], bpm: number, fallback: number): number {
  if (typeof value === "number") return value;
  if (typeof value === "string") return tempoToSeconds(value, bpm) ?? fallback;
  return fallback;
}

const ramp = rampParam;

/* ------------------------------------------------------------------ */

export function buildModule(ac: BaseAudioContext, mod: CompiledModule, ctx: BuildContext): Built {
  const p = mod.params;
  const nodes: AudioNode[] = [];
  const track = <T extends AudioNode>(n: T): T => {
    nodes.push(n);
    return n;
  };
  const sources: AudioScheduledSourceNode[] = [];
  const base = (): Pick<Built, "start" | "stop" | "nodes" | "setters"> => ({
    nodes,
    setters: {},
    start: (t) => sources.forEach((s) => s.start(t)),
    stop: (t) => sources.forEach((s) => s.stop(t)),
  });

  switch (mod.type) {
    case "sonic-osc": {
      if (p.sync && ctx.worklet) {
        const node = track(workletNode(ac, "cs-osc", { numberOfInputs: 0, numberOfOutputs: 1, processorOptions: { wave: p.wave } }));
        const pm = node.parameters as unknown as Map<string, AudioParam>;
        pm.get("pw")!.value = Number(p.pw) || 0.5;
        const level = track(ac.createGain());
        node.connect(level);
        const b = base();
        b.setters.wave = (v) => node.port.postMessage({ wave: String(v) });
        return {
          ...b,
          start: () => undefined,
          stop: (t) => stopWorklet(ac, node, t),
          setSync: (hz, t) => pm.get("syncHz")!.setValueAtTime(hz, t),
          input: null,
          output: level,
          params: { "freq-hz": pm.get("frequency")!, detune: pm.get("detune")!, level: level.gain },
        };
      }
      const osc = track(ac.createOscillator());
      const wave = periodicWave(ac, mod);
      if (wave) osc.setPeriodicWave(wave);
      else osc.type = p.wave as OscillatorType;
      const level = track(ac.createGain());
      osc.connect(level);
      sources.push(osc);
      const b = base();
      b.setters.wave = (v) => {
        if (typeof v === "string" && v !== "pulse") osc.type = v as OscillatorType;
      };
      return { ...b, input: null, output: level, params: { "freq-hz": osc.frequency, detune: osc.detune, level: level.gain } };
    }
    case "sonic-noise": {
      const src = track(ac.createBufferSource());
      src.buffer = noiseBuffer(ac, String(p.color));
      src.loop = true;
      const level = track(ac.createGain());
      src.connect(level);
      sources.push(src);
      return { ...base(), input: null, output: level, params: { level: level.gain } };
    }
    case "sonic-audio-input": {
      // Le runtime branche la source externe sur `input` ; `output` = niveau.
      const level = track(ac.createGain());
      return { ...base(), input: level, output: level, params: { level: level.gain } };
    }
    case "sonic-mixer": {
      const sum = track(ac.createGain());
      const ins: GainNode[] = [];
      const levels = mod.levels;
      return {
        ...base(),
        input: sum,
        inputAt: (i) => {
          if (!ins[i]) {
            const g = track(ac.createGain());
            g.gain.value = levels[i] ?? 1;
            g.connect(sum);
            ins[i] = g;
          }
          return ins[i];
        },
        output: sum,
        params: {},
      };
    }
    case "sonic-filter": {
      const f = track(ac.createBiquadFilter());
      f.type = p.type as BiquadFilterType;
      const b = base();
      b.setters.type = (v) => (f.type = String(v) as BiquadFilterType);
      return { ...b, input: f, output: f, params: { "freq-hz": f.frequency, q: f.Q, "gain-db": f.gain, detune: f.detune } };
    }
    case "sonic-vca": {
      const g = track(ac.createGain());
      return { ...base(), input: g, output: g, params: { gain: g.gain } };
    }
    case "sonic-env": {
      const env = track(ac.createConstantSource());
      env.offset.value = 0;
      sources.push(env);
      const a = Number(p.a), d = Number(p.d), s = Number(p.s), r = Number(p.r);
      let t0 = 0;
      const levelAt = (t: number) => {
        if (t <= 0) return 0;
        if (a > 0 && t < a) return t / a;
        const td = t - a;
        if (d > 0 && td < d) return 1 + ((s - 1) * td) / d;
        return s;
      };
      return {
        ...base(),
        input: null,
        output: env,
        params: {},
        trigger: (t) => {
          t0 = t;
          const o = env.offset;
          o.setValueAtTime(0, t);
          if (a > 0) o.linearRampToValueAtTime(1, t + a);
          else o.setValueAtTime(1, t);
          if (d > 0) o.linearRampToValueAtTime(s, t + a + d);
          else o.setValueAtTime(s, t + a);
        },
        release: (t) => {
          const o = env.offset;
          // rampe jusqu'au niveau courant (pas setValueAtTime) : l'attaque ou la décroissance
          // retirée par cancelScheduledValues est rejouée à l'identique, sans saut
          o.cancelScheduledValues(t);
          o.linearRampToValueAtTime(levelAt(t - t0), t);
          o.linearRampToValueAtTime(0, t + Math.max(r, 0.003));
          return Math.max(r, 0.003);
        },
      };
    }
    case "sonic-lfo": {
      const osc = track(ac.createOscillator());
      osc.type = p.wave as OscillatorType;
      sources.push(osc);
      const synced = typeof p.sync === "string" && p.sync ? tempoToSeconds(p.sync, ctx.bpm) : null;
      if (synced) osc.frequency.value = 1 / synced;
      return { ...base(), input: null, output: osc, params: synced ? {} : { "rate-hz": osc.frequency } };
    }
    case "sonic-shaper": {
      const ws = track(ac.createWaveShaper());
      ws.curve = shaperCurve(String(p.curve), Number(p.drive));
      ws.oversample = p.oversample as OverSampleType;
      const b = base();
      b.setters.drive = (v) => (ws.curve = shaperCurve(String(p.curve), Number(v)));
      return { ...b, input: ws, output: ws, params: {} };
    }
    case "sonic-pan": {
      if (typeof (ac as AudioContext).createStereoPanner !== "function") {
        const g = track(ac.createGain());
        return { ...base(), input: g, output: g, params: {} };
      }
      const pan = track(ac.createStereoPanner());
      return { ...base(), input: pan, output: pan, params: { pan: pan.pan } };
    }
    case "sonic-delay": {
      const input = track(ac.createGain());
      const out = track(ac.createGain());
      const dry = track(ac.createGain());
      const wet = track(ac.createGain());
      const delay = track(ac.createDelay(4));
      const tone = track(ac.createBiquadFilter());
      const fb = track(ac.createGain());
      tone.type = "lowpass";
      tone.frequency.value = Number(p.tone);
      const mix = Number(p.mix);
      dry.gain.value = 1 - mix;
      wet.gain.value = mix;
      input.connect(dry).connect(out);
      input.connect(delay);
      delay.connect(wet).connect(out);
      delay.connect(tone).connect(fb).connect(delay);
      const b = base();
      b.setters.mix = (v, t, r) => {
        ramp(dry.gain, 1 - Number(v), t, r);
        ramp(wet.gain, Number(v), t, r);
      };
      b.setters.tone = (v, t, r) => ramp(tone.frequency, Number(v), t, r);
      return { ...b, input, output: out, params: { time: delay.delayTime, feedback: fb.gain } };
    }
    case "sonic-reverb": {
      const input = track(ac.createGain());
      const out = track(ac.createGain());
      const dry = track(ac.createGain());
      const wet = track(ac.createGain());
      const net = reverbNetwork(ac, Number(p["size-s"]), Number(p.damp), track);
      const mix = Number(p.mix);
      dry.gain.value = 1 - mix * 0.5;
      wet.gain.value = mix;
      input.connect(dry).connect(out);
      input.connect(net.input);
      net.output.connect(wet).connect(out);
      const b = base();
      b.setters.mix = (v, t, r) => {
        ramp(dry.gain, 1 - Number(v) * 0.5, t, r);
        ramp(wet.gain, Number(v), t, r);
      };
      return { ...b, input, output: out, params: {} };
    }
    case "sonic-chorus": {
      const input = track(ac.createGain());
      const out = track(ac.createGain());
      const dry = track(ac.createGain());
      const wet = track(ac.createGain());
      const delay = track(ac.createDelay(0.1));
      const lfo = track(ac.createOscillator());
      const depth = track(ac.createGain());
      delay.delayTime.value = Number(p.delay) / 1000;
      depth.gain.value = Number(p.depth) / 1000;
      const mix = Number(p.mix);
      dry.gain.value = 1 - mix * 0.5;
      wet.gain.value = mix;
      lfo.connect(depth).connect(delay.delayTime);
      input.connect(dry).connect(out);
      input.connect(delay).connect(wet).connect(out);
      sources.push(lfo);
      const b = base();
      b.setters.mix = (v, t, r) => {
        ramp(dry.gain, 1 - Number(v) * 0.5, t, r);
        ramp(wet.gain, Number(v), t, r);
      };
      b.setters.depth = (v, t, r) => ramp(depth.gain, Number(v) / 1000, t, r);
      return { ...b, input, output: out, params: { "rate-hz": lfo.frequency } };
    }
    case "sonic-ladder": {
      if (ctx.worklet) {
        const node = track(workletNode(ac, "cs-ladder", { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: "explicit" }));
        const pm = node.parameters as unknown as Map<string, AudioParam>;
        return {
          ...base(),
          stop: (t) => stopWorklet(ac, node, t),
          input: node,
          output: node,
          params: { "freq-hz": pm.get("frequency")!, res: pm.get("resonance")!, drive: pm.get("drive")!, detune: pm.get("detune")! },
        };
      }
      // repli : deux passe-bas en série, fréquence et résonance partagées
      const drive = track(ac.createGain());
      const f1 = track(ac.createBiquadFilter());
      const f2 = track(ac.createBiquadFilter());
      const freq = track(ac.createConstantSource());
      const det = track(ac.createConstantSource());
      const res = track(ac.createConstantSource());
      const resQ = track(ac.createGain());
      for (const f of [f1, f2]) {
        f.type = "lowpass";
        f.frequency.value = 0;
        f.detune.value = 0;
        freq.connect(f.frequency);
        det.connect(f.detune);
      }
      f1.Q.value = 0.5;
      f2.Q.value = 0.7;
      resQ.gain.value = 14;
      res.connect(resQ).connect(f2.Q);
      det.offset.value = 0;
      drive.connect(f1).connect(f2);
      sources.push(freq, det, res);
      return { ...base(), input: drive, output: f2, params: { "freq-hz": freq.offset, res: res.offset, drive: drive.gain, detune: det.offset } };
    }
    case "sonic-fold": {
      if (ctx.worklet) {
        const node = track(workletNode(ac, "cs-fold", { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: "explicit" }));
        const pm = node.parameters as unknown as Map<string, AudioParam>;
        pm.get("mix")!.value = Number(p.mix);
        const b = base();
        b.setters.mix = (v, t) => pm.get("mix")!.setValueAtTime(Number(v), t);
        return { ...b, stop: (t) => stopWorklet(ac, node, t), input: node, output: node, params: { amount: pm.get("amount")!, bias: pm.get("bias")! } };
      }
      const ws = track(ac.createWaveShaper());
      ws.curve = shaperCurve("fold", Math.max(0.01, Number(p.amount)));
      ws.oversample = "4x";
      const b = base();
      b.setters.amount = (v) => (ws.curve = shaperCurve("fold", Math.max(0.01, Number(v))));
      return { ...b, input: ws, output: ws, params: {} };
    }
    case "sonic-karplus": {
      const level = track(ac.createGain());
      const decay = Number(p.decay);
      if (ctx.worklet) {
        const node = track(workletNode(ac, "cs-karplus", { numberOfInputs: 1, numberOfOutputs: 1 }));
        const pm = node.parameters as unknown as Map<string, AudioParam>;
        pm.get("decay")!.value = decay;
        pm.get("damp")!.value = Number(p.damp);
        node.connect(level);
        const b = base();
        b.setters.decay = (v, t) => pm.get("decay")!.setValueAtTime(Number(v), t);
        b.setters.damp = (v, t) => pm.get("damp")!.setValueAtTime(Number(v), t);
        return {
          ...b,
          stop: (t) => stopWorklet(ac, node, t),
          trigger: (t) => {
            const g = pm.get("gate")!;
            g.setValueAtTime(0, Math.max(0, t - 0.001));
            g.setValueAtTime(1, t);
          },
          release: (t) => {
            pm.get("gate")!.setValueAtTime(0, t);
            return Math.min(decay, 6);
          },
          input: null,
          output: level,
          params: { "freq-hz": pm.get("frequency")!, detune: pm.get("detune")!, level: level.gain },
        };
      }
      // repli : rafale de bruit dans un passe-bande très résonant
      const burst = track(ac.createBufferSource());
      burst.buffer = noiseBuffer(ac, "white");
      const env = track(ac.createGain());
      const bp = track(ac.createBiquadFilter());
      bp.type = "bandpass";
      env.gain.value = 0;
      burst.connect(env).connect(bp).connect(level);
      sources.push(burst);
      const b = base();
      return {
        ...b,
        trigger: (t) => {
          const hz = p["freq-hz"] === "voice.pitch" ? (ctx.freq ?? 261.63) : Number(p["freq-hz"]);
          const q = Math.min(1000, (Math.PI * Math.max(20, hz) * decay) / 6.9);
          bp.Q.value = q;
          env.gain.setValueAtTime(Math.sqrt(q) * 0.6, t);
          env.gain.setTargetAtTime(0, t + 0.005, 0.004 + Number(p.damp) * 0.01);
        },
        release: () => Math.min(decay, 6),
        input: null,
        output: level,
        params: { "freq-hz": bp.frequency, detune: bp.detune, level: level.gain },
      };
    }
    case "sonic-resonator": {
      const rnd = ctx.random ?? Math.random;
      let bank = resonatorPartials(p, rnd);
      const level = track(ac.createGain());
      const b = base();
      if (ctx.worklet) {
        // banc modal en un seul processeur : coefficients recalculés par bloc (k-rate), pas par échantillon
        const node = track(
          workletNode(ac, "cs-modal", {
            numberOfInputs: 1,
            numberOfOutputs: 1,
            channelCount: 1,
            channelCountMode: "explicit",
            processorOptions: { ...bank },
          }),
        );
        const pm = node.parameters as unknown as Map<string, AudioParam>;
        pm.get("q")!.value = Number(p.q);
        node.connect(level);
        b.setters.q = (v, t) => pm.get("q")!.setValueAtTime(Number(v), t);
        const send = () => node.port.postMessage({ ...bank });
        b.setters.partials = (v) => {
          bank = resonatorPartials({ ...p, partials: v as number[] }, rnd);
          send();
        };
        b.setters.gains = (v) => {
          bank = resonatorPartials({ ...p, gains: v as number[], partials: bank.ratios }, rnd);
          send();
        };
        b.setters.jitter = (v) => {
          bank = resonatorPartials({ ...p, jitter: Number(v), partials: bank.ratios }, rnd);
          send();
        };
        return {
          ...b,
          stop: (t) => stopWorklet(ac, node, t),
          input: node,
          output: level,
          params: { "freq-hz": pm.get("frequency")!, detune: pm.get("detune")!, level: level.gain },
        };
      }
      // repli natif : un passe-bande par partiel (fréquence pilotée, donc recalculée à chaque échantillon : plus coûteux)
      const input = track(ac.createGain());
      const sum = track(ac.createGain());
      const freq = track(ac.createConstantSource());
      const det = track(ac.createConstantSource());
      sources.push(freq, det);
      const filters: BiquadFilterNode[] = [];
      const scales: GainNode[] = [];
      const levels: GainNode[] = [];
      bank.ratios.forEach((r, i) => {
        const f = track(ac.createBiquadFilter());
        f.type = "bandpass";
        f.frequency.value = 0;
        f.detune.value = bank.cents[i];
        f.Q.value = Number(p.q);
        const scale = track(ac.createGain());
        scale.gain.value = r;
        freq.connect(scale).connect(f.frequency);
        det.connect(f.detune);
        const g = track(ac.createGain());
        g.gain.value = bank.gains[i];
        input.connect(f).connect(g).connect(sum);
        filters.push(f);
        scales.push(scale);
        levels.push(g);
      });
      const makeup = track(ac.createGain());
      makeup.gain.value = Math.sqrt(Number(p.q)) * 0.5;
      sum.connect(makeup).connect(level);
      b.setters.q = (v, t) => {
        for (const f of filters) f.Q.setValueAtTime(Number(v), t);
        makeup.gain.setValueAtTime(Math.sqrt(Number(v)) * 0.5, t);
      };
      // en natif, le nombre de partiels est fixé à la note : on met à jour ceux qui existent
      b.setters.partials = (v, t) => {
        bank = resonatorPartials({ ...p, partials: v as number[] }, rnd);
        scales.forEach((s, i) => s.gain.setValueAtTime(bank.ratios[i] ?? 0, t));
        levels.forEach((g, i) => g.gain.setValueAtTime(i < bank.ratios.length ? bank.gains[i] : 0, t));
      };
      b.setters.gains = (v, t) => {
        bank = resonatorPartials({ ...p, gains: v as number[], partials: bank.ratios }, rnd);
        levels.forEach((g, i) => g.gain.setValueAtTime(bank.gains[i] ?? 0, t));
      };
      return { ...b, input, output: level, params: { "freq-hz": freq.offset, detune: det.offset, level: level.gain } };
    }
    case "sonic-grain": {
      const ratio = (ctx.freq ?? 261.63) / 261.63;
      const cloud = new GrainCloud(ac, String(p.sample), ratio);
      cloud.position = Number(p.position);
      cloud.spread = Number(p.spread);
      cloud.size = Number(p["size-s"]);
      cloud.density = Number(p.density);
      cloud.pitch = Number(p.pitch);
      cloud.jitter = Number(p.jitter);
      track(cloud.out);
      const b = base();
      const field = { position: "position", spread: "spread", "size-s": "size", density: "density", pitch: "pitch", jitter: "jitter" } as const;
      for (const [param, key] of Object.entries(field)) {
        b.setters[param] = (v) => {
          const n = Number(v);
          if (Number.isFinite(n)) cloud[key] = n;
        };
      }
      return { ...b, start: (t) => cloud.start(t), stop: (t) => cloud.stop(t), input: null, output: cloud.out, params: { level: cloud.out.gain } };
    }
    case "sonic-sample-osc": {
      const spec = String(p.sample ?? "").trim();
      const bank = SampleBank.get();
      bank.request(spec);
      const buf = bank.buffer(spec);
      const level = track(ac.createGain());
      const b = base();
      // sample pas encore chargé (ou refusé) : la note est muette, les suivantes le joueront
      if (!buf) return { ...b, input: null, output: level, params: { level: level.gain } };
      const hz = p["freq-hz"] === "voice.pitch" ? (ctx.freq ?? 261.63) : Number(p["freq-hz"]);
      const src = track(ac.createBufferSource());
      src.buffer = buf;
      src.playbackRate.value = sampleOscRate(hz, p.root, Number(p.semi));
      const setLoop = (on: boolean, from: number, to: number) => {
        src.loop = on;
        src.loopStart = Math.max(0, Math.min(buf.duration, from));
        src.loopEnd = to > src.loopStart ? Math.min(buf.duration, to) : 0;
      };
      let loop = loopOn(p.loop);
      let loopStart = Number(p["loop-start"]) || 0;
      let loopEnd = Number(p["loop-end"]) || 0;
      setLoop(loop, loopStart, loopEnd);
      src.connect(level);
      b.setters.loop = (v) => setLoop((loop = loopOn(v)), loopStart, loopEnd);
      b.setters["loop-start"] = (v) => setLoop(loop, (loopStart = Number(v) || 0), loopEnd);
      b.setters["loop-end"] = (v) => setLoop(loop, loopStart, (loopEnd = Number(v) || 0));
      const offset = Math.max(0, Math.min(Math.max(0, buf.duration - 0.001), Number(p.start) || 0));
      const params: Record<string, AudioParam> = { level: level.gain };
      if (src.detune) params.detune = src.detune;
      return {
        ...b,
        start: (t) => src.start(t, offset),
        stop: (t) => src.stop(t),
        input: null,
        output: level,
        params,
      };
    }
    case "sonic-comp": {
      const c = track(ac.createDynamicsCompressor());
      return {
        ...base(),
        input: c,
        output: c,
        params: { "threshold-db": c.threshold, ratio: c.ratio, knee: c.knee, attack: c.attack, release: c.release },
      };
    }
  }
  throw new Error(`module ${mod.type} sans builder`);
}

/** Valeur de base d'un AudioParam à partir des paramètres compilés. */
export function baseValue(mod: CompiledModule, param: string, ctx: BuildContext & { freq: number }): number {
  const v = mod.params[param];
  if (mod.type === "sonic-osc" && param === "freq-hz") {
    const hz = v === "voice.pitch" ? ctx.freq : Number(v);
    const semis = Number(mod.params.octave) * 12 + Number(mod.params.semi);
    return Math.min(20000, hz * Math.pow(2, semis / 12));
  }
  if (mod.type === "sonic-delay" && param === "time") return seconds(v, ctx.bpm, 0.25);
  if (param === "freq-hz" && v === "voice.pitch") return ctx.freq;
  if (typeof v === "number") return v;
  const spec = MODULES[mod.type].params[param];
  return typeof spec?.default === "number" ? spec.default : 0;
}
