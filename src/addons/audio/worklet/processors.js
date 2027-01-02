/**
 * Processeurs AudioWorklet de creative-stack (un seul fichier, sans import :
 * chargé tel quel par audioWorklet.addModule).
 *
 * - cs-osc     : oscillateur PolyBLEP (scie, carré, impulsion, triangle, sinus) avec synchro dure
 * - cs-ladder  : filtre « ladder » 4 pôles non linéaire (24 dB/oct, auto-oscillation)
 * - cs-fold    : wavefolder sinusoïdal suréchantillonné ×2, quantité modulable
 * - cs-karplus : corde pincée Karplus-Strong (excitation au front montant de `gate`)
 * - cs-modal   : banc de résonateurs 2 pôles (partiels modifiables à chaud, coefficients par bloc)
 * - cs-modular : rack modulaire (VCO, VCF, VCA, ADSR… et câbles) en un seul processeur
 */

const TAU = Math.PI * 2;

/** Correction PolyBLEP d'une discontinuité de hauteur 2 à la phase 0. */
function polyBlep(t, dt) {
  if (dt <= 0) return 0;
  if (t < dt) {
    const x = t / dt;
    return x + x - x * x - 1;
  }
  if (t > 1 - dt) {
    const x = (t - 1) / dt;
    return x * x + x + x + 1;
  }
  return 0;
}

/** tanh rapide (Padé), borné. */
/** Garde-fou d'une boucle : rien ne change jusqu'à 1, au-delà le retour s'arrondit et ne dépasse pas 1,6. */
function tame(x) {
  const a = x < 0 ? -x : x;
  return a <= 1 ? x : (x < 0 ? -1 : 1) * (1 + 0.6 * softClip((a - 1) / 0.6));
}
function softClip(x) {
  if (x > 3) return 1;
  if (x < -3) return -1;
  const x2 = x * x;
  return (x * (27 + x2)) / (27 + 9 * x2);
}

const at = (arr, i) => (arr.length > 1 ? arr[i] : arr[0]);

class CsOsc extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "frequency", defaultValue: 440, minValue: 0, maxValue: 22000, automationRate: "a-rate" },
      { name: "detune", defaultValue: 0, minValue: -9600, maxValue: 9600, automationRate: "a-rate" },
      { name: "syncHz", defaultValue: 0, minValue: 0, maxValue: 22000, automationRate: "a-rate" },
      { name: "pw", defaultValue: 0.5, minValue: 0.02, maxValue: 0.98, automationRate: "a-rate" },
    ];
  }

  constructor(options) {
    super();
    const o = (options && options.processorOptions) || {};
    this.wave = o.wave || "sawtooth";
    this.phase = 0;
    this.mphase = 0;
    this.tri = 0;
    this.alive = true;
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.alive = false;
      else if (e.data && e.data.wave) this.wave = e.data.wave;
    };
  }

  naive(p, pw) {
    switch (this.wave) {
      case "square":
      case "pulse":
        return p < pw ? 1 : -1;
      case "sine":
        return Math.sin(TAU * p);
      case "triangle":
        return p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
      default:
        return 2 * p - 1;
    }
  }

  process(_inputs, outputs, params) {
    const out = outputs[0][0];
    if (!out) return this.alive;
    const fr = params.frequency, dn = params.detune, sh = params.syncHz, pwA = params.pw;
    const wave = this.wave;
    for (let i = 0; i < out.length; i++) {
      const ratio = Math.pow(2, at(dn, i) / 1200);
      const dt = Math.min(0.5, (at(fr, i) * ratio) / sampleRate);
      const pw = wave === "square" ? 0.5 : at(pwA, i);
      const mdt = (at(sh, i) * ratio) / sampleRate;
      let p = this.phase;
      let y;
      // synchro dure : remise à zéro de la phase quand l'oscillateur maître boucle
      let reset = false;
      if (mdt > 0) {
        this.mphase += mdt;
        if (this.mphase >= 1) {
          this.mphase -= 1;
          reset = true;
        }
      }
      if (reset) {
        // si l'esclave vient de boucler (synchro quasi simultanée), la discontinuité part de sa valeur d'avant le bouclage
        const before = this.naive(p < dt ? p - dt + 1 : p, pw);
        const frac = mdt > 0 ? this.mphase / mdt : 0; // fraction d'échantillon écoulée depuis le reset
        p = frac * dt;
        const after = this.naive(p, pw);
        y = after + ((after - before) / 2) * polyBlep(p, dt);
        if (wave === "triangle") this.tri = after;
      } else if (wave === "sine") {
        y = Math.sin(TAU * p);
      } else if (wave === "triangle") {
        y = p < 0.5 ? 4 * p - 1 : 3 - 4 * p;
      } else if (wave === "square" || wave === "pulse") {
        y = (p < pw ? 1 : -1) + polyBlep(p, dt) - polyBlep((p - pw + 1) % 1, dt);
      } else {
        y = 2 * p - 1 - polyBlep(p, dt);
      }
      out[i] = y;
      p += dt;
      if (p >= 1) p -= 1;
      this.phase = p;
    }
    return this.alive;
  }
}

class CsLadder extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "frequency", defaultValue: 1000, minValue: 10, maxValue: 22000, automationRate: "a-rate" },
      { name: "detune", defaultValue: 0, minValue: -9600, maxValue: 9600, automationRate: "a-rate" },
      { name: "resonance", defaultValue: 0.3, minValue: 0, maxValue: 1.2, automationRate: "a-rate" },
      { name: "drive", defaultValue: 1, minValue: 0.1, maxValue: 10, automationRate: "a-rate" },
    ];
  }

  constructor() {
    super();
    this.s = [0, 0, 0, 0];
    this.alive = true;
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.alive = false;
    };
  }

  process(inputs, outputs, params) {
    const input = inputs[0] && inputs[0][0];
    const out = outputs[0][0];
    if (!out) return this.alive;
    const s = this.s;
    const fr = params.frequency, dn = params.detune, rs = params.resonance, dr = params.drive;
    for (let i = 0; i < out.length; i++) {
      const x0 = input ? input[i] : 0;
      const fc = Math.min(0.45, (at(fr, i) * Math.pow(2, at(dn, i) / 1200)) / sampleRate);
      // suréchantillonnage ×2 : stable jusqu'à l'aigu
      const g = 1 - Math.exp((-TAU * fc) / 2);
      const k = at(rs, i) * 4;
      const drive = at(dr, i);
      let y = 0;
      for (let os = 0; os < 2; os++) {
        const u = softClip(drive * x0 - k * s[3]);
        s[0] += g * (u - softClip(s[0]));
        s[1] += g * (softClip(s[0]) - softClip(s[1]));
        s[2] += g * (softClip(s[1]) - softClip(s[2]));
        s[3] += g * (softClip(s[2]) - softClip(s[3]));
        y = s[3];
      }
      // compense la perte de niveau due à la résonance
      out[i] = (y * (1 + at(rs, i) * 0.8)) / Math.max(1, Math.sqrt(drive));
    }
    if (!input) {
      // entrée débranchée : laisser mourir la résonance
      if (Math.abs(s[3]) < 1e-6 && Math.abs(s[0]) < 1e-6) s[0] = s[1] = s[2] = s[3] = 0;
    }
    return this.alive;
  }
}

class CsFold extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "amount", defaultValue: 2, minValue: 0, maxValue: 12, automationRate: "a-rate" },
      { name: "bias", defaultValue: 0, minValue: -1, maxValue: 1, automationRate: "a-rate" },
      { name: "mix", defaultValue: 1, minValue: 0, maxValue: 1, automationRate: "k-rate" },
    ];
  }

  constructor() {
    super();
    this.prev = 0;
    this.lp = 0;
    this.alive = true;
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.alive = false;
    };
  }

  process(inputs, outputs, params) {
    const input = inputs[0] && inputs[0][0];
    const out = outputs[0][0];
    if (!out) return this.alive;
    const am = params.amount, bi = params.bias;
    const mix = params.mix[0];
    for (let i = 0; i < out.length; i++) {
      const x = input ? input[i] : 0;
      const a = Math.max(0.0001, at(am, i));
      const b = at(bi, i);
      // ×2 : point intermédiaire interpolé, puis moyenne (anti-repliement simple)
      const mid = (x + this.prev) * 0.5;
      const y1 = Math.sin((Math.PI / 2) * (mid * a + b));
      const y2 = Math.sin((Math.PI / 2) * (x * a + b));
      this.prev = x;
      const y = (y1 + y2) * 0.5;
      // retire la composante continue introduite par bias
      this.lp += 0.0005 * (y - this.lp);
      out[i] = mix * (y - this.lp) + (1 - mix) * x;
    }
    return this.alive;
  }
}

class CsKarplus extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "frequency", defaultValue: 220, minValue: 20, maxValue: 8000, automationRate: "a-rate" },
      { name: "detune", defaultValue: 0, minValue: -9600, maxValue: 9600, automationRate: "a-rate" },
      { name: "gate", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "a-rate" },
      { name: "decay", defaultValue: 1.5, minValue: 0.02, maxValue: 30, automationRate: "k-rate" },
      { name: "damp", defaultValue: 0.5, minValue: 0, maxValue: 1, automationRate: "k-rate" },
    ];
  }

  constructor() {
    super();
    this.buf = new Float32Array(Math.ceil(sampleRate / 20) + 4);
    this.w = 0;
    this.burst = 0;
    this.burstLp = 0;
    this.lastGate = 0;
    this.prevOut = 0;
    this.seed = 0x12345678;
    this.energy = 0;
    this.alive = true;
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.alive = false;
    };
  }

  noise() {
    let s = this.seed;
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    this.seed = s;
    return ((s >>> 0) / 4294967296) * 2 - 1;
  }

  process(inputs, outputs, params) {
    const out = outputs[0][0];
    if (!out) return this.alive;
    const ext = inputs[0] && inputs[0][0];
    const buf = this.buf;
    const n = buf.length;
    const decay = params.decay[0];
    const damp = params.damp[0];
    const bright = 1 - damp * 0.9;
    let energy = 0;
    for (let i = 0; i < out.length; i++) {
      const f = Math.max(20, at(params.frequency, i) * Math.pow(2, at(params.detune, i) / 1200));
      const gate = at(params.gate, i);
      if (gate > 0.5 && this.lastGate <= 0.5) this.burst = Math.max(2, Math.round(sampleRate / f));
      this.lastGate = gate;
      const delay = Math.min(n - 3, sampleRate / f - 0.5);
      // lecture fractionnaire (interpolation linéaire)
      let r = this.w - delay;
      if (r < 0) r += n;
      const i0 = Math.floor(r);
      const fr = r - i0;
      const a = buf[i0 % n];
      const b = buf[(i0 + 1) % n];
      const y = a + (b - a) * fr;
      // filtre de boucle : moyenne pondérée (clarté) + atténuation pour `decay` s à -60 dB
      const g = Math.pow(10, -3 / (decay * f));
      const lp = bright * y + (1 - bright) * this.prevOut;
      this.prevOut = lp;
      let excite = 0;
      if (this.burst > 0) {
        this.burstLp += bright * (this.noise() - this.burstLp);
        excite = this.burstLp;
        this.burst--;
      }
      if (ext) excite += ext[i];
      buf[this.w] = lp * g + excite;
      this.w = (this.w + 1) % n;
      out[i] = y;
      energy += y * y;
    }
    this.energy = energy;
    return this.alive;
  }
}

/**
 * Banc modal : N résonateurs à 2 pôles (zéros en ±1, gain ≈ 1 au pic) sommés.
 * Fréquence, désaccord et Q sont k-rate : les coefficients ne sont recalculés
 * que lorsqu'ils changent (au plus une fois par bloc de 128 échantillons).
 * Message `{ ratios, gains, cents }` : nouveaux partiels sans recréer le nœud.
 * Entrée muette et résonance éteinte : le bloc n'est pas calculé.
 */
class CsModal extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: "frequency", defaultValue: 220, minValue: 0, maxValue: 22000, automationRate: "k-rate" },
      { name: "detune", defaultValue: 0, minValue: -9600, maxValue: 9600, automationRate: "k-rate" },
      { name: "q", defaultValue: 40, minValue: 1, maxValue: 1000, automationRate: "k-rate" },
    ];
  }

  constructor(options) {
    super();
    this.n = 0;
    this.lastF = -1;
    this.lastQ = -1;
    this.idle = false;
    this.alive = true;
    this.configure((options && options.processorOptions) || {});
    this.port.onmessage = (e) => {
      if (e.data === "stop") this.alive = false;
      else if (e.data && typeof e.data === "object") this.configure(e.data);
    };
  }

  configure(o) {
    const ratios = Array.isArray(o.ratios) && o.ratios.length ? o.ratios.slice(0, 32) : [1, 2, 3, 4, 5, 6];
    const n = ratios.length;
    const old = { y1: this.y1, y2: this.y2, n: this.n };
    this.ratios = Float64Array.from(ratios, Number);
    this.gains = Float64Array.from(ratios, (_, i) => {
      const g = Array.isArray(o.gains) ? Number(o.gains[i]) : NaN;
      return Number.isFinite(g) ? g : 1 / Math.sqrt(i + 1);
    });
    this.mul = Float64Array.from(ratios, (_, i) => {
      const c = Array.isArray(o.cents) ? Number(o.cents[i]) : 0;
      return Math.pow(2, (Number.isFinite(c) ? c : 0) / 1200);
    });
    this.a1 = new Float64Array(n);
    this.a2 = new Float64Array(n);
    this.b = new Float64Array(n);
    this.y1 = new Float64Array(n);
    this.y2 = new Float64Array(n);
    // garde la résonance en cours des partiels conservés (pas de clic au changement)
    if (old.y1) for (let k = 0; k < Math.min(n, old.n); k++) {
      this.y1[k] = old.y1[k];
      this.y2[k] = old.y2[k];
    }
    this.x1 = this.x1 || 0;
    this.x2 = this.x2 || 0;
    this.n = n;
    this.lastF = -1;
  }

  coefficients(f, q) {
    const nyq = sampleRate * 0.49;
    for (let k = 0; k < this.n; k++) {
      const fk = f * this.ratios[k] * this.mul[k];
      if (!(fk > 0) || fk >= nyq) {
        this.a1[k] = this.a2[k] = this.b[k] = 0;
        continue;
      }
      const r = Math.exp((-Math.PI * (fk / q)) / sampleRate);
      this.a1[k] = 2 * r * Math.cos((TAU * fk) / sampleRate);
      this.a2[k] = r * r;
      this.b[k] = (1 - r * r) * 0.5;
    }
    this.lastF = f;
    this.lastQ = q;
  }

  process(inputs, outputs, params) {
    const out = outputs[0][0];
    if (!out) return this.alive;
    const input = inputs[0] && inputs[0][0];
    const n = this.n;
    let peakIn = 0;
    if (input) for (let i = 0; i < input.length; i++) {
      const a = input[i] < 0 ? -input[i] : input[i];
      if (a > peakIn) peakIn = a;
    }
    if (peakIn < 1e-7 && this.idle) {
      out.fill(0);
      return this.alive;
    }
    const f = params.frequency[0] * Math.pow(2, params.detune[0] / 1200);
    const q = params.q[0];
    if (f !== this.lastF || q !== this.lastQ) this.coefficients(f, q);
    const { a1, a2, b, gains, y1, y2 } = this;
    const makeup = Math.sqrt(q) * 0.5;
    let x1 = this.x1, x2 = this.x2;
    let energy = 0;
    for (let i = 0; i < out.length; i++) {
      const x = input ? input[i] : 0;
      const dx = x - x2;
      let sum = 0;
      for (let k = 0; k < n; k++) {
        const y = b[k] * dx + a1[k] * y1[k] - a2[k] * y2[k];
        y2[k] = y1[k];
        y1[k] = y;
        sum += gains[k] * y;
      }
      x2 = x1;
      x1 = x;
      const o = sum * makeup;
      out[i] = o;
      energy += o * o;
    }
    this.x1 = x1;
    this.x2 = x2;
    // garde-fou : une valeur non finie (entrée NaN…) ne doit pas rendre la voix muette pour toujours
    if (!Number.isFinite(energy)) {
      out.fill(0);
      y1.fill(0);
      y2.fill(0);
      this.x1 = this.x2 = 0;
      return this.alive;
    }
    // résonance éteinte : états remis à zéro (évite les nombres dénormalisés) et blocs suivants sautés
    this.idle = peakIn < 1e-7 && energy < 1e-12;
    if (this.idle) {
      y1.fill(0);
      y2.fill(0);
      this.x1 = this.x2 = 0;
    }
    return this.alive;
  }
}

registerProcessor("cs-osc", CsOsc);
registerProcessor("cs-ladder", CsLadder);
registerProcessor("cs-fold", CsFold);
registerProcessor("cs-karplus", CsKarplus);
registerProcessor("cs-modal", CsModal);

/* ------------------------------------------------------------------ */
/* cs-modular : rack modulaire complet dans un seul processeur          */
/* ------------------------------------------------------------------ */
//
// Tous les modules sont calculés échantillon par échantillon : une boucle de câbles
// ne coûte qu'un échantillon de retard, et changer le graphe garde l'état des modules
// (oscillateurs, retards, compteurs) : le son ne se coupe pas.
// Conventions : audio et CV autour de ±1, 1 = une octave en V/OCT, porte haute au-dessus de 0,5.
// Les entrées / potards / sorties de chaque type sont décrits dans modular/defs.ts (même ordre).

const C4 = 261.6255653;
const SCOPE = 64;
const EXP2 = Float64Array.from({ length: 4097 }, (_, k) => Math.pow(2, k / 4096));
const OCTAVES = Float64Array.from({ length: 2048 }, (_, k) => Math.pow(2, k - 1024));
/** 2 puissance x par table (erreur relative sous 1e-8) : refait à chaque échantillon par tout module modulé. */
function exp2(x) {
  if (!(x > -1000)) return x === x ? 0 : NaN;
  if (x > 1000) return Infinity;
  const n = Math.floor(x);
  const f = (x - n) * 4096;
  const k = f | 0;
  return (EXP2[k] + (EXP2[k + 1] - EXP2[k]) * (f - k)) * OCTAVES[n + 1024];
}
const NONE = new Float64Array(128);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Front montant de l'entrée `k` (seuil 0,5, réarmé sous 0,2). */
function up(m, k, v) {
  if (m.g[k]) {
    if (v < 0.2) m.g[k] = 0;
    return false;
  }
  if (v > 0.5) {
    m.g[k] = 1;
    return true;
  }
  return false;
}
/** Porte haute (même hystérésis). */
function hi(m, k, v) {
  up(m, k, v);
  return m.g[k];
}
const pulse = (sr) => (sr * 0.002) | 0;
/**
 * Une note de la main : [graine, part, compte, force, durée, tenue (part du temps jusqu'à la suivante)]. Un motif de 8 notes qui revient, retouché toutes les 32,
 * plus une part toujours neuve ; la première note du motif est appuyée, une note forte est aussi un peu plus longue.
 */
function strike(h) {
  const n = h[2]++;
  const luck = (k) => frac(Math.sin((h[0] + k) * 12.9898) * 43758.5453);
  const at = n % 8;
  const motif = Math.floor(n / 32) * (luck(at + 71) < 0.3 ? 1 : 0);
  const own = luck(at * 3.1 + motif * 17.3);
  const fresh = luck(200 + n * 1.37);
  h[3] = clamp(0.36 + 0.42 * own + 0.18 * fresh + (at ? 0 : 0.12), 0.2, 1);
  const x = fresh < 0.2 ? luck(400 + n * 2.11) : luck(at * 5.7 + 33 + motif * 9.1);
  const fine = (0.88 + 0.24 * fresh) * (0.8 + 0.32 * h[3]);
  h[4] = (x < 0.34 ? 0.35 : x < 0.72 ? 0.75 : 1.4) * fine;
  h[5] = (x < 0.34 ? 0.2 : x < 0.72 ? 0.5 : 1) * fine;
  return h[3];
}
/** Extinction des instruments accordés du module JOUÉ, en secondes, par rang. */
/**
 * Un chanteur : des prises tenues dont chaque période a la même durée, relues période par période à la hauteur voulue.
 * Le timbre de la voyelle ne bouge pas avec la note, et l'on glisse d'une voyelle à l'autre sans coupure.
 */
const HANN = Float64Array.from({ length: 1026 }, (_, k) => 0.5 + 0.5 * Math.cos((Math.PI * Math.min(k, 1024)) / 1024));
class Singer {
  constructor(who) {
    this.who = who;
    this.next = 0;
    this.pos = 20 + Math.random() * 200;
    this.dir = 1;
    this.note = NaN;
    this.goal = 0;
    this.amp = 0;
    this.a = 0;
    this.b = 1;
    this.mix = 0;
    this.lp = this.lq = 0;
    this.open = 1;
    this.walk = 0;
    this.beat = Math.random();
    this.pace = 4.9 + Math.random() * 0.9;
    this.grains = Array.from({ length: 6 }, () => ({ on: 0, t: 0, half: 1, x: 0, y: 0, mix: 0, gain: 0 }));
  }
  /** Un échantillon ; `t` est la banque, `note` en octaves depuis do 4, `a` vers `b` les voyelles, `mix` leur mélange. */
  sing(t, sr, note) {
    if (this.amp < 1e-4) return (this.lp = this.lq = 0);
    const z = t.cuts;
    const A = (this.who * 5 + this.a) * 3;
    const P = z[A + 2];
    if (--this.next <= 0) {
      const T = sr / (261.626 * exp2(note));
      this.next += Math.max(8, T * (1 + (Math.random() - 0.5) * 0.006));
      const half = T < P ? (P + T) / 2 : P;
      const n = Math.floor(z[A + 1] / P) - 3;
      this.pos += (this.dir * T) / P;
      if (this.pos > n) (this.pos = n), (this.dir = -1);
      if (this.pos < 2) (this.pos = 2), (this.dir = 1);
      const at = (Math.floor(this.pos) + 0.5) * P;
      const g = this.grains.find((x) => !x.on) || this.grains[0];
      g.on = 1;
      g.t = -half;
      g.half = half;
      g.x = z[A] + at;
      g.y = z[(this.who * 5 + this.b) * 3] + at;
      g.mix = this.mix;
      g.gain = T < P ? T / half : Math.sqrt(T / P);
    }
    let y = 0;
    const b = t.data;
    for (let k = 0; k < 6; k++) {
      const g = this.grains[k];
      if (!g.on) continue;
      const w = HANN[((Math.abs(g.t) / g.half) * 1024) | 0];
      let p = g.x + g.t;
      let j = p | 0;
      let v = g.mix > 0.98 ? 0 : (b[j] + (b[j + 1] - b[j]) * (p - j)) * (1 - g.mix);
      if (g.mix > 0.02) {
        p = g.y + g.t;
        j = p | 0;
        v += (b[j] + (b[j + 1] - b[j]) * (p - j)) * g.mix;
      }
      y += v * w * g.gain;
      if (++g.t >= g.half) g.on = 0;
    }
    // la bouche : fermée, il ne reste que le bas
    this.lp += (y - this.lp) * this.open;
    this.lq += (this.lp - this.lq) * this.open;
    return this.lq * this.amp;
  }
}
/** Ouverture de la bouche (0 fermée, 1 ouverte) en coefficient de filtre. */
const mouth = (x, sr) => 1 - Math.exp((-TAU * 330 * exp2(x * 5.4)) / sr);
/** Voyelles, dans l'ordre de la banque. */
const [VA, VE, VI, VO, VU] = [0, 1, 2, 3, 4];
/** Pupitres, du grave à l'aigu : banque, chanteurs, tessiture (MIDI), place dans l'espace. */
const PARTS = [
  [1, [4, 3, 2], 43, 55, 0.35],
  [1, [0, 1, 2], 52, 64, -0.45],
  [0, [3, 4, 1], 60, 70, 0.5],
  [0, [0, 2, 1], 64, 77, -0.3],
];
/**
 * Gestes du module JEU : clavier ou non, écart entre deux cordes (s) ou pédale, une mesure de 16 pas, une de 12.
 * Guitare : D U aller et retour, d u légers, x étouffé, p paume posée, B b basses, T trois doigts, 1-4 cordes depuis l'aigu, - main levée.
 * Clavier, gauche|droite : W grave tenu, O octave, 1 5 3 8 degrés, S deux notes ; C c accord, r égrené, M octaves, m deux notes, t i dessus et milieu, g appoggiature, 1-4 notes de l'accord.
 */
const GESTES = [
  [0, 0.014, "D...D.U...U.D.U.", "D...U.D...U."], // ballade au feu de bois
  [0, 0.011, "D..UD.UUx.UUD.U.", "D..UD.U.D.UU"], // pop en doubles
  [0, 0.008, "..U-..U-..U-..u-", "..U-..U-..U-"], // contretemps
  [0, 0.006, "D-xxU-xUxxD-xUx-", "D-xU-xD-xUx-"], // cocottes
  [0, 0.007, "p.p.p.pDp.p.p.D.", "p.p.D.p.p.D."], // paume posée
  [0, 0.004, "B..T..T.b..T..T.", "B..T..b..T.."], // pouce et trois doigts
  [0, 0.01, "D.xUD.UxD.xUDxUU", "D.xUD.xUD.UU"], // battement latin
  [0, 0.004, "B.3.2.1.b.3.2.1.", "B.3.2.1.2.3."], // arpège
  [0, 0.004, "B.2.b.1.B.3b.2.1", "B.2.1.b.2.1."], // picking
  [0, 0.007, "D.--d.--D.--d.--", "D.--d.--D.--"], // quatre à la mesure
  [1, 1, "W.......5...8...|C...i.t.c...i.t.", "W.....5.8...|C..i.t.c.i.t"], // ballade
  [1, 0, "O...S...5...S...|..c...C...c..gt.", "O...S...S...|..c.C.c...C."], // pompe
  [1, 1, "1.5.3.5.1.5.3.5.|C.......c...t.i.", "1.5.3.5.3.5.|C.....c...t."], // basse d'Alberti
  [1, 0, "1.....5.8.....5.|M..M..M.m..M..M.", "1...5...8...|M..M..M..M.."], // montuno
  [1, 0, "O.......1.......|C..C..C...C..c..", "O.....1.....|C..C..C..C.."], // plaqués
  [1, 0, "S.........S.....|..c....c..r....c", "S.....S.....|..c..c..c..r"], // jazz
];
/** Doigté : pour chaque corde, la note de l'accord la plus proche du sillet ; la main bouge le moins possible. */
function fret(notes, root, g) {
  const open = [40, 45, 50, 55, 59, 64];
  const pcs = new Set([...notes, root].map((n) => ((n % 12) + 12) % 12));
  const bass = ((root % 12) + 12) % 12;
  let best = null;
  let low = 1e9;
  for (let pos = 0; pos < 9; pos++) {
    const N = open.map((s) => {
      if (!pos && pcs.has(s % 12)) return s;
      for (let f = Math.max(1, pos); f < Math.max(1, pos) + 4; f++) if (pcs.has((s + f) % 12)) return s + f;
      return null;
    });
    // la basse de l'accord en bas : ce qui est dessous ne sonne pas
    const from = N.findIndex((n, k) => n !== null && n % 12 === bass && k < 3);
    for (let k = 0; k < Math.max(0, from); k++) N[k] = null;
    const got = new Set(N.filter((n) => n !== null).map((n) => n % 12));
    const cost = (from < 0 ? 4 : 0) + (pcs.size - got.size) * 3 + N.filter((n) => n === null).length + Math.abs(pos - g[6]) * 0.45 + pos * 0.25;
    if (cost < low) (low = cost), (best = N), (g[8] = pos);
  }
  g[6] = g[8] || 0;
  return best;
}
/** Quatre voix : la basse de l'accord en bas, les autres au plus près de leur note d'avant, sans se croiser ni oublier une note. */
function choir(notes, low, was) {
  const pc = (n) => ((n % 12) + 12) % 12;
  const set = [...new Set(notes.map(pc))];
  const all = PARTS.map(([, , a, b], p) => {
    const L = [];
    for (let n = a; n <= b; n++) if (p ? set.includes(pc(n)) : pc(n) === pc(low)) L.push(n);
    return L.length ? L : [Math.round((a + b) / 2)];
  });
  let best = was;
  let least = 1e9;
  for (const b of all[0])
    for (const t of all[1])
      for (const c of all[2])
        for (const d of all[3]) {
          if (t <= b || c < t || d <= c) continue;
          const miss = set.filter((x) => ![b, t, c, d].some((n) => pc(n) === x)).length;
          const cost = Math.abs(b - was[0]) * 0.6 + Math.abs(t - was[1]) + Math.abs(c - was[2]) + Math.abs(d - was[3]) * 1.1 + miss * 9 + (Math.abs(b - 49) + Math.abs(t - 58) + Math.abs(c - 65) + Math.abs(d - 70)) * 0.22;
          if (cost < least) (least = cost), (best = [b, t, c, d]);
        }
  return best;
}
/** Deux mains : la basse à gauche, l'accord à droite dans le renversement le plus proche du précédent. */
function keys(notes, root, g) {
  const pc = (n) => ((n % 12) + 12) % 12;
  const low = 36 + pc(root) + (pc(root) < 5 ? 12 : 0);
  const has = (k) => notes.some((n) => pc(n) === pc(root + k));
  const fifth = low + (has(7) ? 7 : has(6) ? 6 : has(8) ? 8 : 7);
  const tenth = low + 12 + (has(4) ? 4 : has(3) ? 3 : has(5) ? 5 : 2);
  const set = [...new Set(notes.map(pc))];
  let hand = [];
  let least = 1e9;
  for (let turn = 0; turn < set.length * 2; turn++) {
    let at = 54 + turn * 3;
    const H = [];
    for (let k = 0; k < set.length; k++) {
      const n = set.map((p) => at + 1 + pc(p - at - 1)).filter((x) => !H.some((h) => pc(h) === pc(x))).sort((a, b) => a - b)[0];
      H.push(n);
      at = n;
    }
    const mid = H.reduce((a, b) => a + b, 0) / H.length;
    const cost = Math.abs(mid - g[7]) + Math.abs(mid - 65) * 0.35;
    if (cost < least) (least = cost), (hand = H);
  }
  g[7] = hand.reduce((a, b) => a + b, 0) / hand.length;
  return { low, fifth, tenth, hand };
}
const RING = { 12: 0.17, 13: 0.32, 14: 0.4, 15: 0.8, 16: 0.45, 17: 0.3 };
/** 2^x mémorisé tant que x ne bouge pas. */
function p2(m, k, x) {
  if (m.kx[k] !== x) {
    m.kx[k] = x;
    m.ky[k] = exp2(x);
  }
  return m.ky[k];
}
/** Coefficient d'un pôle pour un temps en s. */
function coef(m, k, s, sr) {
  if (m.kx[k] !== s) {
    m.kx[k] = s;
    m.ky[k] = 1 - exp2(1.4426950408889634 * -1 / (Math.max(s, 0.0002) * sr));
  }
  return m.ky[k];
}
/** Quatre points, courbe lisse ; hors du son, silence. */
function cubic(b, x) {
  const j = Math.floor(x);
  if (j < 1 || j + 2 >= b.length) return 0;
  const f = x - j;
  const c = (b[j + 1] - b[j - 1]) * 0.5;
  const v = b[j] - b[j + 1];
  const w = c + v;
  const a = w + v + (b[j + 2] - b[j]) * 0.5;
  return ((a * f - w - a) * f + c) * f + b[j];
}
/** Son sous la main à la vitesse `v` : moyenné quand il file, adouci quand il traîne, pour ne grésiller ni dans l'un ni dans l'autre. */
function grain(m, b, x, v) {
  let y = cubic(b, x);
  if (v > 1.2) y = (y * 2 + cubic(b, x - v * 0.5) + cubic(b, x + v * 0.5)) * 0.25;
  const k = Math.min(1, 0.06 + v * 1.1);
  m.ph += (y - m.ph) * k;
  m.b2 = (m.b2 || 0) + (m.ph - (m.b2 || 0)) * k;
  return m.b2;
}
const buf = (m, n) => m.buf || (m.buf = new Float32Array(n));
function readAt(b, w, d) {
  const n = b.length;
  let r = w - d;
  if (r < 0) r += n;
  // un reste infime sous zéro s'arrondit à `n` : juste après la fin du tampon
  if (r >= n) r = 0;
  const i = r | 0;
  const a = b[i];
  return a + (b[i + 1 === n ? 0 : i + 1] - a) * (r - i);
}
const SCALES = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  [0, 2, 4, 5, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 10],
  [0, 2, 3, 5, 7, 9, 10],
  [0, 1, 3, 5, 7, 8, 10],
  [0, 2, 4, 6, 7, 9, 11],
  [0, 2, 3, 5, 7, 8, 11],
  [0, 3, 5, 7, 10],
  [0, 2, 4, 7, 9],
  [0, 2, 4, 6, 8, 10],
  [0, 4, 7],
  [0, 3, 7],
  [0, 7],
  [0],
  // altérée, lydienne 7e mineure, mineure mélodique, diminuée
  [0, 1, 3, 4, 6, 8, 10],
  [0, 2, 4, 6, 7, 9, 10],
  [0, 2, 3, 5, 7, 9, 11],
  [0, 1, 3, 4, 6, 7, 9, 10],
  // hijaz, hongroise, rast et bayati (quarts de ton), todi
  [0, 1, 4, 5, 7, 8, 10],
  [0, 2, 3, 6, 7, 8, 11],
  [0, 2, 3.5, 5, 7, 9, 10.5],
  [0, 1.5, 3, 5, 7, 8, 10],
  [0, 1, 3, 6, 7, 8, 11],
  // cinq notes : tizita mineure, anchihoye, in-sen, pelog
  [0, 2, 3, 7, 8],
  [0, 1, 5, 6, 9],
  [0, 1, 5, 7, 10],
  [0, 1, 3, 7, 8],
];
/** Degrés d'un accord au-dessus de sa fondamentale : quinte, trois sons, sus2, sus4, septième et neuvième (la basse porte la fondamentale). */
const CHORDS = [[0, 4, 0], [0, 2, 4], [0, 1, 4], [0, 3, 4], [2, 4, 6], [2, 6, 8], [0, 3, 6], [3, 6, 8], [2, 6, 12]];
function shapes(o, ph, dt, pw) {
  o[0] = Math.sin(TAU * ph);
  o[1] = ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph;
  o[2] = 2 * ph - 1 - polyBlep(ph, dt);
  let q = ph - pw;
  if (q < 0) q += 1;
  o[3] = (ph < pw ? 1 : -1) + polyBlep(ph, dt) - polyBlep(q, dt);
}
const wrap = (x, n) => ((x % n) + n) % n;
/** Les 24 façons de ranger quatre signaux ; la première ne change rien. */
const ORDERS = [];
for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && a !== c && b !== c) ORDERS.push([a, b, c, 6 - a - b - c]);
/** Sortie `k` = entrée `n` ; à chaque changement, l'écart est rattrapé en ~2 ms, sans clic. */
function jump(m, i, o, k, n) {
  const l = m.l || (m.l = { at: [0, 0, 0, 0], gap: [0, 0, 0, 0] });
  if (l.at[k] !== n) {
    if (l.at[k]) l.gap[k] += i[l.at[k]] - i[n];
    l.at[k] = n;
  }
  l.gap[k] *= 0.97;
  if (Math.abs(l.gap[k]) < 1e-5) l.gap[k] = 0;
  o[k] = i[n] + l.gap[k];
}
const tri = (ph) => (ph < 0.5 ? 4 * ph - 1 : 3 - 4 * ph);
const SPREAD = [-0.055, -0.0315, -0.0098, 0, 0.0104, 0.0313, 0.0538];

/**
 * Coins et sauts sans repliement : résidus d'une marche (BLEP) et d'un changement de pente (BLAMP)
 * à bande limitée, tabulés sur ±8 échantillons. La sortie a 8 échantillons de retard.
 */
const HALF = 8;
const FINE = 128;
const [BLEP, BLAMP] = (() => {
  const n = HALF * 2 * FINE;
  const step = new Float64Array(n + 2);
  let sum = 0;
  for (let k = 0; k <= n; k++) {
    const t = k / FINE - HALF;
    const x = Math.PI * t * 0.78;
    const c = 0.5 + 0.5 * Math.cos((Math.PI * t) / HALF);
    const y = (Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x) * c * (0.6 + 0.4 * c);
    step[k] = sum + y / 2;
    sum += y;
  }
  const ramp = new Float64Array(n + 2);
  let area = 0;
  for (let k = 0; k <= n; k++) {
    step[k] = step[k] / sum - (k >= n / 2 ? 1 : 0);
    // trapèzes ; à la marche même, la valeur vue de gauche
    if (k) area += ((step[k - 1] + (k === n / 2 ? step[k] + 1 : step[k])) / 2) / FINE;
    ramp[k] = area;
  }
  return [step, ramp];
})();

class Wave {
  constructor(outs, voices = 0) {
    this.b = Array.from({ length: outs }, () => new Float64Array(32));
    this.w = 0;
    this.ph = Float64Array.from({ length: voices }, () => Math.random());
    this.tick = 0;
    this.slow = Math.random() * 2 - 1;
    this.fast = 0;
    this.pitch = 0;
  }
  /** Flottement d'un oscillateur analogique, en demi-tons : dérive lente et petits écarts. */
  wander(depth, sr) {
    if (--this.tick <= 0) {
      this.tick = 64;
      const k = 64 / sr;
      this.slow += (Math.random() * 2 - 1) * Math.sqrt(k) * 0.9 - this.slow * k * 0.5;
      this.fast += (Math.random() * 2 - 1 - this.fast) * k * 24;
    }
    this.pitch = (this.slow * 0.35 + this.fast * 0.6) * depth;
    return this.pitch;
  }
  /** Saut de hauteur `j`, il y a `d` échantillon (0..1). */
  step(c, j, d) {
    this.add(BLEP, this.b[c], j, d);
  }
  /** Changement de pente `j` par échantillon. */
  bend(c, j, d) {
    this.add(BLAMP, this.b[c], j, d);
  }
  add(table, b, j, d) {
    const x = d * FINE;
    const k0 = x | 0;
    const f = x - k0;
    for (let k = 0; k < HALF * 2; k++) {
      const p = k * FINE + k0;
      // pas d'interpolation à travers la marche elle-même
      const y = table === BLEP && p === HALF * FINE - 1 ? table[p] : table[p] + (table[p + 1] - table[p]) * f;
      b[(this.w + 32 - HALF + k) & 31] += y * j;
    }
  }
  /** Range l'échantillon courant et rend celui d'il y a 8. */
  out(c, v) {
    const b = this.b[c];
    b[this.w] += v;
    const k = (this.w + 32 - HALF) & 31;
    const y = b[k];
    b[k] = 0;
    return y;
  }
  next() {
    this.w = (this.w + 1) & 31;
  }
}
/** Phase dont le milieu du cycle est déplacé en `knee`. */
const warp = (ph, knee) => (knee === 0.5 ? ph : ph < knee ? (0.5 * ph) / knee : 0.5 + (0.5 * (ph - knee)) / (1 - knee));
/** Dent de scie et sa jumelle, un demi-cycle plus loin. */
const teeth = (ph, twin, size) => (twin ? size * (ph - 0.5 - twin * (ph < 0.5 ? ph : ph - 1)) : 2 * ph - 1);
/** Pas suivant d'un compteur 0..n-1 (part de -1 pour que la première horloge joue le pas 0). */
/**
 * Accidents de SECTION, posés sur les phrases : un trou avant la reprise, la batterie qui s'arrête, une voix seule, un
 * arrêt net, une entrée en avance, un écart de tonalité, un tempo retenu. Rares au milieu d'une phrase, fréquents à la
 * fin, jamais deux fois de suite les mêmes, et rien au premier passage : il faut un cours pour en dévier.
 * m.l : 0 croches de mesure écoulées, 1 croches par mesure, 2 mesure dans l'étape, 3 mesures par étape, 4 mesures en
 * tout, 5 accident, 6 et 7 les deux précédents, 8 longueur ou voie, 9 mesures restantes, 10 repos, 11 étape
 */
function detour(m, i, q, o, s, at) {
  const l = m.l || (m.l = Object.assign(new Float64Array(12), { 1: 16, 3: 4, 5: -1, 6: -1, 7: -1, 11: -1 }));
  const dice = (z) => ((z = Math.sin((l[4] + 1) * 78.233 + q[10] * 12.9898 + z * 37.719) * 43758.5453), z - Math.floor(z));
  const all = (() => {
    let x = 0;
    for (let k = 0; k < Math.round(q[8]); k++) x |= Math.round(q[k]);
    return x;
  })();
  const bar = up(m, 3, i[3]);
  if (up(m, 2, i[2]) && !bar) l[0]++;
  if (bar) {
    if (l[4] > 0 && l[0] > 2) l[1] = l[0] + 1;
    l[0] = 0;
    l[4]++;
    if (at !== l[11]) {
      if (l[2] > 0) l[3] = l[2] + 1;
      l[11] = at;
      l[2] = 0;
    } else l[2]++;
    if (l[9] > 1) l[9]--;
    else {
      if (l[5] >= 0) (l[7] = l[6]), (l[6] = l[5]);
      l[5] = -1;
      l[9] = 0;
      if (l[10] > 0) l[10]--;
      const last = l[2] >= l[3] - 1;
      const half = l[2] % 4 === 3;
      if (l[4] > 6 && !l[10] && dice(1) < q[11] * (last ? 0.72 : half ? 0.3 : 0.07)) {
        const n = [1, 2, 4, 8].filter((b) => s & b).length;
        // à la fin d'une étape, ce qui coupe et relance ; au milieu, ce qui dévie
        const bag = last ? [0, 0, 1, 2, 3, 6, 6] : [0, 1, 2, 4, 5, 5];
        const can = bag.filter((k) => k !== l[6] && k !== l[7] && (k !== 1 || (s & 8 && n > 1)) && (k !== 2 || n > 2) && (k !== 4 || all & ~s));
        if (can.length) {
          const k = (l[5] = can[(dice(2) * can.length) | 0]);
          l[9] = k === 5 && dice(3) < 0.5 ? 2 : 1;
          l[10] = 2;
          if (k === 0) l[8] = [2, 3, 4, 6][(dice(4) * 4) | 0];
          if (k === 2) l[8] = [4, 4, 2, 1].filter((b) => s & b)[(dice(4) * [4, 4, 2, 1].filter((b) => s & b).length) | 0];
          if (k === 4) l[8] = [1, 2, 4, 8].filter((b) => all & ~s & b)[(dice(4) * [1, 2, 4, 8].filter((b) => all & ~s & b).length) | 0];
          // tons voisins : la sous-dominante et la dominante d'abord
          if (k === 5) l[8] = [5, -5, 5, -5, 3, -2][(dice(4) * 6) | 0];
        }
      }
    }
  }
  const left = l[1] - l[0];
  o[4] = l[5] === 5 ? l[8] / 12 : 0;
  // le tempo se retient sur les deux derniers temps, moins quand la batterie tient le pas
  o[5] = l[5] === 6 && left <= 8 ? (-(9 - left) / 8) * (s & 8 ? 0.22 : 0.55) : 0;
  if (l[5] === 0) return left <= l[8] ? 0 : s;
  if (l[5] === 1) return s & 7;
  if (l[5] === 2) return l[8];
  if (l[5] === 3) return l[0] < 2 ? s : 0;
  if (l[5] === 4) return left <= l[1] / 2 ? s | l[8] : s;
  return s;
}
function stepper(m, clk, rst, n) {
  if (up(m, 1, rst)) m.a = -1;
  if (!up(m, 0, clk)) return false;
  m.a = m.a + 1 >= n ? 0 : m.a + 1;
  return true;
}

// --- le scratch ---
// Une figure : durée en doubles croches, et pour chaque instant u de 0 à 1 la place du disque (0 à 1) et le fader (0 à 1).
// Le fader fait la moitié du travail : il coupe le tournant du chirp, clique dans l'élan du flare, hache le transformer.
const swing = (u) => (1 - Math.cos(Math.PI * clamp(u, 0, 1))) / 2;
const there = (u) => (u < 0.5 ? swing(u * 2) : swing(2 - u * 2));
/** `n` clics dans chaque sens : le fader se ferme un instant et rouvre, sans toucher au tournant. */
const clicks = (u, n) => {
  const s = ((u * 2) % 1) * (n + 1);
  const k = Math.round(s);
  return k > 0 && k <= n && Math.abs(s - k) < 0.17 ? 0 : 1;
};
const FIGURES = {
  // aller, retour, fader ouvert
  baby: [2, (u) => there(u), () => 1],
  // le poignet tremble
  scribble: [2, (u) => 0.2 * (1 - Math.cos(TAU * u * 4)), () => 1],
  // on pousse et on coupe : le retour ne s'entend pas
  stab: [2, (u) => (u < 0.4 ? u / 0.4 : swing((1 - u) / 0.6)), (u) => (u < 0.38 ? 1 : 0)],
  // le son joue à sa vitesse, puis retour muet
  forward: [4, (u) => (u < 0.72 ? u / 0.72 : swing((1 - u) / 0.28)), (u) => (u < 0.7 ? 1 : 0)],
  // fader refermé sur le tournant, le cri d'oiseau
  chirp: [2, (u) => there(u), (u) => clamp((Math.abs(u - 0.5) - 0.07) * 9, 0, 1) * (u > 0.93 ? 0 : 1)],
  // disque lent, fader haché en doubles croches et triples
  transformer: [4, (u) => there(u), (u) => ((u * 8) % 1 < 0.52 ? 1 : 0)],
  transformer3: [4, (u) => there(u), (u) => ((u * 12) % 1 < 0.5 && (u * 4) % 1 < 0.92 ? 1 : 0)],
  flare: [2, (u) => there(u), (u) => clicks(u, 1)],
  flare2: [2, (u) => there(u), (u) => clicks(u, 2)],
  orbit: [4, (u) => there((u * 2) % 1), (u) => clicks((u * 2) % 1, 1)],
  // quatre doigts sur le fader
  crab: [2, (u) => there(u), (u) => ((u * 8) % 1 < 0.6 ? 1 : 0)],
  // le mouvement s'arrête en route
  tear: [2, (u) => (u < 0.4 ? swing(u / 0.4) : u < 0.62 ? 1 - 0.5 * swing((u - 0.4) / 0.22) : u < 0.74 ? 0.5 : 0.5 * swing((1 - u) / 0.26)), () => 1],
  rest: [2, () => 0, () => 0],
};
// pente la plus raide de chaque figure, fader ouvert : elle dit à quelle vitesse le disque passera
for (const f of Object.values(FIGURES)) {
  f[3] = 0.5;
  for (let k = 1; k < 1000; k++) if (f[2](k / 1000) > 0) f[3] = Math.max(f[3], Math.abs(f[1](k / 1000) - f[1]((k - 1) / 1000)) * 1000);
}
/** Phrases de huit doubles croches, comme on les travaille : une idée, sa réponse. */
const PHRASES = [
  "baby baby chirp chirp", "chirp chirp stab stab", "stab stab baby scribble", "flare flare chirp chirp", "orbit chirp stab", "transformer baby stab", "transformer3 flare2 stab", "baby flare baby flare2",
  "crab crab stab rest", "tear tear chirp stab", "forward stab stab", "forward chirp chirp", "stab rest stab scribble", "chirp flare orbit", "baby tear crab stab", "flare2 flare2 orbit", "stab stab stab rest", "scribble stab chirp rest",
].map((x) => x.split(" "));

/** Les phrases d'un enregistrement : des mots [début, fin] séparés par moins d'un quart de seconde. Cherchées une fois par son. */
function spoken(t, sr) {
  if (t.lines) return t.lines;
  const b = t.data;
  const hop = Math.round(0.01 * sr);
  const env = [];
  for (let k = 0; k + hop <= b.length; k += hop) {
    let e = 0;
    for (let j = 0; j < hop; j += 4) e += b[k + j] * b[k + j];
    env.push(Math.sqrt((e * 4) / hop));
  }
  // le seuil suit l'enregistrement : au-dessus de son souffle, sous sa voix
  const order = [...env].sort((x, y) => x - y);
  const low = order[(order.length * 0.1) | 0] || 0;
  const high = order[(order.length * 0.9) | 0] || 0;
  const gate = Math.max(0.004, low + (high - low) * 0.12);
  const words = [];
  for (let k = 0, from = -1, off = 0; k <= env.length; k++) {
    if (k < env.length && env[k] > gate) {
      if (from < 0) from = k;
      off = 0;
    } else if (from >= 0 && (++off >= 6 || k === env.length)) {
      if (k - off - from >= 4) words.push([from * hop, (k - off + 2) * hop]);
      from = -1;
    }
  }
  const lines = [];
  for (const w of words) {
    const last = lines[lines.length - 1];
    if (last && w[0] - last[last.length - 1][1] < 0.25 * sr) last.push(w);
    else lines.push([w]);
  }
  return (t.lines = lines);
}
/** Ce que le disque dira une fois lâché : [début, fin, durée du fondu]. Une phrase entière si elle tient dans `room`, sinon jusqu'au dernier mot qui tient. */
function pickLine(t, sr, near, room, was) {
  const n = t.data.length;
  const long = (l) => l[l.length - 1][1] - l[0][0];
  const all = spoken(t, sr).filter((l) => l[0][0] !== was);
  const good = all.filter((l) => long(l) >= 0.9 * sr);
  const close = good.filter((l) => Math.abs(l[0][0] / n - near) < 0.25);
  const list = close.length ? close : good.length ? good : all.sort((x, y) => long(y) - long(x)).slice(0, 1);
  if (!list.length) return [near * n, Math.min(n, near * n + room), 0.3 * sr];
  const l = list[(Math.random() * list.length) | 0];
  const from = l[0][0];
  const fits = l.filter((w) => w[1] - from <= room);
  // un son tenu, sans mot où s'arrêter : il s'éteint en fondu
  return fits.length ? [from, fits[fits.length - 1][1], 0.03 * sr] : [from, from + room, 0.35 * sr];
}

/**
 * Une main sur le disque : des phrases de deux mesures (une idée, sa reprise, une variante, une chute), une respiration
 * de temps en temps. Rend la place du disque en parts de `wide` ; `hand2[8]` est le fader, de 0 à 1.
 */
function hand(m, tick, wide, sr) {
  let h = m.hand2;
  if (!h) {
    h = m.hand2 = Object.assign(new Float64Array(12), { 0: 6000 });
    m.figs = [];
    m.idea = null;
  }
  h[1]++;
  if (up(m, 3, tick)) {
    if (h[10]) h[0] = clamp(h[1], 0.03 * sr, 0.6 * sr);
    h[10] = 1;
    h[1] = 0;
    h[2]++;
    if (!m.fig || h[2] >= m.fig[0] * m.wrist) {
      h[2] = 0;
      if (!m.figs.length) {
        // deux mesures : A A' A B, puis une autre idée
        const pick = () => PHRASES[(Math.random() * PHRASES.length) | 0];
        const a = pick();
        m.idea = (m.idea || 0) + 1;
        const again = a.map((x) => (x !== "rest" && Math.random() < 0.3 ? ["chirp", "stab", "flare", "crab", "baby"][(Math.random() * 5) | 0] : x));
        // une figure remplacée garde sa place dans la mesure
        const fit = (list, like) => list.map((x, j) => (FIGURES[x][0] === FIGURES[like[j]][0] ? x : like[j]));
        m.figs = [...a, ...fit(again, a), ...(Math.random() < 0.25 ? ["rest", "rest", "rest", "rest"] : a), ...pick()];
      }
      m.fig = FIGURES[m.figs.shift()];
      // le poignet ne suit pas la double croche : un geste prend le double de sa durée écrite, sauf au tempo très lent
      m.wrist = h[0] < 0.2 * sr ? 2 : 1;
      // l'élan : la vitesse au plus vif du geste, du son un peu ralenti à deux fois sa vitesse ; l'accent : jamais deux fois le même
      h[6] = 0.9 + 1.1 * Math.random() ** 1.5;
      h[7] = 0.62 + 0.38 * Math.random();
    }
  }
  if (!m.fig) return (h[8] = 0);
  const long = m.fig[0] * m.wrist;
  const u = ((h[2] + Math.min(0.999, h[1] / h[0])) / long) % 1;
  const reach = (h[6] * long * h[0]) / (m.fig[3] * sr);
  h[8] = m.fig[2](u) * h[7];
  return (m.fig[1](u) * Math.min(reach, 0.9)) / wide;
}
// --- le phrasé d'une voix ---
// Une mesure en doubles croches : a, b, c, une syllabe sur cette note de l'accord ; un point, on tient. Des longues, des
// brèves, des levées, des anticipations : c'est ce qui sépare une phrase d'une machine à écrire.
const SONGS = {
  16: [
    ["a.....b.c.......", "a...b...c.....b.", "..a.b...c.......", "c.....b.a.......", "a..b..c.....b...", "b.....c.b...a...", "....a.b.c....b.."],
    ["a..b..c...b.a...", "a.a.b...c..b....", "..a.b.c.b...a...", "a..a..b.c...b...", "c.b.a...b..a....", "a...b.b.c...a...", "..a..b.c....b.a."],
    ["a..b..c...b.c...", "..a.b..c...b.a..", "a..a..b...c.b...", "...a.b.c..b...a.", "c..b..a...a.b...", "..a..b..c.b..a.."],
    ["a.aaa.a.a.ab....", "a.a.aa.aa.a.b...", "..a.aaa.a.a.aab.", "a..aa.a.a.aaa...", "aa.a.a.aa.a.b...", "a.aa..aaa.a.a..."],
  ],
  12: [
    ["a.....b.c...", "a..b..c.....", "..a..bc.....", "c.....b..a.."],
    ["a.ab..c.bc..", "a..b.bc.....", "..ab.cb..a..", "a.bc..b..a.."],
    ["a.bc.b.a.c..", "a..b.c..b.a.", "..a.b.c..b.a"],
    ["a.aa.aa.ab..", "aa.aa.a.ab..", "a.aaa.aa.b.."],
  ],
};
const CADENCE = { 16: ["b..a............", "c...b...a.......", "a..b..a........."], 12: ["b..a........", "c..b..a....."] };

// --- le chef d'orchestre : une seule écriture pour toutes les voix ---
// X attaque appuyée, x attaque, - tenue, . silence. « head » pose le motif, « open » reste en l'air, « close » se pose.
const SCORE = [
  {
    head: ["X-----x-X---x---", "X---x---X-----x-", "..x-X---x---X---"],
    open: ["X-----x-X-------", "x---X-------....", "X---x-x-X-------"],
    close: ["X-----------....", "x---X-------....", "x-x-X-------...."],
    head12: ["X-----x---x-", "X---x---X---", "X-----X---x-"],
    open12: ["X---x-X-----", "X-------x---"],
    close12: ["X---------..", "x---X-----.."],
    comp: ["X---------------", "X-------x-------", "X-------....x---"],
    bass: ["r---------f-----", "r-----------f---", "r-------f-------"],
  },
  {
    head: ["X-x-x-X---x-x---", "..x-x-X-x---X---", "X---x-x-X-x-x---", "X-x-X---x-x-X---"],
    open: ["X---x---X-------", "x-x-X---x-------", "X-x-x---X-------"],
    close: ["X---x---X-----..", "x-X-------......", "X-x-X-------...."],
    head12: ["X---x-x-x---", "X-x-x---x-x-", "..x-X---x-x-"],
    open12: ["X---x---x---", "x-x-X-------"],
    close12: ["X---X-----..", "x-X-------.."],
    comp: ["X-----..x---....", "....X---....X---", "X---..x---..x---"],
    bass: ["r-----r-f---..a-", "r---..r-..f-r---", "r-----f-r-----a-"],
  },
  {
    head: ["X--x--X---x-X---", "..x-X--x--X---x-", "X--x---X--x--X--"],
    open: ["X--x--X---------", "..x-X-----x-----", "X---x--X--------"],
    close: ["X--x--X-----....", "..x-X-------....", "x-X-------......"],
    head12: ["X-x-x-X-x---", "X---x-X-x-x-"],
    open12: ["X-x-X-------", "X---x-------"],
    close12: ["X-x-X-----..", "x---X-----.."],
    comp: ["X-..x-..x-..X-..", "..X-..x-X-..x-..", "X--x--x---x-x---"],
    bass: ["r-----f-r-----f-", "r-----f-....r-f-", "r-----r-----f---"],
  },
  {
    head: ["X-.xX-..x-X-....", "X..X..X-..x-X-..", "..x-X-.xX-..X-..", "X-x-..x-X-..x-.."],
    open: ["X-..X---..x-X---", "..x-X---x-------", "X..x..X---------"],
    close: ["X-..X---........", "..X-x-X---......", "X-x-X-----......"],
    head12: ["X-.xX-..x-..", "X..X..x-X-.."],
    open12: ["X-..X---x---", "x-X-------.."],
    close12: ["X-..X---....", "x-X---......"],
    comp: ["....X-.x....X-..", "..X-....x-..X-..", "X-....X-..x-...."],
    bass: ["r-..r-....f-r-..", "r--r..o-..r-..a-", "r-....r-r-..f-.."],
  },
  {
    head: ["X-------x---X---", "X-----------x-x-", "X-----X-----x---"],
    open: ["X---------------", "x---X-----------"],
    close: ["X-----------....", "X-------........"],
    head12: ["X-------x---", "X-----X-----"],
    open12: ["X-----------", "x---X-------"],
    close12: ["X-------....", "X---------.."],
    comp: ["X-----------....", "X---------------"],
    bass: ["r---------------", "r-------r-------"],
  },
];
/** Un écho réglé pour un tempo suit l'horloge quand elle en change : `ref` est le tempo de son réglage, 0 pour un temps fixe. */
const pace = (m, ref) => (ref > 0 && m.io.bpm > 0 ? clamp(ref / m.io.bpm, 0.25, 4) : 1);
/** Hasard fixé par un nombre : le même tirage redonne le même air. */
function dicer(seed) {
  let a = (seed * 2654435761 + 974711) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Le morceau écrit d'avance : huit mesures, un motif, sa reprise, un contraste plus haut, le retour. */
function compose(seed, style, steps, turn = 0) {
  const d = dicer(seed);
  const any = (x) => x[(d() * x.length) | 0];
  const S = SCORE[style];
  const tri = steps % 3 === 0 && steps % 16 !== 0;
  const fit = (x) => {
    let y = x;
    while (y.length < steps) y += x;
    y = y.slice(0, steps);
    return y;
  };
  const pick = (k) => fit(any(S[tri ? `${k}12` : k]));
  // un motif : des pas de la gamme, surtout conjoints ; un saut se rattrape en sens inverse
  const motif = (n) => {
    const out = [0];
    let last = 0;
    for (let k = 1; k < n; k++) {
      const rise = k < n * 0.55 ? 0.68 : 0.26;
      let s;
      if (Math.abs(last) > 2) s = -Math.sign(last);
      else {
        const r = d();
        const size = r < 0.1 ? 0 : r < 0.74 ? 1 : r < 0.92 ? 2 : 4;
        s = size * (d() < rise ? 1 : -1);
      }
      out.push(s);
      last = s;
    }
    return out;
  };
  const count = (x) => [...x].filter((c) => c === "X" || c === "x").length;
  const head = pick("head");
  let other = pick("head");
  for (let k = 0; k < 4 && other === head; k++) other = pick("head");
  const a = { rhythm: head, steps: motif(count(head)) };
  const b = { rhythm: other, steps: motif(count(other)) };
  const open = pick("open");
  const close = pick("close");
  const last = pick("close");
  const tail = (x) => ({ rhythm: x, steps: motif(count(x)).map((s, k) => (k ? -Math.abs(s) || -1 : s)) });
  const To = tail(open);
  const Tc = tail(close);
  const Te = tail(last);
  const high = 2 + ((d() * 2) | 0);
  const plan = any([
    [a, To, 0, 0, a, Tc, 0, 0, b, To, high, high - 1, a, Te, 0, 0],
    [a, To, 0, 0, a, Tc, 1, 0, a, To, high, high, b, Te, 1, 0],
    [a, Tc, 0, 0, b, To, 1, 1, a, Tc, 0, 0, b, Te, high, 0],
  ]);
  const bars = [];
  for (let k = 0; k < 4; k++) {
    bars.push({ ...plan[k * 4], from: plan[k * 4 + 2], end: 0 });
    bars.push({ ...plan[k * 4 + 1], from: plan[k * 4 + 3], end: plan[k * 4 + 1] === Te ? 2 : plan[k * 4 + 1] === Tc ? 1 : 0 });
  }
  // la reprise brode : une note longue se dédouble en passant par sa voisine, une attaque s'avance d'un pas
  if (turn)
    for (let n = 0; n < 8; n++) {
      const bar = bars[n];
      let r = bar.rhythm;
      const S2 = [...bar.steps];
      const marks = [...r].map((c, k) => (c === "X" || c === "x" ? k : -1)).filter((k) => k >= 0);
      const long = marks.findIndex((k, j) => j > 0 && (marks[j + 1] ?? steps) - k >= 4 && r.slice(k + 1, k + 4) === "---");
      if (long > 0 && long < marks.length - 1 && d() < 0.75) {
        const at = marks[long] + 2;
        const way = (S2[long + 1] || 1) > 0 ? 1 : -1;
        r = `${r.slice(0, at)}x${r.slice(at + 1)}`;
        S2.splice(long + 1, 0, way);
        if (S2[long + 2] !== undefined) S2[long + 2] -= way;
      } else if (n % 2 === 0 && marks.length > 3 && d() < 0.5) {
        const k = marks[marks.length - 2];
        if (k > 1 && r[k - 1] === "-" && r[k] !== "." ) r = `${r.slice(0, k - 1)}${r[k]}-${r.slice(k + 1)}`;
      }
      bars[n] = { ...bar, rhythm: r, steps: S2 };
    }
  // la réponse : le début du motif, glissé dans la tenue ou le silence de la fin de phrase
  const echo = [];
  for (let k = 0; k < steps && echo.length < 4; k++) if (head[k] === "X" || head[k] === "x") echo.push(k);
  const replies = bars.map((bar, n) => {
    const row = new Array(steps).fill(0);
    if (n % 2 === 0) return row;
    let free = 0;
    for (let k = 0; k < steps; k++) if (bar.rhythm[k] === "X" || bar.rhythm[k] === "x") free = k;
    const start = Math.min(steps - 2, Math.ceil((free + 3) / 2) * 2);
    for (const k of echo) {
      const at = start + k - echo[0];
      if (at < steps) row[at] = 1;
    }
    return row;
  });
  // l'accompagnement qui tombe le moins sur les notes du chant : il remplit, il ne double pas
  const score = (x) => {
    let z = 0;
    for (let k = 1; k < steps; k++) if ((x[k] === "X" || x[k] === "x") && (head[k] === "X" || head[k] === "x")) z++;
    return z + d() * 0.9;
  };
  const comp = S.comp.map(fit).map((x) => [score(x), x]).sort((x, y) => x[0] - y[0])[0][1];
  return { bars, replies, comp, bass: fit(any(S.bass)), third: d() < 0.6, stomp: d() < 0.3 };
}

/** Ce qui résonne quand on frappe : rapports des modes, leur force, leur durée. Un corps par matière. */
const BODIES = [
  [[1, 4, 10.1], [1, 0.34, 0.1], [1, 0.3, 0.1]], // lame de bois
  [[1, 2.32, 4.25, 6.63], [1, 0.3, 0.16, 0.07], [1, 0.6, 0.35, 0.2]], // verre
  [[0.5, 1, 1.189, 1.5, 2, 3, 4.2], [0.35, 1, 0.3, 0.3, 0.5, 0.2, 0.08], [1.4, 1, 0.6, 0.5, 0.6, 0.35, 0.2]], // cloche
  [[1, 1.004, 2.83, 2.842, 5.42], [0.8, 0.5, 0.35, 0.22, 0.1], [1, 1, 0.7, 0.7, 0.4]], // bol
  [[1, 1.59, 2.14, 2.65], [1, 0.4, 0.22, 0.12], [1, 0.4, 0.28, 0.2]], // peau
  [[1, 2, 3, 4.01, 5.03, 6.05], [1, 0.5, 0.35, 0.18, 0.1, 0.06], [1, 0.75, 0.55, 0.4, 0.3, 0.22]], // corde frappée
];
/** Timbres du module TABLE, du plus doux au plus serré : force des seize premiers harmoniques. */
const SPECTRA = [
  [1, 0.05],
  [1, 0, 0.35, 0, 0.12, 0, 0.05],
  [1, 0.7, 0.1, 0.5, 0, 0.1, 0, 0.3],
  [0.6, 0.5, 1, 0.7, 0.2, 0.08, 0.05, 0.1, 0.12],
  [0.8, 1, 0.3, 0.1, 0.1, 0.25, 0.6, 0.5, 0.2],
  [0.5, 0.25, 0.2, 0.3, 0.8, 0.9, 0.4, 0.1, 0.1, 0.2, 0.3],
  [0.9, 0.45, 0.3, 0.22, 0.18, 0.15, 0.13, 0.11, 0.1, 0.09, 0.08, 0.07, 0.07, 0.06, 0.06, 0.05],
  [0.7, 0, 0.1, 0, 0.1, 0, 0.5, 0, 0.6, 0, 0.4, 0, 0.15, 0, 0.1],
];
/** Quatre versions de chaque timbre, de moins en moins riches vers l'aigu : jamais de repliement. */
let TABLES = null;
const tables = () =>
  (TABLES ||= SPECTRA.map((h) =>
    [16, 8, 4, 2].map((top) => {
      const t = new Float32Array(1025);
      const all = h.reduce((a, v) => a + v * v, 0);
      for (let j = 0; j < 1025; j++) for (let k = 0; k < Math.min(top, h.length); k++) t[j] += (h[k] / Math.sqrt(all)) * Math.sin((TAU * (k + 1) * j) / 1024 + k * k * 0.7);
      return t;
    }),
  ));
/** Temps avant le prochain coup, deviné : ce qui a suivi la dernière fois que deux mêmes écarts se sont présentés. */
function ahead(m) {
  const p = m.past || (m.past = new Float64Array(17));
  p.copyWithin(1, 0, 15);
  p[0] = p[16];
  p[16] = 0;
  for (let k = 1; k < 14; k++) if (Math.abs(p[0] - p[k]) < 0.12 * p[k] && Math.abs(p[1] - p[k + 1]) < 0.12 * p[k + 1]) return p[k - 1];
  return p[0];
}
/** Une voix tenue n'est jamais droite : vibrato et tremolo viennent après l'attaque, un peu irréguliers. */
function shake(m, since, depth, sr) {
  // la note se pose droite ; le tremblement ne vient qu'en la tenant, plus ou moins tôt, et certaines notes restent droites
  // phase, écart de vitesse, force du tour, attente (s), part de cette note, dernier maintien, ampleur lissée
  const s = m.shk || (m.shk = Float64Array.from([0, 0, 1, 0.45, 0.8, 0, 0]));
  s[0] += (TAU * (5 + s[1])) / sr;
  if (s[0] > TAU) {
    s[0] -= TAU;
    s[1] = (Math.random() - 0.5) * 0.9;
    s[2] = 0.8 + 0.4 * Math.random();
  }
  if (since < s[5]) {
    s[3] = 0.35 + 0.35 * Math.random();
    s[4] = Math.random() < 0.25 ? 0 : 0.45 + 0.3 * Math.random();
  }
  s[5] = since;
  const rise = clamp((since / sr - s[3]) / 1.1, 0, 1);
  s[6] += (rise * rise * (3 - 2 * rise) * depth * s[4] * s[2] - s[6]) * (25 / sr);
  return s[6];
}
/** Un réglage qui ne tient pas en place : une promenade lente entre -1 et 1, jamais deux fois la même. */
function stray(m, sr) {
  const s = m.sty || (m.sty = new Float64Array(3));
  if (--s[2] <= 0) {
    s[1] = Math.random() * 2 - 1;
    s[2] = sr * (0.3 + 1.1 * Math.random());
  }
  s[0] += (s[1] - s[0]) * (2.2 / sr);
  return s[0];
}
/** Hauteur tirée pour un passe-bande, en réglage de filtre, autour de la moitié de TONE. */
const band = (tone, sr) => 2 * Math.sin((Math.PI * clamp(tone * 0.5 * 2 ** (Math.random() * 2.6 - 1.4), 180, 3600)) / sr);
/** Passe-bande à quatre cases de `l` : réglage, visée, deux mémoires. */
function tuned(l, k, x, damp) {
  l[k] += ((l[k + 1] || 0.1) - l[k]) * 0.004;
  l[k + 2] += l[k] * l[k + 3];
  l[k + 3] += l[k] * (x - l[k + 2] - damp * l[k + 3]);
  return l[k + 3] * damp * 1.6;
}
const VOWELS = [
  [730, 1090, 2440],
  [530, 1840, 2480],
  [270, 2290, 3010],
  [570, 840, 2410],
  [300, 870, 2240],
];
const BANDS = [180, 900, 4000];
/** Égaliseur qui écoute : coupures entre ses six bandes, et part d'énergie attendue de chacune dans un mélange équilibré (dB). */
const BALANCE = [120, 350, 1000, 2800, 7000];
const BALANCE_DB = [-8, -5, -5, -8, -14, -22];
const HILB_A = [0.6923878, 0.9360654322959, 0.988229522686, 0.9987488452737];
const HILB_B = [0.4021921162426, 0.856171088242, 0.9722909545651, 0.9952884791278];

const frac = (x) => x - Math.floor(x);
/** Écrêtage de diode, plus ou moins des deux côtés. */
const crush = (x, one) => (x > 0 ? 1 - exp2(1.4426950408889634 * -x) : (exp2(1.4426950408889634 * x) - 1) * (1 - one));
/** Asymétrie commandée : la tension fixe qu'elle fait naître est retirée, sinon elle cognerait dans le volume. */
const steady = (m, x) => {
  if (!(m.c & 4)) return x;
  m.a += (x - m.a) * 0.0012;
  return x - m.a;
};
/** Couleur commandée à volume égal : `y` est ramené à la force de `ref`, le même son sans la commande. */
const even = (m, ref, y) => {
  const e = m.ev || (m.ev = new Float64Array([1e-9, 1e-9, 1, 0, 0, 0]));
  // l'oreille entend plus fort ce qui est plus brillant : l'aigu pèse davantage
  e[4] += (ref - e[4]) * 0.12;
  e[5] += (y - e[5]) * 0.12;
  const r = 1.9 * ref - e[4];
  const z = 1.9 * y - e[5];
  e[0] += (r * r - e[0]) * 0.0007;
  e[1] += (z * z - e[1]) * 0.0007;
  if (!(++e[3] & 15)) e[2] += (clamp(Math.sqrt((e[0] + 1e-7) / (e[1] + 1e-7)), 0.1, 2) - e[2]) * 0.25;
  return y * e[2];
};
// type : (m, i, q, o, sr) — m état, i entrées, q potards lissés, o sorties. m.c = masque des entrées branchées.
// Les sons de la bouche calculée, dans l'ordre de SOUNDS (modular/speech.ts) : trois résonances (Hz), leur largeur, voix,
// sifflante, sa hauteur (Hz), plosive, durée (s), souffle, largeur de la sifflante. Valeurs usuelles d'une voix d'homme.
const MOUTH = [
  [720, 1300, 2500, 80, 1, 0, 2000, 0, 0.1], // a
  [380, 2050, 2650, 65, 1, 0, 2000, 0, 0.1], // e
  [550, 1750, 2550, 75, 1, 0, 2000, 0, 0.1], // E
  [380, 1450, 2250, 70, 1, 0, 2000, 0, 0.1], // 2
  [540, 1400, 2350, 75, 1, 0, 2000, 0, 0.1], // 9
  [480, 1450, 2350, 80, 1, 0, 2000, 0, 0.1], // @
  [270, 2250, 3050, 55, 1, 0, 2000, 0, 0.1], // i
  [390, 780, 2400, 65, 1, 0, 2000, 0, 0.1], // o
  [560, 980, 2450, 75, 1, 0, 2000, 0, 0.1], // O
  [300, 740, 2250, 60, 1, 0, 2000, 0, 0.1], // u
  [270, 1800, 2150, 55, 1, 0, 2000, 0, 0.1], // y
  [650, 980, 2550, 170, 1, 0, 2000, 0, 0.1], // A
  [420, 740, 2500, 160, 1, 0, 2000, 0, 0.1], // Q
  [620, 1450, 2550, 170, 1, 0, 2000, 0, 0.1], // I
  [690, 1660, 2490, 80, 1, 0, 2000, 0, 0.1], // &
  [640, 1190, 2390, 80, 1, 0, 2000, 0, 0.1], // V
  [400, 1920, 2560, 65, 1, 0, 2000, 0, 0.1], // 6
  [450, 1030, 2380, 70, 1, 0, 2000, 0, 0.1], // U
  [470, 1270, 1700, 75, 1, 0, 2000, 0, 0.1], // 3
  [290, 2150, 2900, 70, 0.85, 0, 2000, 0, 0.05], // j
  [300, 680, 2250, 70, 0.85, 0, 2000, 0, 0.05], // w
  [280, 1750, 2250, 70, 0.85, 0, 2000, 0, 0.05], // H
  [400, 1000, 2300, 120, 0, 0.55, 1100, 1, 0, 0, 1.2], // p
  [400, 1700, 2600, 120, 0, 0.9, 4200, 1, 0, 0, 0.6], // t
  [400, 1500, 2300, 120, 0, 0.8, 2000, 1, 0, 0, 0.4], // k
  [300, 900, 2300, 100, 0.9, 0.3, 900, 1, 0, 0, 1.2], // b
  [300, 1700, 2600, 100, 0.9, 0.5, 3800, 1, 0, 0, 0.6], // d
  [300, 1600, 2300, 100, 0.9, 0.5, 1900, 1, 0, 0, 0.4], // g
  [400, 1100, 2300, 120, 0, 0.38, 5200, 0, 0.085, 0.05, 1.1], // f
  [400, 1600, 2600, 120, 0, 0.8, 6200, 0, 0.095, 0, 0.35], // s
  [400, 1700, 2500, 120, 0, 0.9, 2900, 0, 0.095, 0, 0.38], // S
  [300, 1100, 2300, 100, 0.55, 0.2, 5200, 0, 0.06, 0, 1.1], // v
  [300, 1600, 2600, 100, 0.5, 0.5, 6000, 0, 0.07, 0, 0.35], // z
  [300, 1700, 2500, 100, 0.55, 0.55, 2700, 0, 0.07, 0, 0.38], // Z
  [260, 1100, 2200, 180, 0.55, 0, 2000, 0, 0.065, 0, 0.4], // m
  [260, 1600, 2500, 180, 0.55, 0, 2000, 0, 0.06, 0, 0.4], // n
  [260, 2100, 2800, 180, 0.55, 0, 2000, 0, 0.07, 0, 0.4], // N
  [260, 1900, 2500, 180, 0.5, 0, 2000, 0, 0.07, 0, 0.4], // G
  [350, 1400, 2700, 90, 0.7, 0, 2000, 0, 0.055, 0, 0.4], // l
  [480, 1180, 2350, 140, 0.55, 0.22, 1500, 0, 0.06, 0.12, 0.7], // R
  [340, 1150, 1500, 90, 0.75, 0, 2000, 0, 0.06, 0, 0.4], // r
  [400, 1400, 2600, 120, 0, 0.3, 5800, 0, 0.08, 0.03, 1.2], // T
  [300, 1400, 2600, 100, 0.6, 0.15, 5600, 0, 0.05, 0, 1.2], // D
  [500, 1500, 2500, 150, 0, 0, 2000, 0, 0.055, 0.55, 0.4], // h
];

/** Le robot : une bouche calculée dit le texte. */
function bot(m, i, q, o, sr) {
  // une bouche calculée : un bourdon passe dans cinq résonances (la voyelle), un souffle dans une sixième (les consonnes)
  let s = m.text;
  if (!m.l) {
    // 0-4 résonances (Hz), 5-9 largeurs, 10 voix, 11 souffle, 12 sifflante, 13 sa hauteur, 14 sa largeur : visées, puis entendues
    m.aim = new Float64Array(15);
    m.now = Float64Array.from([500, 1500, 2500, 3500, 4500, 80, 90, 120, 200, 250, 0, 0, 0, 3000, 900]);
    m.co = new Float64Array(12);
    m.mem = new Float64Array(12);
    // phase, hauteur jouée, reste du son en cours, temps depuis le coup, écart attendu, octave, force, souffle lissé
    m.l = new Float64Array(8);
    m.l[4] = sr * 0.3;
    m.todo = [];
    m.key = `t${m.id}`;
    m.k = -1;
    m.n = 0;
    m.go = 0;
  }
  if (!(m.n & 63)) {
    const t = m.io.bank.get(m.key);
    if (!t || t.data !== m.text) {
      // autre texte : on repart au début
      s = m.text = t ? t.data : null;
      m.k = -1;
      m.go = 0;
      m.aim[10] = m.aim[11] = m.aim[12] = 0;
    }
  }
  m.n++;
  if (!s || !s.length) return (o[0] = o[1] = 0);
  const g = m.l;
  const free = !(m.c & 1);
  if (!m.past) m.past = new Float64Array(17);
  m.past[16]++;
  g[3]++;
  // m.go : 1 la syllabe suivante est déjà partie (ses consonnes mènent au coup), 2 la phrase est finie
  const say = (list, room) => {
    const out = [];
    let long = 0;
    for (const p of list) {
      const v = MOUTH[p];
      if (!v) continue;
      // une plosive : silence, éclat, souffle ; les autres d'un seul tenant
      if (v[7] === 1) out.push([p, v[4] ? 0.045 : 0.06, 1], [p, 0.014, 2], [p, v[4] ? 0.01 : 0.026, 3]);
      else out.push([p, v[8] * 1.15, 0]);
    }
    for (const x of out) long += x[1];
    const k = Math.min(1, room / Math.max(0.001, long));
    for (const x of out) x[1] *= k;
    m.b = long * k;
    return out;
  };
  const sing = m.c & 4 ? i[2] > 0.5 : true;
  const ring = 1e9;
  const hit = up(m, 0, i[0]);
  if (free ? m.k < 0 || g[3] > (sr / q[3]) * (m.go === 2 ? 2.2 : 1) : hit) {
    const gap = free ? sr / q[3] : m.c & 8 ? clamp(i[3] * sr, 0.08 * sr, 6 * sr) : clamp(ahead(m) || sr / 2, 0.08 * sr, 3 * sr);
    if (m.go === 1) {
      // le coup tombe pendant les consonnes : elles se pressent vers la voyelle
      for (const x of m.todo) if (x[1] < 1e6) x[1] *= 0.35;
      g[2] *= 0.35;
      if (!m.todo.length) g[2] = ring;
      m.go = 0;
    } else if ((m.k >= 0 && m.go !== 2) || sing) {
      // une phrase commencée va au bout ; une nouvelle attend que SING soit haut
      const was = m.k >= 0 && m.go !== 2 ? s[m.k].co : [];
      m.k = (m.k + 1) % s.length;
      m.todo = [...say([...was, ...s[m.k].on], (gap / sr) * 0.35), [s[m.k].v, ring, 0]];
      g[2] = 0;
      m.go = 0;
    }
    if (!m.go && m.k >= 0) {
      g[3] = 0;
      g[6] = m.hand ? 0.65 + 0.4 * strike(m.hand) : 0.88 + 0.12 * Math.random();
      // les consonnes qui mènent à la syllabe suivante partent avant le coup : la voyelle tombe dessus
      const y = s[m.k];
      say(y.rest ? y.co : [...y.co, ...s[(m.k + 1) % s.length].on], (gap / sr) * 0.5);
      g[4] = y.rest ? gap * 0.88 - m.b * sr : gap - m.b * sr;
    } else g[3] = 0;
  }
  if (m.k >= 0 && !m.go && g[3] > g[4]) {
    const y = s[m.k];
    const room = Math.max(0.04, m.b);
    if (y.rest) {
      m.todo = say(y.co, room);
      m.go = 2;
    } else {
      m.k = (m.k + 1) % s.length;
      m.todo = [...say([...y.co, ...s[m.k].on], room), [s[m.k].v, ring, 0]];
      m.go = 1;
    }
    g[2] = 0;
  }
  // HOLD bas : la voyelle se raccourcit ; sans coup depuis longtemps, elle s'éteint
  if (!m.go && g[2] > 1e6 && (g[3] > g[4] * (0.25 + 0.8 * q[4]) || g[3] > sr * 6)) m.aim[10] = m.aim[11] = 0;
  if (m.k >= 0 && --g[2] <= 0) {
    const x = m.todo.shift();
    const w = m.aim;
    if (!x) {
      w[10] = w[11] = w[12] = 0;
      g[2] = ring;
    } else {
      const v = MOUTH[x[0]];
      const part = x[2];
      g[2] = x[1] >= 1e6 ? ring : x[1] * sr;
      // plosive et consonne sans forme propre : la bouche prépare déjà le son suivant
      for (let j = 0; j < 3; j++) w[j] = v[j] * q[1];
      w[3] = 3500 * q[1];
      w[4] = 4400 * q[1];
      w[5] = v[3];
      w[6] = v[3] * 1.15;
      w[7] = v[3] * 1.6;
      w[8] = 230;
      w[9] = 300;
      w[10] = part === 1 ? v[4] * 0.3 : part === 2 ? v[4] * 0.4 : part === 3 ? v[4] * 0.8 : v[7] === 0 && v[4] && v[4] < 1 ? 0.25 + 0.75 * v[4] : v[4];
      w[11] = part === 3 && !v[4] ? 0.35 : part ? 0 : v[9] || 0;
      w[12] = part === 1 || part === 3 ? 0 : v[5];
      w[13] = v[6] * (0.7 + 0.3 * q[1]);
      w[14] = v[6] * (v[10] || 0.4);
    }
  }
  const w = m.now;
  const deep = shake(m, m.go === 1 ? 0 : g[3], q[8], sr);
  if (!(m.n & 15)) {
    // les articulations glissent en une vingtaine de millisecondes
    const z = m.aim;
    const slide = 1 - Math.exp(-16 / (0.016 * sr));
    if (z[0]) for (let j = 0; j < 10; j++) w[j] += (z[j] - w[j]) * slide;
    if (z[13]) {
      w[13] = z[13];
      w[14] = z[14];
    }
    const c = m.co;
    for (let j = 0; j < 5; j++) {
      const r = Math.exp((-Math.PI * w[5 + j]) / sr);
      c[j * 2] = 2 * r * Math.cos((TAU * Math.min(w[j], sr * 0.45)) / sr);
      c[j * 2 + 1] = -r * r;
    }
    const r = Math.exp((-Math.PI * w[14]) / sr);
    c[10] = 2 * r * Math.cos((TAU * Math.min(w[13], sr * 0.45)) / sr);
    c[11] = -r * r;
    // hauteur : le câble, replié dans le registre de la bouche ; sans câble, une phrase qui descend un peu
    const mid = 98 * Math.pow(q[1], 2.6);
    if (m.c & 2 && (g[3] < sr * 0.02 || !g[1])) g[5] = Math.round(Math.log2(mid / 261.626) - i[1]);
    const y = s[Math.max(0, m.k)];
    const goal = (m.c & 2 ? 261.626 * exp2(i[1] + g[5]) : mid * (y.rest ? 0.86 : 1.06 - 0.1 * ((m.k % 5) / 5))) * exp2(q[2] / 12);
    const vib = 1 + 0.075 * Math.sin(m.shk[0]) * deep;
    g[1] = g[1] ? g[1] * Math.pow((goal * vib) / g[1], 1 - Math.exp(-16 / (sr * (0.012 + 0.12 * q[5])))) : goal;
  }
  const z = m.aim;
  const quick = 230 / sr;
  w[10] += (z[10] - w[10]) * quick;
  w[11] += (z[11] - w[11]) * quick;
  w[12] += (z[12] - w[12]) * quick * 2.5;
  const dt = g[1] / sr;
  g[0] += dt;
  if (g[0] >= 1) g[0] -= 1;
  const ph = g[0];
  // dent de scie sans repliement : les cordes vocales d'un automate
  let buzz = 1 - 2 * ph;
  if (ph < dt) {
    const x = ph / dt;
    buzz += x + x - x * x - 1;
  } else if (ph > 1 - dt) {
    const x = (ph - 1) / dt;
    buzz += x * x + x + x + 1;
  }
  const noise = Math.random() * 2 - 1;
  const e = m.mem;
  const air = q[6];
  let x = buzz * w[10] * (1 - air) * 0.5 + noise * (w[11] * 0.5 + w[10] * air * 0.45);
  const c = m.co;
  for (let j = 0; j < 5; j++) {
    const a = c[j * 2];
    const b = c[j * 2 + 1];
    x = x * (1 - a - b) + a * e[j * 2] + b * e[j * 2 + 1];
    e[j * 2 + 1] = e[j * 2];
    e[j * 2] = x;
  }
  // le rayonnement des lèvres remonte l'aigu
  const lips = x - 0.86 * g[7];
  g[7] = x;
  const hiss = noise * w[12] * (w[10] > 0.05 ? 0.35 + 0.65 * (ph < 0.5 ? 1 : 0) : 1);
  const f = hiss * (1 - Math.sqrt(-c[11])) * 2 + c[10] * e[10] + c[11] * e[11];
  e[11] = e[10];
  e[10] = f;
  o[0] = Math.tanh((lips * 3.4 + (f - e[11]) * 0.65) * g[6]) * (1 - 0.5 * deep * (0.5 + 0.5 * Math.sin(m.shk[0] - 1.2))) * q[7];
  o[1] = m.k / Math.max(1, s.length - 1);
}
/** Arrondi des volumes commandés : part du chemin faite à chaque échantillon. */
const SOFT = 1 - Math.exp(-1 / (0.00045 * sampleRate));
const MODULAR = {
  vco(m, i, q, o, sr) {
    const w = m.l || (m.l = new Wave(4));
    // seules les formes écoutées sont calculées
    const use = m.outs;
    const f = C4 * p2(m, 0, i[0] + (q[0] + w.wander(q[3], sr)) / 12 + i[1] * q[1] * 4);
    const dt = Math.min(0.45, f / sr);
    // DRIFT ne touche pas que la hauteur : la largeur et le mordant se promènent aussi, comme sur un circuit qui chauffe
    const old = use & 12 && q[3] > 0 ? Math.min(1, q[3] * 7) : 0;
    const astray = old ? stray(m, sr) : 0;
    const pw = clamp(q[2] + i[2] * 0.45 + 0.13 * old * astray, 0.03, 0.97);
    // phase : l'écart demandé est rattrapé sans jamais reculer ni sauter, les fronts restent nets
    let go = dt;
    if (m.c & 16) {
      const d = clamp(i[4] - m.e, -0.9 * dt, 0.45 - dt);
      m.e += d;
      go += d;
    }
    // forme : la première moitié du cycle se resserre, la seconde s'étire (distorsion de phase)
    const knee = m.c & 32 ? clamp(0.5 - i[5] * 0.45, 0.05, 0.95) : 0.5;
    const turn = (2 / knee + 2 / (1 - knee)) * go;
    // dent de scie : la même, un demi-cycle plus loin, s'en retranche (vers le carré) ou s'y ajoute (vers l'octave)
    const twin = m.c & 32 ? clamp(i[5], -1, 1) : 0;
    const size = twin > 0 ? 2 / (1 + twin) : 2;
    let ph = m.ph + go;
    if (ph >= 1) {
      ph -= 1;
      const d = ph / go;
      if (m.b && use & 8) w.step(3, -2, Math.min(1, d + (1 - pw) / go));
      m.b = 1;
      if (use & 2) w.bend(1, turn, d);
      if (use & 4) w.step(2, -size, d);
      if (use & 8) w.step(3, 2, d);
    } else if (use & 2 && m.ph < knee && ph >= knee) w.bend(1, -turn, (ph - knee) / go);
    if (twin && use & 4 && m.ph < 0.5 && ph >= 0.5) w.step(2, size * twin, (ph - 0.5) / go);
    if (m.c & 8) {
      // synchro dure : la phase repart à l'instant exact du front, entre deux échantillons
      const v = i[3];
      if (up(m, 0, v)) {
        const d = clamp((v - 0.5) / Math.max(1e-6, v - m.d), 0, 1);
        const was = ph;
        ph = d * dt;
        w.step(0, Math.sin(TAU * warp(ph, knee)) - Math.sin(TAU * warp(was, knee)), d);
        w.step(1, tri(warp(ph, knee)) - tri(warp(was, knee)), d);
        if (was > knee) w.bend(1, turn, d);
        w.step(2, teeth(ph, twin, size) - teeth(was, twin, size), d);
        if (!m.b) w.step(3, 2, d);
        m.b = 1;
      }
      m.d = v;
    }
    const high = ph < pw ? 1 : 0;
    if (high !== m.b) {
      if (use & 8) w.step(3, high ? 2 : -2, high ? 0 : clamp((ph - pw) / go, 0, 1));
      m.b = high;
    }
    m.ph = ph;
    const x = warp(ph, knee);
    o[0] = w.out(0, use & 1 ? Math.sin(TAU * x) : 0);
    o[1] = w.out(1, tri(x));
    o[2] = w.out(2, teeth(ph, twin, size));
    o[3] = w.out(3, high ? 1 : -1) * (m.c & 4 ? clamp(Math.sin(Math.PI * clamp(q[2], 0.03, 0.97)) / Math.sin(Math.PI * pw), 0.5, 1.7) : 1);
    if (old) {
      // les aigus s'usent un peu et respirent : au-delà du cinquième harmonique environ, jamais deux fois pareil
      const c = Math.min(0.9, (TAU * Math.max(500, f * (5 - 3 * astray))) / sr);
      const s = m.mel || (m.mel = new Float64Array(2));
      s[0] += (o[2] - s[0]) * c;
      s[1] += (o[3] - s[1]) * c;
      o[2] += (s[0] - o[2]) * 0.7 * old;
      o[3] += (s[1] - o[3]) * 0.7 * old;
    }
    w.next();
  },
  saws(m, i, q, o, sr) {
    // sept dents de scie désaccordées, chacune avec sa phase et son flottement
    const w = m.l || (m.l = new Wave(2, 7));
    const base = (C4 * p2(m, 0, i[0] + (q[0] + w.wander(0.15, sr)) / 12)) / sr;
    const det = clamp(q[1] + i[1], 0, 1);
    let l = 0;
    let r = 0;
    for (let k = 0; k < 7; k++) {
      const dt = Math.min(0.45, base * (1 + SPREAD[k] * det));
      const g = k === 3 ? 0.42 : 0.42 * q[2];
      const x = k & 1 ? 0.35 : 0.65;
      let ph = w.ph[k] + dt;
      if (ph >= 1) {
        ph -= 1;
        w.step(0, -2 * g * x, ph / dt);
        w.step(1, -2 * g * (1 - x), ph / dt);
      }
      w.ph[k] = ph;
      l += (2 * ph - 1) * g * x;
      r += (2 * ph - 1) * g * (1 - x);
    }
    o[0] = w.out(0, l);
    o[1] = w.out(1, r);
    w.next();
  },
  sub(m, i, q, o) {
    // carrés une et deux octaves sous l'entrée, basculés au passage par zéro
    const w = m.l || (m.l = new Wave(2));
    if (m.a < 0 && i[0] >= 0) {
      const d = clamp(i[0] / Math.max(1e-6, i[0] - m.a), 0, 1);
      m.n = (m.n + 1) & 3;
      w.step(0, m.n & 1 ? 2 : -2, d);
      if (!(m.n & 1)) w.step(1, m.n & 2 ? 2 : -2, d);
    }
    if (i[0] !== 0) m.a = i[0];
    o[0] = w.out(0, m.n & 1 ? 1 : -1);
    o[1] = w.out(1, m.n & 2 ? 1 : -1);
    w.next();
  },
  lfo(m, i, q, o, sr) {
    if (up(m, 0, i[1])) m.ph = 0;
    m.ph += Math.min(0.45, (q[0] * p2(m, 0, i[0] * 4)) / sr);
    if (m.ph >= 1) m.ph -= 1;
    shapes(o, m.ph, 0, q[1]);
  },
  noise(m, i, q, o) {
    const w = Math.random() * 2 - 1;
    o[0] = w;
    m.a = 0.99765 * m.a + w * 0.099046;
    m.b = 0.963 * m.b + w * 0.2965164;
    m.d = 0.57 * m.d + w * 1.0526913;
    o[1] = (m.a + m.b + m.d + w * 0.1848) * 0.22;
    m.e = clamp(m.e * 0.998 + w * 0.04, -1, 1);
    o[2] = m.e;
  },
  dust(m, i, q, o, sr) {
    if (Math.random() < (q[0] * p2(m, 0, i[0] * 4)) / sr) m.n = pulse(sr);
    o[0] = m.n > 0 ? (m.n--, 1) : 0;
  },
  dc(m, i, q, o) {
    o[0] = q[0];
  },
  adsr(m, i, q, o, sr) {
    let g = hi(m, 0, i[0]);
    if (g && !m.a) {
      m.b = 1;
      if (m.hand) {
        strike(m.hand);
        // piquée, posée ou liée : une part de l'écart avec la note d'avant ; un son qui monte lentement garde sa longueur
        const hold = q[0] > 0.08 ? 0.65 + 0.4 * m.hand[5] : m.hand[5];
        m.w = m.n > 0 ? clamp(m.n * hold, sr * 0.05, sr * 6) : 0;
        m.n = 0;
      }
    }
    m.a = g;
    if (m.hand) {
      m.n++;
      // tenue au-delà de la porte, une seconde et demie au plus : après un silence, rien ne s'éternise
      // la longueur d'avant ne coupe jamais une note dont la porte est ouverte : elle la laisse seulement s'alléger
      if (m.w > 0 && !g && m.n < m.w && m.n < sr * 1.5) g = 1;
    }
    if (!g) m.e += (0 - m.e) * coef(m, 2, q[3] / 4, sr);
    else if (m.b) {
      // jamais moins de deux millisecondes et demie : plus court, l'oreille entend un clic
      m.e += (1.25 - m.e) * coef(m, 0, Math.max(0.0025, q[0]) / 1.6, sr);
      if (m.e >= 1) {
        m.e = 1;
        m.b = 0;
      }
    } else if (m.hand && m.w > 0 && m.n > m.w) m.e += (q[2] * 0.6 - m.e) * coef(m, 3, Math.max(0.3, q[1]) / 4, sr);
    else m.e += (q[2] - m.e) * coef(m, 1, q[1] / 4, sr);
    if (m.e < 1e-6) m.e = 0;
    o[0] = m.hand ? m.e * (1 - m.hand[1] * (1 - m.hand[3])) : m.e;
    o[1] = 1 - o[0];
  },
  ad(m, i, q, o, sr) {
    if (up(m, 0, i[0])) {
      m.b = 1;
      if (m.hand) strike(m.hand);
    }
    if (m.b === 1) {
      m.e += (1.25 - m.e) * coef(m, 0, q[0] / 1.6, sr);
      if (m.e >= 1) {
        m.e = 1;
        m.b = 2;
      }
    } else if (m.b === 2) {
      m.e -= m.e * coef(m, 1, m.hand ? (q[1] * m.hand[4]) / 5 : q[1] / 5, sr);
      if (m.e < 0.004) {
        m.b = 0;
        m.n = pulse(sr);
      }
    } else m.e -= m.e * coef(m, 2, 0.002, sr);
    o[0] = m.hand ? m.e * (1 - m.hand[1] * (1 - m.hand[3])) : m.e;
    o[1] = m.n > 0 ? (m.n--, 1) : 0;
  },
  slew(m, i, q, o, sr) {
    m.e += (i[0] - m.e) * (i[0] > m.e ? coef(m, 0, q[0] / 4, sr) : coef(m, 1, q[1] / 4, sr));
    o[0] = m.e;
  },
  foll(m, i, q, o, sr) {
    const x = Math.abs(i[0]);
    m.e += (x - m.e) * (x > m.e ? coef(m, 0, 0.003, sr) : coef(m, 1, q[0], sr));
    o[0] = Math.min(1, m.e * 1.5);
  },
  vca(m, i, q, o) {
    if (!(m.c & 2)) o[0] = i[0] * q[0];
    else if (m.hop > 1) o[0] = i[0] * q[0] * clamp(i[1], 0, 2);
    else {
      m.d += (clamp(i[1], 0, 2) - m.d) * SOFT;
      m.e += (m.d - m.e) * SOFT;
      o[0] = i[0] * q[0] * m.e;
    }
  },
  mix(m, i, q, o) {
    // sature en douceur quand on le pousse, comme un mélangeur à transistors
    o[0] = softClip((i[0] * q[0] + i[1] * q[1] + i[2] * q[2] + i[3] * q[3]) * 0.4) * 2.5;
  },
  // accord égrené : les notes entrent l'une après l'autre à chaque frappe, avec un écart jamais tout à fait pareil ;
  // les q[6] premières entrées passent tout de suite. Le tirage suit le compte des frappes : deux modules restent ensemble.
  strum(m, i, q, o, sr) {
    if (!m.l) m.l = new Float64Array(14).fill(1, 0, 4);
    const l = m.l; // 0-3 volume, 4-7 attente, 8-11 élan, 12 compte des frappes, 13 vaut 1 tant que ça bouge
    if (up(m, 0, i[4])) {
      const luck = (k) => Math.abs(Math.sin((l[12] + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1;
      const gap = q[4] * sr * (0.7 + 0.6 * luck(1));
      const down = q[5] > 1.5 ? luck(2) < 0.4 : q[5] > 0.5;
      const free = Math.round(q[6]);
      let n = 0;
      for (let k = free; k < 4; k++) if (m.c & (1 << k)) n = k - free;
      for (let k = free; k < 4; k++) {
        const rank = Math.max(0, down ? n - (k - free) : k - free);
        l[4 + k] = Math.round(rank * gap * (0.9 + 0.2 * luck(3 + k)));
        l[8 + k] = 0;
      }
      l[12]++;
      l[13] = 1;
    }
    let x = 0;
    if (l[13]) {
      const step = 1 / (0.0015 * sr);
      let busy = 0;
      for (let k = 0; k < 4; k++) {
        if (l[4 + k] > 0) {
          l[k] = Math.max(0, l[k] - step);
          if (--l[4 + k] <= 0) l[8 + k] = 0.35;
          busy = 1;
        } else {
          l[k] = Math.min(1, l[k] + step);
          l[8 + k] *= 1 - 25 / sr;
          if (l[k] < 1 || l[8 + k] > 0.001) busy = 1;
        }
        x += i[k] * q[k] * l[k] * (1 + l[8 + k]);
      }
      l[13] = busy;
    } else x = i[0] * q[0] + i[1] * q[1] + i[2] * q[2] + i[3] * q[3];
    o[0] = softClip(x * 0.4) * 2.5;
  },
  // jet d'écho : une fois par phrase, une seule frappe part dans l'écho, à un endroit choisi de la mesure ;
  // l'endroit change à chaque phrase, le reste passe sec et l'écho s'éteint tout seul
  jet(m, i, q, o, sr) {
    if (!m.l) m.l = Object.assign(new Float64Array(20), { 3: -1, 5: 1, 6: 2, 12: 0.1, 13: 0.1 });
    const l = m.l; // 12 à 15 couleur de l'écho (accord, visée, deux mémoires), 16 à 19 celle du coup 0 durée de mesure, 1 temps dans la mesure, 2 mesure de la phrase, 3 endroit précédent, 4 envoi, 5 mesure visée, 6 endroit visé (2 : aucun), 7 reste d'envoi, 8 et 9 filtres de l'écho, 10 a déjà compté
    const b = buf(m, 131072);
    l[1]++;
    if (up(m, 0, i[2])) {
      if (l[10]) l[0] = l[1];
      l[10] = 1;
      l[1] = 0;
      if (++l[2] >= Math.round(q[3])) l[2] = 0;
      if (l[2] === 0) {
        const at = [0.5, 0.75, 0.375, 0.875, 0.25, 0.625];
        let k = Math.floor(Math.random() ** 1.5 * 6);
        if (k === l[3]) k = (k + 1) % 6;
        l[3] = k;
        l[6] = at[k];
        l[5] = Math.max(0, Math.round(q[3]) - 1 - Math.floor(Math.random() * Math.min(3, q[3])));
      }
    }
    if (up(m, 1, i[1])) {
      l[7] = 0;
      // un passe-bande tiré à chaque coup, qui ne bouge plus jusqu'au suivant
      if (q[6] > 0) l[17] = band(q[4], sr);
      if (l[0] > 0 && (l[2] > l[5] || (l[2] === l[5] && l[1] >= (l[6] - 0.03) * l[0]))) {
        l[7] = Math.min(q[0] * 0.9, 0.6) * sr;
        l[6] = 2;
        l[5] = 99;
        if (q[5] > 0) l[13] = band(q[4], sr);
      }
    }
    l[4] += ((l[7] > 0 ? (l[7]--, 1) : 0) - l[4]) * (150 / sr);
    const t = clamp(q[0] * pace(m, q[7]) * sr, 1, 131070);
    m.d = m.d === 0 ? t : m.d + (t - m.d) * 0.0006;
    const y = readAt(b, m.w, m.d);
    // la boucle s'assombrit et s'allège à chaque répétition
    l[8] += (y - l[8]) * Math.min(1, (6.283 * q[4]) / sr);
    l[9] += (l[8] - l[9]) * (1100 / sr);
    let w = l[8] - l[9];
    if (q[5] > 0) w += (tuned(l, 12, y, 0.32) - w) * q[5];
    const x = q[6] > 0 ? i[0] + (tuned(l, 16, i[0], 0.5) * 1.5 - i[0]) * q[6] : i[0];
    b[m.w] = softClip((i[0] * l[4] + w * q[1]) * 0.5) * 2;
    if (++m.w >= 131072) m.w = 0;
    o[0] = x + w * q[2];
    o[1] = l[4];
  },
  retour(m, i, q, o, sr) {
    // tête d'une boucle d'effet. Le retour reste sous un plafond qui retombe de 60 dB en q[2] s après le son entré ;
    // un retour qui ne respire plus pendant ce temps est lâché, puis revient.
    const x = i[0] * q[0];
    const r = i[1] * q[1];
    const a = Math.abs(x);
    const b = Math.abs(r);
    m.a = a > m.a ? m.a + (a - m.a) * 0.02 : m.a * (1 - 6.9 / (q[2] * sr));
    m.b += (b - m.b) * (b > m.b ? coef(m, 0, 0.002, sr) : coef(m, 1, 0.06, sr));
    m.d += (m.b - m.d) * coef(m, 2, 0.5, sr);
    const t = 1 / sr;
    if (m.b < 0.01 || m.b < m.d * 0.6) m.n = Math.max(0, m.n - 6 * t);
    else m.n += t;
    // m.k : boucle lâchée, jusqu'à ce qu'elle soit retombée
    if (m.n > q[2]) m.k = 1;
    if (m.k && m.b < 0.02) (m.k = 0), (m.n = 0);
    const g = Math.min(m.k ? 0 : 1, (m.a * 0.9) / (m.b + 1e-6));
    m.e += (g - m.e) * coef(m, 3, m.k ? 0.4 : g < m.e ? 0.004 : 0.15, sr);
    o[0] = softClip((x + r * m.e) * 0.4) * 2.5;
  },
  sum(m, i, q, o) {
    o[0] = i[0] + i[1] + i[2];
  },
  att(m, i, q, o) {
    o[0] = i[0] * q[0];
  },
  ofs(m, i, q, o) {
    o[0] = i[0] + q[0];
  },
  inv(m, i, q, o) {
    o[0] = -i[0];
  },
  ring(m, i, q, o) {
    o[0] = i[0] * i[1];
  },
  xfade(m, i, q, o) {
    const x = clamp(q[0] + i[2] * 0.5, 0, 1);
    o[0] = i[0] * (1 - x) + i[1] * x;
  },
  pan(m, i, q, o) {
    const x = clamp(0.5 + (q[0] + i[1]) * 0.5, 0, 1) * 1.5707963;
    o[0] = i[0] * Math.cos(x) * 1.2;
    o[1] = i[0] * Math.sin(x) * 1.2;
  },
  vcf(m, i, q, o, sr) {
    const x = i[1] * q[2] * 6 + i[2];
    if ((!m.calm || !(++m.beat & 3)) && (m.kx[0] !== x || m.kx[1] !== q[0])) {
      m.kx[0] = x;
      m.kx[1] = q[0];
      m.ky[0] = Math.tan(Math.PI * clamp((q[0] * exp2(x)) / sr, 0.0002, 0.45));
    }
    const g = m.ky[0];
    const k = 2 - 1.99 * clamp(q[1] + i[3], 0, 1);
    const h = (softClip(i[0] * 0.5) * 2 - (k + g) * m.a - m.b) / (1 + g * (g + k));
    const b = g * h + m.a;
    m.a = softClip((g * h + b) * 0.4) * 2.5;
    const l = g * b + m.b;
    m.b = g * b + l;
    o[0] = l;
    o[1] = b;
    o[2] = h;
    o[3] = l + h;
  },
  pole(m, i, q, o, sr) {
    m.a += (i[0] - m.a) * (1 - 1 / (1 + (TAU * clamp(q[0] * p2(m, 0, i[1] * 4), 1, sr * 0.45)) / sr));
    o[0] = m.a;
    o[1] = i[0] - m.a;
  },
  comb(m, i, q, o, sr) {
    const b = buf(m, 8192);
    const d = clamp(sr / (C4 * p2(m, 0, i[1] + q[0] / 12)) - 0.5, 1, 8190);
    const y = readAt(b, m.w, d);
    m.a += (y - m.a) * (1 - clamp(q[2] + i[3], 0, 1) * 0.95);
    const g = clamp(q[1] + i[2], -1, 1);
    const fb = g < 0 ? -Math.sqrt(-g) : Math.sqrt(g);
    b[m.w] = tame(i[0] + m.a * fb * 0.999);
    if (++m.w >= 8192) m.w = 0;
    o[0] = m.a;
  },
  apf(m, i, q, o, sr) {
    const b = buf(m, 8192);
    const y = readAt(b, m.w, clamp(q[0] * 0.001 * sr, 1, 8190));
    const x = i[0] + y * q[1];
    b[m.w] = tame(x);
    if (++m.w >= 8192) m.w = 0;
    o[0] = y - x * q[1];
  },
  dcb(m, i, q, o) {
    m.b = i[0] - m.a + 0.9975 * m.b;
    m.a = i[0];
    o[0] = m.b;
  },
  fold(m, i, q, o, sr) {
    const d = stray(m, sr);
    const x = i[0] * (q[0] * (1 + 0.16 * d) + i[1] * 4) + q[1] + 0.09 * d;
    const y = steady(m, Math.sin((x + i[2]) * 1.5707963));
    o[0] = m.c & 4 ? even(m, Math.sin(x * 1.5707963), y) : y;
  },
  sat(m, i, q, o) {
    const x = i[0] * q[0];
    o[0] = m.c & 2 ? even(m, softClip(x), softClip(x * p2(m, 0, clamp(i[1], -2, 2) * 3))) : softClip(x);
  },
  clip(m, i, q, o) {
    o[0] = clamp(i[0], -q[0], q[0]) / q[0];
  },
  rect(m, i, q, o) {
    o[0] = i[0] > 0 ? i[0] : 0;
    o[1] = i[0] < 0 ? i[0] : 0;
    o[2] = Math.abs(i[0]);
  },
  minmax(m, i, q, o) {
    o[0] = Math.min(i[0], i[1]);
    o[1] = Math.max(i[0], i[1]);
  },
  diff(m, i, q, o, sr) {
    o[0] = clamp((i[0] - m.a) * q[0] * sr * 0.001, -2, 2);
    m.a = i[0];
  },
  sh(m, i, q, o) {
    if (up(m, 0, i[1])) o[0] = m.c & 1 ? i[0] : Math.random() * 2 - 1;
  },
  th(m, i, q, o) {
    if (hi(m, 0, i[1])) o[0] = i[0];
  },
  asr(m, i, q, o) {
    if (up(m, 0, i[1])) {
      o[3] = o[2];
      o[2] = o[1];
      o[1] = o[0];
      o[0] = i[0];
    }
  },
  quant(m, i, q, o, sr) {
    const root = Math.round(q[0] + i[1] * 12);
    // IN dit un degré, compté depuis la tonique, ou une note déjà placée : la tonique n'est alors pas ajoutée une seconde fois
    const placed = q[2] > 0.5;
    const sc = Math.round(q[1]) + (placed ? 1000 : 0);
    if (i[0] !== m.a || root !== m.b || sc !== m.d) {
      m.a = i[0];
      m.b = root;
      m.d = sc;
      const s = i[0] * 12 - (placed ? root : 0);
      const oct = Math.floor(s / 12);
      let best = 0;
      let bd = 1e9;
      for (let k = -1; k < 2; k++)
        for (const n of SCALES[sc % 1000] || SCALES[0]) {
          const v = (oct + k) * 12 + n;
          // la note en place garde un léger avantage : pas de tremblement entre deux degrés
          const dist = Math.abs(s - v) - (v === m.e ? 0.12 : 0);
          if (dist < bd) {
            bd = dist;
            best = v;
          }
        }
      if (best !== m.e) {
        m.e = best;
        m.n = pulse(sr);
      }
      o[0] = (best + root) / 12;
    }
    o[1] = m.n > 0 ? (m.n--, 1) : 0;
  },
  stair(m, i, q, o) {
    const n = Math.max(1, Math.round(q[0]) - 1) / 2;
    o[0] = Math.round((i[0] + 1) * n) / n - 1;
  },
  rate(m, i, q, o, sr) {
    m.ph += (q[0] * p2(m, 0, i[1] * 4)) / sr;
    if (m.ph >= 1) {
      m.ph -= Math.floor(m.ph);
      o[0] = i[0];
    }
  },
  adc(m, i, q, o) {
    const n = clamp(Math.round((i[0] + 1) * 7.5), 0, 15);
    o[0] = n & 1;
    o[1] = (n >> 1) & 1;
    o[2] = (n >> 2) & 1;
    o[3] = (n >> 3) & 1;
  },
  dac(m, i, q, o) {
    o[0] = (hi(m, 0, i[0]) + 2 * hi(m, 1, i[1]) + 4 * hi(m, 2, i[2]) + 8 * hi(m, 3, i[3])) / 7.5 - 1;
  },
  comp(m, i, q, o) {
    const t = q[0] + i[1];
    m.a = i[0] > (m.a ? t - q[1] : t) ? 1 : 0;
    o[0] = m.a;
    o[1] = 1 - m.a;
  },
  edge(m, i, q, o, sr) {
    const a = m.g[0];
    const b = hi(m, 0, i[0]);
    if (b && !a) m.n = pulse(sr);
    if (a && !b) m.k = pulse(sr);
    o[0] = m.n > 0 ? (m.n--, 1) : 0;
    o[1] = m.k > 0 ? (m.k--, 1) : 0;
  },
  flip(m, i, q, o) {
    if (up(m, 2, i[2])) m.a = 0;
    if (up(m, 1, i[1])) m.a = m.c & 1 ? (i[0] > 0.5 ? 1 : 0) : 1 - m.a;
    o[0] = m.a;
    o[1] = 1 - m.a;
  },
  latch(m, i, q, o) {
    if (up(m, 0, i[0])) m.a = 1;
    if (up(m, 1, i[1])) m.a = 0;
    o[0] = m.a;
    o[1] = 1 - m.a;
  },
  shift(m, i, q, o) {
    if (up(m, 0, i[1])) m.a = ((m.a << 1) | (i[0] > 0.5 ? 1 : 0)) & 15;
    o[0] = m.a & 1;
    o[1] = (m.a >> 1) & 1;
    o[2] = (m.a >> 2) & 1;
    o[3] = (m.a >> 3) & 1;
  },
  clock(m, i, q, o, sr) {
    const L = m.io.link;
    if (L.on && L.seen) {
      // horloge MIDI suivie : même position que l'autre machine, arrêtée avec elle
      const at = L.ph + (m.k += m.hop) * L.step;
      if (up(m, 0, i[0])) m.e = at;
      const x = at - (m.e > at ? (m.e = 0) : m.e);
      const h = L.run && x >= 0;
      if (L.step > 0) m.io.bpm = L.step * 60 * sr;
      m.ph = h ? x % 4 : 0;
      for (let k = 0; k < 4; k++) o[k] = h && (k ? (x * (1 << (k - 1))) % 1 : x % 4) < 0.5 ? 1 : 0;
      return;
    }
    if (up(m, 0, i[0])) m.ph = 0;
    const x = m.ph;
    o[0] = x % 4 < 0.5 ? 1 : 0;
    o[1] = x % 1 < 0.5 ? 1 : 0;
    o[2] = (x * 2) % 1 < 0.5 ? 1 : 0;
    // SWING : une double croche sur deux arrive en retard
    const y = (x * 4) % 2;
    o[3] = y < 0.5 || (y >= 1 + q[1] && y < 1.5 + q[1]) ? 1 : 0;
    // CV : le tempo suit la tension, un volt = deux fois plus vite
    const bpm = q[0] * p2(m, 0, clamp(i[1], -2, 2)) * (1 - m.io.tale.slow);
    m.io.bpm = bpm;
    m.io.beat8 = m.ph * 2;
    m.ph += bpm / 60 / sr;
    if (m.ph >= 4) m.ph -= 4;
  },
  div(m, i, q, o) {
    if (stepper(m, i[0], i[1], 24) || m.a < 0) {
      const n = m.a;
      m.b = n < 0 ? 0 : (n % 2 < 1 ? 1 : 0) | (n % 3 < 1 ? 2 : 0) | (n % 4 < 2 ? 4 : 0) | (n % 8 < 4 ? 8 : 0);
    }
    const h = m.g[0];
    o[0] = m.b & 1 && h ? 1 : 0;
    o[1] = m.b & 2 && h ? 1 : 0;
    o[2] = m.b & 4 ? 1 : 0;
    o[3] = m.b & 8 ? 1 : 0;
  },
  mult(m, i, q, o) {
    m.b++;
    if (up(m, 0, i[0])) {
      m.d = m.b;
      m.b = 0;
    }
    o[0] = m.d > 0 && m.b < m.d && ((m.b * Math.round(q[0])) / m.d) % 1 < 0.5 ? 1 : 0;
  },
  count(m, i, q, o, sr) {
    const n = Math.round(q[0]);
    if (stepper(m, i[0], i[1], n) && m.a === 0) m.n = pulse(sr);
    o[0] = Math.max(0, m.a) / n;
    o[1] = m.n > 0 ? (m.n--, 1) : 0;
  },
  // force de jeu : une ligne d'intensité de 5 à 11 notes, un peu d'imprécision, quelques notes effleurées ;
  // la force règle ensemble le volume, la vitesse d'attaque, la brillance et la chute
  touch(m, i, q, o, sr) {
    if (!m.l) {
      m.l = new Float64Array(8).fill(1);
      m.n = 0;
      m.a = m.b = 0;
    }
    const l = m.l; // 0 force, 1 volume, 2 pas du volume, 3 ouverture, 4 chute du volume, 5 chute de l'ouverture, 6 longueur de phrase, 7 sommet
    if (up(m, 0, i[1])) {
      if (m.n-- <= 0) {
        m.n = l[6] = 4 + Math.floor(Math.random() * 7);
        l[7] = Math.random();
      }
      const x = 1 - m.n / l[6];
      const arc = x < l[7] ? x / l[7] : (1 - x) / (1 - l[7] + 1e-6);
      const soft = Math.random() < 0.14 ? 0.4 : 0;
      const v = m.hand ? strike(m.hand) : clamp(0.3 + 0.6 * arc + (Math.random() - 0.5) * 0.35 - soft, 0.05, 1);
      l[0] = 1 - q[0] * (1 - v);
      l[2] = 1 - Math.exp(-1 / (sr * (0.0004 + 0.006 * (1 - l[0]))));
      l[3] = 1.25;
      l[4] = Math.exp((-q[2] * (0.4 + 3.6 * Math.random() * (1.3 - l[0]))) / sr);
      l[5] = Math.exp(-(1 + 7 * Math.random()) / sr);
      m.w = 1;
    }
    m.w = (m.w || 1) * l[4];
    l[1] += (l[0] * m.w - l[1]) * l[2];
    l[3] = 0.8 + (l[3] - 0.8) * l[5];
    let y = i[0];
    if (q[1] > 0) {
      if (!(++m.beat & 7) || !m.ky[0]) m.ky[0] = 1 - Math.exp((-TAU * clamp(250 * exp2(6.2 * (1 - q[1] * (1 - l[0] * l[3]))), 60, sr * 0.3)) / sr);
      m.a += (y - m.a) * m.ky[0];
      m.b += (m.a - m.b) * m.ky[0];
      y = m.b;
    }
    if (q[3] > 0 && q[0] > 0) {
      // du grain : le son frémit, mord un peu d'un seul côté et laisse passer un souffle, jamais deux notes pareilles
      const r = m.rub || (m.rub = new Float64Array(5)); // frémissement (deux pôles), suiveur, souffle, mordant de cette note
      if (m.w > 0.9999 * l[4]) r[4] = 0.4 + 1.1 * Math.random();
      const z = Math.random() * 2 - 1;
      r[0] += (z - r[0]) * (290 / sr);
      r[1] += (r[0] - r[1]) * (290 / sr);
      const a = Math.abs(y);
      r[2] += (a - r[2]) * ((a > r[2] ? 900 : 60) / sr);
      r[3] += (z - r[3]) * 0.16;
      const g = q[3] * (r[4] || 1);
      y = y * (1 + 9 * g * r[1]) + g * 0.22 * (y * y - r[2] * r[2] * 0.5) + r[3] * r[2] * g * 0.17;
    }
    // un timbre tout en pointes (clavecin, impulsion fine) s'entend plus fort que son niveau : il recule, lentement, de 4 dB au plus
    const e = m.ear || (m.ear = new Float64Array([0, 1e-6, 0, 1]));
    e[0] += (y - e[0]) * (1 - Math.exp((-TAU * 1800) / sr));
    const top = y - e[0];
    e[1] += (y * y - e[1]) * (1.5 / sr);
    e[2] += (top * top - e[2]) * (1.5 / sr);
    if (!(m.beat2 = ((m.beat2 | 0) + 1) & 63)) e[3] = 1 / Math.sqrt(1 + 2.4 * clamp(e[2] / (e[1] + 1e-9) - 0.12, 0, 0.62));
    o[0] = y * l[1] * (1 + 0.45 * q[0]) * e[3];
    o[1] = l[0];
  },
  gate(m, i, q, o, sr) {
    if (up(m, 0, i[0])) m.n = Math.max(1, (q[0] * sr) | 0);
    o[0] = m.n > 0 ? (m.n--, 1) : 0;
  },
  tdel(m, i, q, o, sr) {
    if (up(m, 0, i[0])) m.k = Math.max(1, (q[0] * sr) | 0);
    if (m.k > 0 && --m.k === 0) m.n = pulse(sr);
    o[0] = m.n > 0 ? (m.n--, 1) : 0;
  },
  seq(m, i, q, o) {
    if (stepper(m, i[0], i[1], Math.round(q[8]))) {
      const v = q[m.a];
      m.b = v > -0.5 ? 1 : 0;
      if (m.b) m.d = Math.round(v) / 12;
    }
    o[0] = m.d;
    o[1] = m.b && m.g[0] ? 1 : 0;
  },
  euclid(m, i, q, o) {
    const n = Math.round(q[0]);
    if (stepper(m, i[0], i[1], n)) {
      const h = Math.min(n, Math.round(q[1]));
      m.b = ((m.a + Math.round(q[2])) * h) % n < h ? 1 : 0;
    }
    o[0] = m.b && m.g[0] ? 1 : 0;
  },
  chord(m, i, q, o) {
    const root = Math.round(q[0] + i[1] * 12);
    const sc = Math.round(q[1]);
    const ty = Math.round(q[2]);
    const low = Math.round(q[3]);
    const key = root + 64 + 256 * (sc + 32 * (ty + 16 * (low + 24)));
    const home = m.io.tale.last ? 0 : i[0];
    if (m.a === home && m.b === key && m.l) return;
    m.a = home;
    m.b = key;
    const S = SCALES[sc] || SCALES[0];
    const n = S.length;
    const at = (k) => S[wrap(k, n)] + 12 * Math.floor(k / n);
    const x = home * 12;
    let d = m.l ? m.l.d : 0;
    let bd = Math.abs(at(d) - x) - 0.2;
    for (let k = Math.floor(x / 12) * n - 1; k <= (Math.floor(x / 12) + 1) * n; k++) {
      const e = Math.abs(at(k) - x);
      if (e < bd) {
        bd = e;
        d = k;
      }
    }
    m.l = { d };
    // chaque note reste dans la même octave : d'un accord à l'autre, les voix bougent peu
    const fold = (v, lo) => lo + wrap(v + root - lo, 12);
    const t = CHORDS[ty].map((k) => fold(at(d + k), low)).sort((a, b) => a - b);
    o[0] = fold(at(d), -5) / 12;
    for (let k = 0; k < 3; k++) o[k + 1] = t[k] / 12;
  },
  near(m, i, q, o, sr) {
    const trig = m.c & 2;
    if (trig && up(m, 0, i[1])) {
      m.n = pulse(sr);
      m.b = (!(m.c & 4) || i[2] > 0.5) && Math.random() >= q[0] ? 1 : 0;
      m.s = Math.random() < q[1] ? 1 : 0;
    }
    if (trig && m.w && m.n-- <= 0) {
      m.n = 0;
      return;
    }
    m.w = 1;
    let best = i[0];
    if (trig ? m.b : !(m.c & 4) || i[2] > 0.5) {
      let bd = 1e9;
      for (let k = 3; k < 7; k++) {
        if (!(m.c & (1 << k))) continue;
        const v = i[k] + Math.round(i[0] - i[k]);
        const e = Math.abs(v - i[0]) - (Math.abs(v - o[0]) < 1e-6 ? 0.01 : 0);
        if (e < bd) {
          bd = e;
          best = v;
        }
      }
    } else if (trig && m.s) {
      // note à éviter : tenue un demi-ton au-dessus d'une note de l'accord, elle y descend
      let under = null;
      for (let k = 3; k < 7; k++) {
        if (!(m.c & (1 << k))) continue;
        const v = i[k] + Math.round(i[0] - i[k]);
        const gap = (i[0] - v) * 12;
        if (Math.abs(gap) <= 0.6) {
          under = null;
          break;
        }
        if (gap > 0 && gap < 1.4) under = v;
      }
      if (under !== null) best = under;
    }
    o[0] = best;
  },
  form(m, i, q, o) {
    const n = Math.round(q[8]);
    if (stepper(m, i[0], i[1], n) && m.a === 0) m.k++;
    const at = Math.max(0, m.a);
    let s = Math.round(q[at]);
    // dès le deuxième tour, certaines étapes gagnent ou perdent une voie parmi celles du morceau
    if (q[9] > 0 && m.k > 1) {
      const dice = (z) => ((z = Math.sin(at * 78.233 + m.k * 37.719 + q[10] * 12.9898 + z * 4.1414) * 43758.5453), z - Math.floor(z));
      if (dice(1) < q[9]) {
        let all = 0;
        for (let k = 0; k < n; k++) all |= Math.round(q[k]);
        const ways = [1, 2, 4, 8].filter((b) => all & b);
        const b = ways[(dice(2) * ways.length) | 0];
        const thin = [1, 2, 4, 8].filter((k) => s & k).length < 3;
        s = s & b ? (thin ? all : s ^ b) : s | b;
      }
    }
    const T = m.io.tale;
    if (q[11] > 0 && m.c & 12) {
      const d = detour(m, i, q, o, s, at);
      // pas de surprise pendant la montée, le sommet et la fin : ils en sont une
      if (T.rise > 0 || T.peak || T.last) o[4] = o[5] = 0;
      else s = d;
    }
    if (T.rise > 0 || T.peak || T.last) {
      let all = 0;
      for (let k = 0; k < n; k++) all |= Math.round(q[k]);
      if (T.last) s = all & 7;
      else if (T.peak) s = all;
      else if (T.kind === 0 && all & 6) s = all & 6;
      else if (T.kind === 2 && all & 8) s = T.rise < 0.5 ? all & 9 : all & 8;
    }
    for (let k = 0; k < 4; k++) o[k] = (s >> k) & 1;
  },
  turing(m, i, q, o) {
    if (m.k === 0) m.k = 1 + ((Math.random() * 65534) | 0);
    if (up(m, 0, i[0])) {
      const n = Math.round(q[1]);
      let b = (m.k >> (n - 1)) & 1;
      if (Math.random() < q[0]) b = Math.random() < 0.5 ? 1 : 0;
      m.k = ((m.k << 1) | b) & 65535 || 1;
    }
    o[0] = (m.k & 255) / 255;
    o[1] = m.k & 1 && m.g[0] ? 1 : 0;
  },
  sel(m, i, q, o) {
    // la tension avance d'une entrée par quart de volt ; légère hystérésis contre les hésitations
    const n = Math.round(q[0]);
    const x = i[0] * 4 + Math.round(q[1]);
    if (Math.abs(x - m.b - 0.5) > 0.55) m.b = Math.floor(x);
    jump(m, i, o, 0, 1 + wrap(m.b, n));
  },
  pick(m, i, q, o) {
    const n = Math.round(q[0]);
    if (up(m, 0, i[0]) && Math.random() < q[1]) m.b = (m.b + 1 + Math.floor(Math.random() * (n - 1))) % n;
    if (m.b >= n) m.b = 0;
    jump(m, i, o, 0, 1 + m.b);
    o[1] = m.b / 4;
  },
  mtx(m, i, q, o) {
    const x = i[0] * 24 + Math.round(q[0]);
    if (Math.abs(x - m.b - 0.5) > 0.6) m.b = Math.floor(x);
    const p = ORDERS[wrap(m.b, 24)];
    for (let k = 0; k < 4; k++) jump(m, i, o, k, 1 + p[k]);
  },
  zone(m, i, q, o) {
    const x = ((i[0] - q[0]) / Math.max(1e-3, q[1] - q[0])) * 4;
    if (Math.abs(x - m.b - 0.5) > 0.54) m.b = clamp(Math.floor(x), 0, 3);
    for (let k = 0; k < 4; k++) o[k] = m.b === k ? 1 : 0;
  },
  glide(m, i, q, o, sr) {
    // certaines notes de la boucle partent de la hauteur précédente et glissent vers la leur ; les autres sautent
    if (up(m, 1, i[2])) m.k = 0;
    if (up(m, 0, i[1])) {
      const x = Math.sin((m.k + 1) * 78.233 + q[2] * 12.9898) * 43758.5453;
      m.a = x - Math.floor(x) < q[0] ? 1 : 0;
      m.k = (m.k + 1) % Math.max(1, Math.round(q[1]));
      if (m.a) m.d = m.b;
      m.n = 0;
    }
    if (m.a) m.d += (i[0] - m.d) * coef(m, 0, q[3] / 3, sr);
    else m.d = i[0];
    // hauteur retenue pour la note d'après : celle visée 10 ms après l'attaque, avant que le séquenceur n'avance
    if (++m.n === ((sr * 0.01) | 0)) m.b = i[0];
    o[0] = m.d;
  },
  note(m, i, q, o, sr) {
    // la hauteur attend la frappe ; si elle change pendant la tenue, la porte se rouvre et relance l'enveloppe
    const on = hi(m, 0, i[1]);
    if (!on) {
      m.b = 0;
      m.n = 0;
      o[1] = 0;
      return;
    }
    if (!m.b) {
      m.b = 1;
      m.k = Math.ceil(sr * 0.01);
    }
    if (m.n > 0) {
      o[1] = 0;
      if (--m.n > 0) return;
    }
    const moved = i[0] !== o[0] || (m.c & 4 && i[2] !== o[2]) || (m.c & 8 && i[3] !== o[3]);
    // les dix premières millisecondes, la hauteur a le droit d'arriver juste après sa porte
    if (m.k > 0) m.k--;
    else if (moved && o[1]) {
      m.n = Math.ceil(sr * 0.002);
      o[1] = 0;
      return;
    }
    o[0] = i[0];
    o[2] = i[2];
    o[3] = i[3];
    o[1] = 1;
  },
  tie(m, i, q, o, sr) {
    // la porte d'une note liée reste ouverte jusqu'à la suivante ; les mêmes notes de la boucle sont liées à chaque tour
    if (up(m, 1, i[1])) m.k = 0;
    if (up(m, 0, i[0])) {
      const x = Math.sin((m.k + 1) * 78.233 + q[2] * 12.9898) * 43758.5453;
      m.a = x - Math.floor(x) < q[0] ? 1 : 0;
      m.k = (m.k + 1) % Math.max(1, Math.round(q[1]));
      m.n = 3 * sr;
    } else if (m.n > 0) m.n--;
    o[0] = m.g[0] || (m.a && m.n > 0) ? 1 : 0;
  },
  bern(m, i, q, o) {
    if (up(m, 0, i[0])) m.a = Math.random() < clamp(q[0] + i[1], 0, 1) ? 1 : 0;
    o[0] = m.g[0] && m.a ? 1 : 0;
    o[1] = m.g[0] && !m.a ? 1 : 0;
  },
  logic(m, i, q, o) {
    const a = hi(m, 0, i[0]);
    const b = hi(m, 1, i[1]);
    o[0] = a & b;
    o[1] = a | b;
    o[2] = a ^ b;
  },
  not(m, i, q, o) {
    o[0] = 1 - hi(m, 0, i[0]);
  },
  sw(m, i, q, o) {
    o[0] = hi(m, 0, i[2]) ? i[1] : i[0];
  },
  route(m, i, q, o) {
    const h = hi(m, 0, i[1]);
    o[0] = h ? 0 : i[0];
    o[1] = h ? i[0] : 0;
  },
  sseq(m, i, q, o) {
    stepper(m, i[0], i[1], Math.round(q[0]));
    o[0] = i[2 + Math.max(0, m.a)];
  },
  oct(m, i, q, o) {
    o[0] = i[0] + Math.round(q[0]) + Math.round(q[1]) / 12;
  },
  delay(m, i, q, o, sr) {
    const b = buf(m, 131072);
    const t = clamp(q[0] * p2(m, 0, i[1]) * pace(m, q[3]) * sr, 1, 131070);
    m.d = m.d === 0 ? t : m.d + (t - m.d) * 0.0006;
    const y = readAt(b, m.w, m.d);
    b[m.w] = softClip((i[0] + y * q[1]) * 0.5) * 2;
    if (++m.w >= 131072) m.w = 0;
    o[0] = y;
    o[1] = i[0] * (1 - q[2]) + y * q[2];
  },
  ping(m, i, q, o, sr) {
    if (!m.l) m.l = [new Float32Array(131072), new Float32Array(131072)];
    const t = clamp(q[0] * pace(m, q[3]) * sr, 1, 131070);
    m.d = m.d === 0 ? t : m.d + (t - m.d) * 0.0006;
    const a = readAt(m.l[0], m.w, m.d);
    const b = readAt(m.l[1], m.w, m.d);
    m.l[0][m.w] = tame(i[0] + b * q[1]);
    m.l[1][m.w] = a;
    if (++m.w >= 131072) m.w = 0;
    o[0] = i[0] * (1 - q[2]) + a * q[2];
    o[1] = i[0] * (1 - q[2]) + b * q[2];
  },
  taps(m, i, q, o, sr) {
    const b = buf(m, 131072);
    b[m.w] = i[0];
    const t = clamp(q[0] * sr, 4, 131070);
    m.d = m.d === 0 ? t : m.d + (t - m.d) * 0.0006;
    for (let k = 0; k < 4; k++) o[k] = readAt(b, m.w, (m.d * (k + 1)) / 4);
    if (++m.w >= 131072) m.w = 0;
  },
  flang(m, i, q, o, sr) {
    const b = buf(m, 4096);
    m.ph += q[0] / sr;
    if (m.ph >= 1) m.ph -= 1;
    const y = readAt(b, m.w, (0.0008 + 0.004 * q[1] * (1 + Math.sin(TAU * m.ph))) * sr);
    b[m.w] = tame(i[0] + y * q[2] * 0.95);
    if (++m.w >= 4096) m.w = 0;
    o[0] = (i[0] + y) * 0.65;
  },
  smp(m, i, q, o, sr) {
    // CALÉ : après chaque silence, la voix attend la croche suivante ; les mots gardent leur débit
    // sans câble sur TRIG, le passage tourne en boucle
    const t = m.io.bank.get(q[0] * 1000 + q[1]);
    if (!t) return (o[0] = o[1] = 0);
    const b = t.data;
    const n = b.length;
    const len = clamp(q[3] * sr, 64, n);
    const loop = !(m.c & 1);
    if (up(m, 0, i[0]) || (loop && (m.ph >= len || !m.b))) {
      // boucle de moins de 50 ms : un oscillateur, juste (le reste de phase est gardé) et à niveau égal
      const osc = loop && len < sr * 0.05;
      const at = clamp(q[2] + i[2], 0, 1) * n;
      let k = 0;
      while (k + 1 < t.cuts.length && Math.abs(t.cuts[k + 1] - at) <= Math.abs(t.cuts[k] - at)) k++;
      const was = m.k;
      // 70 ms après l'attaque : la voyelle plutôt que la consonne
      m.k = Math.min((t.cuts[k] || 0) + (osc ? (sr * 0.07) | 0 : 0), Math.max(0, n - len));
      if (!osc) m.a = 1;
      else if (!m.b || was !== m.k) {
        let top = 0.02;
        for (let j = m.k | 0; j < m.k + len && j < n; j++) top = Math.max(top, Math.abs(b[j]));
        m.a = 0.6 / top;
      }
      m.ph = osc && m.ph >= len ? (m.ph - len) % len : 0;
      m.b = 1;
      // la fin du coup précédent s'éteint en 3 ms
      m.d = m.e;
    }
    let y = 0;
    const v = (q[4] + i[3]) * p2(m, 0, i[1]);
    if (q[6] > 0.5 && m.b && v > 0 && m.ph < len) {
      if (!m.rest) m.rest = new Float64Array(3); // niveau, silence en cours (échantillons), attente
      const g = m.rest;
      if (m.ph < 2) g[1] = sr;
      const a = Math.abs(b[Math.min(n - 1, (m.k + m.ph + sr * 0.004) | 0)]);
      g[0] = a > g[0] ? a : g[0] * (1 - 25 / sr);
      if (g[0] < 0.035) g[1]++;
      else {
        if (g[1] > 0.13 * sr && g[2] <= 0) {
          // le mot arrive : combien d'ici la prochaine croche de l'horloge ?
          const eighth = (30 / (m.io.bpm || 120)) * sr;
          const left = (1 - (((m.io.beat8 || 0) % 1) + 1) % 1) * eighth;
          g[2] = left < eighth * 0.94 ? left : 0;
        }
        g[1] = 0;
      }
      if (g[2] > 0) {
        g[2]--;
        m.d *= 1 - 330 / sr;
        m.e = m.d;
        o[0] = m.e * q[5];
        return;
      }
    }
    if (m.b && m.ph < len) {
      const x = m.k + (v < 0 ? len - 1 - m.ph : m.ph);
      const j = x | 0;
      const f = Math.min(sr * 0.003, len * 0.25);
      if (j >= 0 && j + 1 < n) y = (b[j] + (b[j + 1] - b[j]) * (x - j)) * Math.min(1, m.ph / f, (len - m.ph) / f) * m.a;
      m.ph += Math.abs(v);
    }
    m.d *= 1 - 330 / sr;
    m.e = (y + m.d) * 1;
    o[0] = m.e * q[5];
    o[1] = (m.k + Math.min(m.ph, len)) / n;
  },
  hands(m, i, q, o, sr) {
    // ce qu'on fait avec les mains : claps, claquements de doigts, guiro ; chaque coup est refait, jamais recopié
    const N = 12;
    const OWN = 8 * N;
    if (!m.l) {
      // par voix : attente, force, chute, corps (g, k, deux mémoires), second corps (idem), éclat
      m.l = new Float64Array(8 * N + 41);
      // chaque main garde sa voix d'un coup à l'autre
      for (let j = 0; j < 24; j++) m.l[OWN + j] = Math.random() * 2 - 1;
      m.w = m.d = m.e = m.k = m.n = m.a = 0;
    }
    const v = m.l;
    const kind = q[0] | 0;
    // les écarts entre les derniers coups, le plus récent d'abord
    const PAST = OWN + 24;
    v[PAST + 16]++;
    if (up(m, 0, i[0])) {
      const free = (k) => (Math.random() - 0.5) * 2 * q[5] * k;
      const force = clamp((m.c & 2 ? i[1] * (0.4 + 0.6 * q[4]) : q[4]) + free(0.18), 0.08, 1);
      const pitch = exp2((q[2] + free(0.5)) / 12);
      const many = kind === 2 ? 1 : clamp(q[1] | 0, 1, 8);
      const set = (z, f, res, at) => {
        v[z + at] = Math.tan(Math.PI * clamp(f / sr, 0.001, 0.32));
        v[z + at + 1] = 1 / res;
      };
      m.n++;
      for (let j = 0; j < 8; j++) {
        const z = j * N;
        if (j >= many) {
          v[z + 1] = 0;
          continue;
        }
        const own = v[OWN + j * 3];
        const mood = v[OWN + j * 3 + 1];
        if (kind === 0) {
          // les mains ne tombent pas ensemble : quelques millisecondes, un peu plus quand elles sont nombreuses
          v[z] = Math.max(0, (j ? 0.003 + 0.0035 * j + 0.004 * mood : 0) + Math.random() * (0.003 + 0.012 * q[5])) * sr;
          v[z + 2] = 1 - Math.exp(-1 / ((0.0035 + 0.002 * Math.random() + 0.012 * q[3]) * sr));
          // creux de la main : grave et rond, ou plat et claquant
          set(z, pitch * (1150 + 330 * own + 120 * free(1)) * (0.85 + 0.3 * force), 1.5 + 0.7 * mood, 3);
          set(z, pitch * (2500 + 600 * v[OWN + j * 3 + 2]), 1.2, 7);
          v[z + 11] = 0.25 + 0.5 * force;
        } else if (kind === 1) {
          v[z] = Math.max(0, (j ? 0.006 * j + 0.005 * mood : 0) + Math.random() * 0.014 * q[5]) * sr;
          v[z + 2] = 1 - Math.exp(-1 / ((0.0016 + 0.004 * q[3]) * sr));
          // le doigt frappe la paume : deux résonances courtes, nettes
          set(z, pitch * (1750 + 300 * own + 90 * free(1)), 5 + 1.5 * mood, 3);
          set(z, pitch * (3300 + 500 * v[OWN + j * 3 + 2]), 3.2, 7);
          v[z + 11] = 0.35 + 0.35 * force;
        } else {
          // la main connaît le rythme : elle racle long quand la place est libre, court quand le coup suivant presse ; elle va et vient
          v.copyWithin(PAST + 1, PAST, PAST + 15);
          v[PAST] = v[PAST + 16];
          v[PAST + 16] = 0;
          const near = (a, b) => Math.abs(a - b) < 0.15 * b;
          let next = v[PAST];
          for (let k = 1; k < 14; k++)
            if (near(v[PAST], v[PAST + k]) && near(v[PAST + 1], v[PAST + k + 1])) {
              next = v[PAST + k - 1];
              break;
            }
          const long = Math.min(q[3], (0.8 * next) / sr) * (0.7 + 0.3 * force) * (1 + free(0.1));
          v[z] = 0;
          v[z + 2] = 1 - Math.exp(-1 / (0.0011 * sr));
          set(z, pitch * (1500 + 90 * own), 5.5, 3);
          set(z, pitch * (3700 + 300 * mood), 3, 7);
          v[z + 11] = 0.55 + 0.35 * force;
          m.b = Math.max(0.02, long) * sr;
          m.ph = 0;
          m.w = 0;
          m.k = m.n & 1;
          m.a = Math.max(4, long * (28 + 9 * (q[1] | 0)));
        }
        v[z + 1] = kind === 2 ? 0 : (force * (0.75 + 0.25 * Math.random())) / Math.pow(many, 0.6);
      }
      m.kx[2] = force;
    }
    let dry = 0;
    let loud = 0;
    if (kind === 2 && m.b) {
      if (m.ph < m.b) {
        // vitesse de la baguette : elle part, accélère, freine
        const x = m.ph++ / m.b;
        const run = m.k ? x * x * (3 - 2 * x) * 0.6 + x * 0.4 : 1 - Math.pow(1 - x, 1.5);
        const notch = Math.floor(run * m.a);
        if (notch >= m.w) {
          m.w = notch + 1;
          v[1] = m.kx[2] * (0.55 + 0.45 * Math.random()) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.12 + x))) * (notch % 2 ? 0.8 : 1);
        }
      } else m.b = 0;
    }
    for (let j = 0; j < 8; j++) {
      const z = j * N;
      if (v[z] > 0) {
        v[z]--;
        loud = 1;
        continue;
      }
      const e = v[z + 1];
      const rest = Math.abs(v[z + 5]) + Math.abs(v[z + 9]);
      if (e < 1e-5 && rest < 1e-5) continue;
      loud = 1;
      const x = (Math.random() * 2 - 1) * e;
      v[z + 1] = e - e * v[z + 2];
      let g = v[z + 3];
      let k = v[z + 4];
      let b = (v[z + 5] + g * (x - v[z + 6])) / (1 + g * (g + k));
      let l = v[z + 6] + g * b;
      v[z + 5] = 2 * b - v[z + 5];
      v[z + 6] = 2 * l - v[z + 6];
      let y = b * k * 2;
      g = v[z + 7];
      k = v[z + 8];
      b = (v[z + 9] + g * (x - v[z + 10])) / (1 + g * (g + k));
      l = v[z + 10] + g * b;
      v[z + 9] = 2 * b - v[z + 9];
      v[z + 10] = 2 * l - v[z + 10];
      y += b * k * v[z + 11] * 1.6;
      dry += y;
    }
    // la pièce : un souffle court, qui suit le coup et s'éteint plus vite que lui dans l'aigu
    if (q[6] > 0 && (loud || m.d > 1e-5)) {
      m.d += (Math.abs(dry) - m.d) * (Math.abs(dry) > m.d ? 0.02 : 1 / ((0.03 + 0.09 * q[6]) * sr));
      m.e += ((Math.random() * 2 - 1) * m.d - m.e) * 0.16;
      dry += m.e * 1.3 * q[6];
    }
    o[0] = Math.tanh(dry * (kind === 1 ? 2.6 : kind === 2 ? 3.4 : 2)) * q[7];
    o[1] = m.kx[2] > 0 ? m.kx[2] : 0;
  },
  chant(m, i, q, o, sr) {
    // une phrase parlée devient chantée : une note par coup, la voyelle tenue jusqu'à la consonne qui mène à la suivante
    const t = m.take || m.io.bank.get(500000 + q[0] * 1000 + q[1]);
    const N = t && t.notes ? t.notes.length / 5 : 0;
    if (!N) return (o[0] = o[1] = 0);
    const b = t.data;
    const n = b.length;
    // une autre voix prend la phrase en main : elle la reprend au début
    if (m.src !== t && m.l) (m.k = -1), (m.a = 0), (m.l[8] = -1), (m.l[2] = 0), (m.plan = null);
    m.src = t;
    const T = t.notes; // par note : début de la consonne, début et fin de la voyelle, volume, dernière de sa phrase
    if (!m.l) {
      // grains posés à l'avance dans une boucle : 8192 cases
      m.buf = new Float32Array(8192);
      // lecture, prochain grain, hauteur jouée, temps depuis le coup, départ de la suivante, force, période de la voix, octave, état
      m.l = new Float64Array(9);
      m.k = -1;
      m.ph = 0;
      m.a = 0;
      m.l[8] = -1;
    }
    const g = m.l;
    const buf = m.buf;
    // état : -1 repos, 0 consonne, 1 voyelle, 2 fin de phrase
    // ce qui mène à la voyelle : la fin de la voyelle d'avant (elle glisse déjà vers la suite), puis toutes les consonnes
    const lead = (k) => {
      const from = T[k * 5 + 1];
      const old = k > 0 && !T[k * 5 - 1] ? Math.min(T[k * 5], T[k * 5 - 3]) - Math.min(0.06 * sr, 0.28 * (T[k * 5 - 3] - T[k * 5 - 4])) : T[k * 5];
      return Math.min((t.tail ? (k > 0 && !T[k * 5 - 1] ? 0.4 : 0.22) : 0.16) * sr, from - old);
    };
    // les consonnes ne sautent jamais : en retard, elles passent plus vite
    const hurry = (left) => {
      const far = T[m.k * 5 + 1] - g[0];
      m.haste = far > 0 ? clamp(far / Math.max(1, left), 1, 2.4) : 1;
    };
    const next = () => {
      if (m.k < 0 || m.k + 1 >= N) {
        // la phrase la plus proche de START
        let k = Math.min(N - 1, Math.floor(q[2] * N));
        while (k > 0 && !T[(k - 1) * 5 + 4]) k--;
        return k;
      }
      return m.k + 1;
    };
    const start = () => {
      m.k = next();
      g[0] = T[m.k * 5 + 1] - lead(m.k);
      g[1] = Math.min(g[1], 1);
      g[8] = 0;
      g[5] = m.hand ? 0.7 + 0.35 * strike(m.hand) : 0.85 + 0.15 * Math.random();
    };
    const sing = m.c & 4 ? i[2] > 0.5 : true;
    if (!m.past) m.past = new Float64Array(17);
    m.past[16]++;
    g[3]++;
    let hit = up(m, 0, i[0]);
    let room = 0;
    if (q[9] > 0.5) {
      // PARLÉ : la phrase garde le débit de la parole, chaque syllabe glissée sur la double croche la plus proche
      const step = (15 / (m.io.bpm || 120)) * sr;
      if (hit && !m.plan && sing && (g[8] === -1 || g[8] === 2)) {
        m.k = -1;
        const first = next();
        const zero = Math.ceil((T[first * 5 + 1] - T[first * 5]) / step) * step;
        m.plan = [];
        for (let k = first, was = -1; k < N; k++) {
          was = Math.max(was + 1, Math.round((T[k * 5 + 1] - T[first * 5 + 1]) / step));
          m.plan.push(zero + was * step);
        }
        m.due = 0;
        m.at = 0;
      }
      hit = false;
      if (m.plan) {
        const t0 = m.plan[m.at];
        if (!m.at && !m.a && m.due >= t0 - lead(next())) (m.a = 1), start();
        if (m.due >= t0) {
          hit = true;
          const then = m.plan[++m.at];
          room = then === undefined ? T[N * 5 - 3] - T[N * 5 - 4] + 0.1 * sr : then - t0;
          // une voyelle ne traîne pas : le silence de la parole reste un silence
          if (T[m.k * 5 + 4]) room = Math.min(room, (T[m.k * 5 + 2] - T[m.k * 5 + 1]) * 1.3);
          if (then === undefined) m.plan = null;
        }
        m.due++;
      }
    }
    if (hit) {
      const gap = room ? room : m.c & 8 ? clamp(i[3] * sr, 0.08 * sr, 6 * sr) : clamp(ahead(m) || sr / 2, 0.08 * sr, 3 * sr);
      const fresh = g[8] === -1 || g[8] === 2;
      // une phrase commencée va au bout ; une nouvelle attend que SING soit haut
      if (m.a) m.a = 0;
      else if (!fresh || sing) start();
      if (g[8] >= 0 && g[8] < 2) {
        g[3] = 0;
        g[7] = 9;
        // presque sur la voyelle au moment du coup : la consonne est partie en avance ; sinon elle se presse
        hurry(Math.min(0.09 * sr, 0.35 * gap));
        m.until = gap;
        g[4] = T[m.k * 5 + 4] ? gap * (room ? 1 : 0.86) : Math.max(gap * 0.4, gap - lead(next()));
      }
    }
    if (g[8] === 1 && !m.a && g[3] > g[4]) {
      if (T[m.k * 5 + 4]) {
        g[8] = 2;
        g[0] = Math.max(g[0], T[m.k * 5 + 2] - 0.03 * sr);
      } else {
        m.a = 1;
        start();
        hurry(m.until - g[3]);
      }
    }
    if (g[8] >= 0 && --g[1] <= 0) {
      const from = T[m.k * 5 + 1];
      const to = T[m.k * 5 + 2];
      if (g[8] === 0 && g[0] >= from) g[8] = 1;
      let at = g[0];
      const f = t.f0[clamp((at / t.hop) | 0, 0, t.f0.length - 1)];
      const vowel = g[8] === 1;
      let half = sr * 0.006;
      let step = half;
      let c = at;
      if (f > 0) g[6] = sr / f;
      if ((f > 0 || vowel) && g[6]) {
        const own = g[6];
        const mine = sr / own;
        if (m.c & 2 && (g[7] > 8 || g[3] < sr * 0.02)) g[7] = Math.round(Math.log2(t.mid / 261.626) - (i[1] + q[3] / 12));
        const want = m.c & 2 ? 261.626 * exp2(i[1] + q[3] / 12 + g[7]) : 261.626 * exp2(Math.round(Math.log2(mine / 261.626) * 12) / 12 + q[3] / 12);
        const goal = mine * Math.pow(want / mine, q[4]);
        g[2] = g[2] ? g[2] * Math.pow(goal / g[2], 1 - Math.exp(-step / (sr * (0.012 + 0.12 * q[6])))) : goal;
        step = sr / clamp(g[2] * (1 + 0.075 * m.e), 50, 900);
        half = Math.min(own, sr / 60);
        let top = 0;
        for (let j = Math.max(0, (at - own * 0.5) | 0), z = Math.min(n - 1, at + own * 0.5); j < z; j++)
          if (b[j] > top) {
            top = b[j];
            c = j;
          }
      }
      const size = Math.min(2000, half | 0);
      const loud = T[m.k * 5 + 3] * g[5] * (vowel || f > 0 ? Math.min(1.4, Math.sqrt(step / half)) : 1);
      if (at < n - 8)
        for (let j = -size; j < size; j++) {
          const p = (c + j) | 0;
          if (p >= 0 && p < n) buf[(m.ph + size + j) & 8191] += b[p] * (0.5 + 0.5 * Math.cos((Math.PI * j) / size)) * loud;
        }
      if (vowel) {
        // la voyelle avance vers les trois quarts de sa durée et y reste, en respirant un peu, le temps qu'il faut
        const u = Math.min(1, g[3] / Math.max(1, g[4]));
        const rest = from + (to - from) * (0.12 + 0.6 * u);
        // l'entrée se parcourt à sa vitesse : c'est elle qui dit la consonne
        g[0] = Math.max(from, Math.min(g[0] + step, rest + (to - from) * 0.06 * Math.sin(g[3] / (0.07 * sr))));
        // HOLD bas : la note se raccourcit
        if (u > 0.25 + 0.8 * q[5]) g[1] = 1e9;
      } else {
        g[0] += g[8] === 0 ? step * (m.haste || 1) : step;
        if (g[8] === 2 && g[0] > (t.tail ? Math.min(to + 0.45 * sr, m.k + 1 < N ? T[m.k * 5 + 5] : n) : to + 0.09 * sr)) g[8] = -1;
      }
      if (g[1] <= 0) g[1] += step;
      if (g[1] <= 0) g[1] = step;
    }
    // le vibrato : un sinus ; le tremolo le suit d'un quart de tour
    const deep = shake(m, g[3], q[8], sr);
    m.e = Math.sin(m.shk[0]) * deep;
    const x = buf[m.ph];
    buf[m.ph] = 0;
    m.ph = (m.ph + 1) & 8191;
    o[0] = x * (1 - 0.5 * deep * (0.5 + 0.5 * Math.sin(m.shk[0] - 1.2))) * q[7];
    // avant le premier mot : négatif, pour que les paroles attendent
    o[1] = m.k < 0 ? -0.1 : clamp(m.k / Math.max(1, N - 1), 0, 1);
  },
  robot(m, i, q, o, sr) {
    // VOIX : la phrase générée, dès qu'elle est prête, prend la place du robot en 30 ms ; sans elle, le robot chante
    const real = q[9] > 0.5 ? m.io.bank.get(`v${m.id}`) : null;
    if (real || m.real) {
      const r = m.real || (m.real = Object.assign(newModule(m.id, "chant", m.io), { near: 0 }));
      r.near = clamp(r.near + (real ? 1 : -1) / (0.03 * sr), 0, 1);
      if (real) r.take = real;
      r.c = m.c;
      r.hand = m.hand;
      r.q[2] = 0;
      r.q[3] = q[2];
      r.q[4] = 1;
      r.q[5] = q[4];
      r.q[6] = q[5];
      r.q[7] = q[7] * 4.5;
      r.q[8] = q[8];
      r.q[9] = 0;
      MODULAR.chant(r, i, r.q, r.o, sr);
      const [x, at] = r.o;
      if (r.near < 1) bot(m, i, q, o, sr);
      else o[0] = 0;
      o[0] = o[0] * (1 - r.near) + x * r.near;
      if (r.near > 0.5) o[1] = at;
      if (!real && r.near === 0) m.real = null;
      return;
    }
    bot(m, i, q, o, sr);
  },
  canto(m, i, q, o, sr) {
    // qui chante quand : on attend, une phrase part au premier temps d'un groupe de mesures, puis les instruments répondent
    if (!m.l) {
      // pas dans la mesure, mesure dans le groupe, groupe, depuis le dernier pas, durée d'un pas, impulsion, note tenue, chantés de suite, longueur de mesure
      m.l = Float64Array.from([-1, -1, 0, 0, sr / 8, 0, 0, 0, 16]);
      m.bars = [];
      m.sing = 0;
      m.gap = 0.3;
      m.since = 1e9;
    }
    const g = m.l;
    g[3]++;
    if (up(m, 1, i[1])) {
      if (g[0] >= 5) g[8] = g[0] + 1;
      g[0] = -1;
      const turn = Math.max(1, Math.round(q[2]));
      const lead = Math.max(0, Math.round(q[1]));
      g[1]++;
      const at = g[1] - lead;
      if (at >= 0 && at % turn === 0) {
        // jamais plus de deux phrases sans laisser la place
        m.sing = at === 0 || (g[7] < 2 && Math.random() < 0.72) ? 1 : 0;
        g[7] = m.sing ? g[7] + 1 : 0;
        m.bars = [];
      } else if (at < 0) m.sing = 0;
      m.first = at >= 0 && at % turn === 0;
      if (at >= 0 && !m.bars.length) {
        const set = SONGS[g[8] % 3 === 0 && g[8] % 16 ? 12 : 16];
        const list = set[clamp(Math.round(q[0]), 0, 3)];
        const any = (x) => x[(Math.random() * x.length) | 0];
        const one = any(list);
        // la reprise bouge d'un rien : une syllabe tombe, ou arrive un peu plus tôt
        const again = [...one];
        const k = again.findIndex((c, j) => j > 2 && c !== "." && Math.random() < 0.4 + 0.4 * q[3]);
        if (k > 0 && Math.random() < q[3] + 0.3) {
          const c = again[k];
          again[k] = ".";
          if (again[k - 1] === "." && Math.random() < 0.6) again[k - 1] = c;
        }
        m.bars = [one, any(list), again.join(""), any(CADENCE[set === SONGS[12] ? 12 : 16])];
      }
    }
    if (up(m, 0, i[0])) {
      if (g[3] > 0.01 * sr && g[3] < sr) g[4] = g[3];
      g[3] = 0;
      g[0]++;
      if (!(m.c & 32)) m.since++;
      // tempo très vif : la phrase s'étale sur deux mesures
      const wide = g[4] < 0.092 * sr ? 2 : 1;
      const line = (n) => {
        const turn = Math.max(1, Math.round(q[2]));
        const bar = Math.floor(n / g[8]);
        const x = m.bars[(((g[1] - Math.round(q[1])) % turn) + bar) % 4 >> (wide - 1)] || "................";
        const half = wide === 2 ? ((g[1] - Math.round(q[1]) + bar) & 1) * g[8] + (n % g[8]) : n % g[8];
        return wide === 2 ? (half & 1 ? "." : x[(half >> 1) % x.length]) : x[half % x.length];
      };
      if (m.bars.length) {
        const c = line(g[0]);
        const start = m.first && m.sing && g[0] < 3;
        if (!(m.c & 32) && ((c !== "." && m.since * g[4] >= 0.95 * q[4] * sr) || (g[0] === 0 && m.first && m.sing))) {
          g[6] = c === "." ? 0 : c.charCodeAt(0) - 97;
          g[5] = 0.012 * sr;
          let n = 1;
          while (n < 24 && (line(g[0] + n) === "." || n * g[4] < 0.95 * q[4] * sr)) n++;
          m.since = 0;
          m.gap = (n * g[4]) / sr;
        }
        if (!start) m.first = m.first && g[0] < 3;
        o[1] = start ? 1 : 0;
      } else o[1] = 0;
    }
    if (m.c & 32) {
      // un air est branché : la voix le chante, une syllabe par note, à sa hauteur
      m.since++;
      if (up(m, 2, i[5]) && m.sing && m.since >= 0.95 * q[4] * sr) {
        m.since = 0;
        g[5] = 0.012 * sr;
        // la syllabe tient jusqu'à la prochaine note chantée : celles qui viennent trop vite passent sans mot
        const line = m.io.line || "";
        let k = (m.io.pos || 0) + 1;
        while (k < line.length && (!/x/i.test(line[k]) || (k - m.io.pos) * m.io.step < 0.95 * q[4])) k++;
        m.gap = (k - (m.io.pos || 0)) * (m.io.step || 0.25);
      }
    }
    if (g[5] > 0) g[5]--;
    o[0] = g[5] > 0 ? 1 : 0;
    if (m.c & 64) {
      o[2] = i[6];
      // la deuxième voix : la note de l'accord au-dessus, à une tierce au moins
      let best = 9;
      for (let k = 2; k < 5; k++) {
        const v = i[k] + Math.ceil(i[6] + 0.2 - i[k]);
        if (v < best) best = v;
      }
      o[3] = best;
      o[4] = m.gap;
      return;
    }
    o[2] = i[2 + g[6]];
    // la deuxième voix : la note de l'accord juste au-dessus
    o[3] = g[6] === 2 ? i[2] + 1 : i[3 + g[6]];
    o[4] = m.gap;
  },
  story(m, i, q, o, sr) {
    // le récit du morceau : une montée, un sommet, une fin. Il parle aux autres par `io.tale` (niveau, accords, voix, tempo)
    const T = m.io.tale;
    if (!m.l) {
      // pas dans la mesure, mesure, pas par mesure, depuis le dernier pas, durée d'un pas, corps du roulement, éclat, sous-grave (force, phase), claque, filtres du souffle (deux), attente du coup suivant
      m.l = new Float64Array(16);
      m.l[0] = m.l[1] = -1;
      m.l[2] = 16;
      m.l[4] = sr / 8;
      m.b = 0;
      T.on = true;
    }
    const g = m.l;
    const kind = clamp(Math.round(q[0]), 0, 3);
    const per = Math.max(1, Math.round(q[2]));
    const total = Math.max(2, Math.round(q[1])) * per;
    const peak = clamp(Math.round(q[3]), 1, Math.round(q[1]) - 1) * per;
    const climb = Math.min(per, kind === 1 ? 4 : 8);
    g[3]++;
    if (up(m, 1, i[1])) {
      if (g[0] >= 5) g[2] = g[0] + 1;
      g[0] = -1;
      g[1]++;
      if (g[1] === peak) {
        // l'arrivée
        g[6] = [1, 0.9, 0.55, 0.3][kind];
        g[7] = [1, 0.35, 0.5, 0][kind];
      }
      if (g[1] === total && q[4] > 0.5) {
        g[6] = [0.9, 0.7, 0.4, 0.25][kind];
        g[7] = [0.9, 0.3, 0.4, 0][kind];
        T.last = 1;
      }
      if (g[1] === total + 2 && q[4] > 0.5) T.end = 1;
      if (g[1] === total + 4 && q[4] > 0.5) T.again = 1;
      if (g[1] >= total && q[4] <= 0.5) g[1] = 0;
    }
    if (up(m, 0, i[0])) {
      if (g[3] > 0.01 * sr && g[3] < sr) g[4] = g[3];
      g[3] = 0;
      g[0]++;
    }
    const bar = Math.max(0, g[1]) + clamp((g[0] + Math.min(1, g[3] / g[4])) / g[2], 0, 1);
    const last = g[1] >= total && q[4] > 0.5;
    const top = !last && g[1] >= peak && g[1] < peak + per;
    const r = !last && bar < peak && bar >= peak - climb ? (bar - peak + climb) / climb : 0;
    o[1] = r;
    o[2] = top ? 1 : 0;
    o[3] = last ? 1 : 0;
    T.rise = r;
    T.kind = kind;
    T.peak = o[2];
    // niveau : on garde de la réserve, le sommet la prend
    const left = (peak - bar) * g[2];
    const hole = r > 0 && ((kind === 0 && left < g[2] / 4) || (kind === 2 && left < g[2] / 2));
    const rest = g[1] < peak ? 0.84 : 0.9;
    T.level = last ? (bar - total < 1 ? 1 : 0.5 + 0.5 * Math.cos(Math.PI * clamp(bar - total - 1, 0, 1))) : hole ? 0 : top ? 1 : r > 0 ? (kind === 0 ? rest * (1 - 0.1 * r) : rest - 0.1 + 0.2 * r) : rest;
    // le grave s'en va pendant la montée électronique, et revient d'un coup
    T.cut = kind === 0 && r > 0 ? 20 * Math.pow(26, r) : 20;
    const close = total - bar;
    T.slow = q[4] > 0.5 && !last && close < 2 ? [0, 0.16, 0, 0.3][kind] * (1 - close / 2) ** 1.5 : last ? [0, 0.16, 0, 0.3][kind] : 0;
    // ce que le récit fait entendre lui-même
    let y = 0;
    const noise = Math.random() * 2 - 1;
    if (r > 0 && !hole) {
      if (kind === 0 || kind === 3) {
        // un souffle qui s'ouvre
        const f = kind === 0 ? 350 * Math.pow(16, r) : 700 * Math.pow(6, r);
        const c = Math.min(0.9, (TAU * f) / sr);
        g[10] += c * g[11];
        const h = noise - g[10] - 0.7 * g[11];
        g[11] += c * h;
        y += g[11] * r * r * (kind === 0 ? 0.13 : 0.07);
      }
      if (kind < 2 && (kind === 0 || r > 0.5)) {
        // le roulement se resserre : croches, doubles, triples
        const every = kind === 0 ? (r < 0.5 ? 2 : r < 0.8 ? 1 : 0.5) : r < 0.8 ? 1 : 0.5;
        if (--g[12] <= 0) {
          g[12] = every * g[4] * (1 + 0.03 * (Math.random() - 0.5));
          g[5] = (kind === 0 ? 0.25 + 0.75 * r : r * r) * (0.75 + 0.35 * Math.random());
          g[13] = 1;
        }
      } else g[12] = 0;
    }
    if (g[5] > 1e-4) {
      g[9] += (TAU * (kind === 0 ? 185 : 128) * (1 + 0.5 * g[13])) / sr;
      g[13] *= 1 - 60 / sr;
      g[14] += (noise - g[14]) * 0.35;
      y += g[5] * (Math.sin(g[9]) * (kind === 0 ? 0.1 : 0.2) + g[14] * (kind === 0 ? 0.16 : 0.08));
      g[5] *= 1 - (kind === 0 ? 26 : 17) / sr;
    }
    if (g[6] > 1e-4) {
      // la cymbale : du bruit sans grave, longue
      g[15] += (noise - g[15]) * 0.42;
      y += (noise - g[15]) * g[6] * 0.085;
      g[6] *= 1 - (kind === 3 ? 1.1 : 1.9) / sr;
    }
    if (g[7] > 1e-4) {
      g[8] += (TAU * (36 + 58 * g[7] ** 3)) / sr;
      y += Math.sin(g[8]) * g[7] * 0.34;
      g[7] *= 1 - 2.6 / sr;
    }
    o[0] = y;
  },
  score(m, i, q, o, sr) {
    if (!m.l) {
      // 0 pas, 1 mesure, 2 depuis le dernier pas, 3 durée d'un pas, 4 pas par mesure, 5-8 reste des notes (chant, réponse, accords, basse)
      // avant INTRO mesures, le thème se tait : basse à la tonique, accords posés ; il entre au début de sa phrase
      // 9 hauteur du chant, 10 rang de la note, 11 énergie, 12 but de l'énergie, 13 rang de la réponse, 14 coups de grosse caisse, 15 mesure d'avant
      m.l = new Float64Array(16);
      m.l[0] = m.l[1] = -1;
      m.l[3] = sr / 8;
      m.l[4] = 16;
      m.l[9] = NaN;
      m.out = new Float64Array(8);
      m.key2 = "";
    }
    const g = m.l;
    const O = m.out;
    g[2]++;
    const root = Math.round(q[1] + i[6] * 12);
    const bar = up(m, 1, i[1]);
    if (bar) {
      if (g[0] >= 7) g[4] = clamp(Math.round(g[0] + 1), 8, 32);
      g[0] = -1;
      g[1]++;
      g[10] = g[13] = 0;
      g[15] = g[14];
      g[14] = 0;
      const key = `${q[3]}/${q[0]}/${g[4]}`;
      if (key !== m.key2) {
        m.key2 = key;
        const style = clamp(Math.round(q[0]), 0, 4);
        const seed = Math.round(q[3]);
        // exposition, reprise brodée, un second air sur la même basse, puis la reprise
        const A = compose(seed, style, g[4]);
        m.sheets = [A, compose(seed, style, g[4], 1), { ...compose(seed + 7919, style, g[4]), bass: A.bass, stomp: A.stomp }, compose(seed, style, g[4], 1)];
      }
      m.sheet = m.sheets[wrap(Math.floor((g[1] - Math.round(q[6])) / 8), 4)];
    }
    const S = SCALES[Math.round(q[2])] || SCALES[0];
    // le degré de la gamme le plus proche, puis k degrés plus loin
    const walk = (p, k) => {
      const x = p - root;
      let best = 0;
      let bd = 1e9;
      const base = Math.floor(x / 12);
      for (let v = (base - 1) * S.length; v < (base + 2) * S.length; v++) {
        const e = Math.abs(S[wrap(v, S.length)] + 12 * Math.floor(v / S.length) - x);
        if (e < bd) {
          bd = e;
          best = v;
        }
      }
      best += k;
      return root + S[wrap(best, S.length)] + 12 * Math.floor(best / S.length);
    };
    // la note de l'accord la plus proche, dans le sens du geste s'il y en a un
    const settle = (p, way, only) => {
      let best = p;
      let bd = 1e9;
      for (let k = 2; k < (only ? 3 : 6); k++) {
        const c = (only ? i[5] : i[k]) * 12;
        for (let w = -3; w < 4; w++) {
          const v = Math.round(c) + 12 * w;
          const e = Math.abs(v - p) + (way && Math.sign(v - p) === -way ? 0.6 : 0);
          if (e < bd) {
            bd = e;
            best = v;
          }
        }
      }
      return best;
    };
    // l'accord change sur le temps, mais il lui faut un instant pour arriver jusqu'ici : on lit les notes 4 ms après le top
    const wait = Math.round(0.004 * sr);
    if (m.c & 128 && up(m, 2, i[7])) m.due2 = wait;
    const kick = m.due2 > 0 && --m.due2 === 0;
    if (kick) g[14]++;
    let low = 0;
    if (up(m, 0, i[0])) m.due = wait;
    if (m.due > 0 && --m.due === 0 && m.sheet) {
      if (g[2] > 0.01 * sr && g[2] < sr) g[3] = g[2];
      g[2] = 0;
      g[0]++;
      const at = g[0];
      const W = m.sheet;
      const tale = m.io.tale;
      if (tale.last) {
        // la fin : tout le monde tient la tonique
        if (at === 0 && !m.over) {
          m.over = 1;
          const p = Number.isNaN(g[9]) ? q[4] : g[9];
          const t = root + 12 * Math.round((p - root) / 12);
          O[1] = t / 12;
          O[3] = (settle(t - 5, -1) || t) / 12;
          O[6] = i[5];
          g[5] = g[6] = g[7] = g[8] = 2 * g[4] * g[3];
          m.edge = m.edge2 = m.edge3 = m.edge4 = 1;
        }
        g[12] = 0.3;
      }
      const early = g[1] < Math.round(q[6]);
      const n = wrap(g[1] - Math.round(q[6]), 8);
      const B = W.bars[n];
      const hold = (x, k) => {
        let z = 1;
        while (k + z < x.length && x[k + z] === "-") z++;
        return z;
      };
      const c = early || tale.last ? "." : B.rhythm[at];
      const center = q[4] + (tale.peak ? 4 : 0);
      if (c === "X" || c === "x") {
        const k = g[10]++;
        const len = hold(B.rhythm, at);
        const notes = B.steps.length;
        const fresh = Number.isNaN(g[9]);
        const span = q[5];
        // près des bords de l'ambitus, la ligne se retourne au lieu de sauter d'une octave
        let step = B.steps[k] || 0;
        if (!fresh && g[9] + step > center + span * 0.65 && step > 0) step = -Math.min(2, step);
        if (!fresh && g[9] + step < center - span * 0.55 && step < 0) step = Math.min(2, -step);
        // chaque motif repart de sa propre hauteur : on le reconnaît ; ailleurs on continue d'où l'on est
        const start = k === 0 && (n % 2 === 0 || fresh);
        let p = start ? walk(center, B.from) : walk(g[9], k === 0 && !step ? -1 : step);
        const held = len >= 4;
        const way = Math.sign(step);
        const goal = B.end ? settle(Math.min(fresh ? center : g[9], center + 4), -1, B.end === 2) : 0;
        if (B.end && k === notes - 1) p = goal;
        else if (B.end && k === notes - 2 && !held) p = walk(goal, g[9] > goal || fresh ? 1 : -1);
        else if (at === 0 || held || (c === "X" && at % 8 === 0)) {
          p = settle(p, way);
          // un appui qui retombe sur la même note : on va jusqu'à la note d'accord suivante
          if (!fresh && p === g[9] && way && !start) {
            const far = settle(p + 3 * way, way);
            if (Math.abs(far - p) < 6 && Math.sign(far - p) === way) p = far;
          }
        } else if (len > 2) {
          for (let z = 2; z < 5; z++) if (Math.abs(wrap(p - Math.round(i[z] * 12) + 6, 12) - 6) === 1) p = walk(p, way || -1);
        }
        if (!fresh && Math.abs(p - g[9]) > 9) p += p > g[9] ? -12 : 12;
        g[9] = p;
        O[1] = p / 12;
        g[5] = Math.max(0.05 * sr, (len - (len > 2 ? 0.18 : 0.3)) * g[3]);
        // pour qui dit des mots sur cet air : où l'on en est, et les notes qui viennent
        m.io.line = B.rhythm;
        m.io.pos = at;
        m.io.step = g[3] / sr;
        m.edge = 1;
      }
      if (!early && !tale.last && W.replies[n][at]) {
        const k = g[13]++;
        const head = W.bars[0].steps;
        let p = Number.isNaN(m.ans) || k === 0 || m.ans === undefined ? settle(center - 7, 0) : settle(walk(m.ans, head[k] || (k & 1 ? 1 : -1)), head[k] || 1);
        if (p > center - 1) p -= 12;
        m.ans = p;
        O[3] = p / 12;
        g[6] = 1.6 * g[3];
        m.edge2 = 1;
      } else if (!early && !tale.last && (tale.peak || (W.third && (n === 4 || n === 6))) && (c === "X" || (c === "x" && at % 4 === 0))) {
        // au sommet, la deuxième voix double à la tierce ou à la sixte, sur les appuis
        O[3] = settle(g[9] - 4, -1) / 12;
        if (O[3] * 12 > g[9] - 2.5) O[3] = settle(g[9] - 7, -1) / 12;
        g[6] = (hold(B.rhythm, at) - 0.2) * g[3];
        m.edge2 = 1;
      }
      const v = tale.last ? "." : early ? (at ? "." : "X") : W.comp[at];
      if (v === "X" || v === "x" || (!early && !tale.last && n === 7 && at === g[4] - 2)) {
        g[7] = (early ? g[4] - 1 : v === "." || v === "-" ? 1.5 : hold(W.comp, at) - 0.25) * g[3];
        m.edge3 = 1;
      }
      const w = tale.last || (early && W.bass[at] !== "r") ? "." : W.bass[at];
      if (w !== "." && w !== "-") {
        const r = Math.round(i[5] * 12);
        const fifth = walk(r + 7, 0);
        O[6] = (w === "f" && at ? fifth : w === "o" ? r + 12 : w === "a" ? walk(r, -1) : r) / 12;
        low = hold(W.bass, at) - 0.2;
        // les broderies laissent passer le chant : pas de quinte sous une attaque appuyée
        if (w !== "r" && c === "X" && at % 4) low = 0;
      }
      // l'énergie monte jusqu'au contraste, puis retombe
      if (!tale.last) g[12] = tale.peak ? 1.15 : early ? 0.15 + 0.35 * clamp((g[1] + at / g[4]) / q[6], 0, 1) : [0.4, 0.46, 0.55, 0.6, 0.78, 1, 0.8, 0.45][n];
    }
    // la basse frappe avec la grosse caisse, sauf quand celle-ci marque tous les temps
    if (kick && !low && !m.io.tale.last && m.sheet && m.sheet.stomp && g[15] < 4 && g[14] < 4) {
      O[6] = i[5];
      low = 1.7;
    }
    if (low) {
      g[8] = low * g[3];
      m.edge4 = 1;
    }
    // un souffle d'une milliseconde entre deux notes : chaque attaque repart
    const gate = (k, e) => {
      if (m[e]) {
        m[e] = 0;
        g[k] = Math.max(g[k], 0.03 * sr);
        m[`${e}z`] = Math.round(0.0015 * sr);
      }
      if (g[k] <= 0) return 0;
      g[k]--;
      return m[`${e}z`] > 0 ? (m[`${e}z`]--, 0) : 1;
    };
    O[0] = gate(5, "edge");
    O[2] = gate(6, "edge2");
    O[4] = gate(7, "edge3");
    O[5] = gate(8, "edge4");
    g[11] += (g[12] - g[11]) / (0.9 * sr);
    O[7] = g[11];
    for (let k = 0; k < 4; k++) o[k] = O[k];
  },
  play(m, i, q, o, sr) {
    // un instrument joué : la prise la plus proche en hauteur et en force, jamais deux fois de suite la même
    const t = m.io.bank.get(900000 + q[0]);
    if (!t) return (o[0] = o[1] = 0);
    const z = t.cuts;
    // attente, écart de hauteur, force, éclat, deux pôles, réglage du filtre, prochain réglage
    const g = m.l || (m.l = [0, 0, 0, 0, 0, 0, 0, 0]);
    // rien ne tient : chaque instrument accordé s'éteint de lui-même, au plus tard à son rythme (basse, guitare, claviers, vibraphone, saxophone)
    // une note forte sonne plus longtemps, et chacune a sa durée
    const fall = RING[q[0]] ? RING[q[0]] * (m.hand ? m.hand[4] * (0.55 + 0.6 * g[2]) : 1) : 9;
    // la hauteur arrive parfois un bloc après la frappe : une note accordée l'attend 3 ms
    if (up(m, 0, i[0])) g[0] = m.c & 2 ? BLOCK + 1 : 1;
    if (g[0] > 0 && --g[0] === 0) {
      const free = (Math.random() - 0.5) * q[4];
      if (m.hand && !(m.c & 4)) strike(m.hand);
      const force = clamp((m.c & 4 ? i[2] * (0.4 + 0.6 * q[3]) : m.hand ? q[3] + (m.hand[3] - 0.6) * 0.8 : q[3]) + free * 0.5, 0.05, 1);
      const pitch = m.c & 2 ? i[1] + q[1] / 12 : null;
      let best = 1e9;
      let k = 0;
      for (let j = 0; j < z.length; j += 4) {
        // plutôt une prise plus aiguë détendue qu'une plus grave tirée vers le haut
        const far = pitch === null ? 0 : (z[j + 2] - pitch) * 12;
        const cost = (far < 0 ? -far * 1.3 : far) + Math.abs(z[j + 3] - force) * 6 + (j === m.k && m.b ? 2.5 : 0) + Math.random() * 0.4;
        if (cost < best) {
          best = cost;
          k = j;
        }
      }
      m.k = k;
      m.w = z[k];
      m.n = z[k + 1];
      g[1] = pitch === null ? (q[1] + free * 0.5) / 12 : q[1] / 12 - z[k + 2] + (free * 0.1) / 12;
      m.a = 0.25 + 0.75 * Math.pow(force, 1.4) / Math.pow(Math.max(0.4, z[k + 3]), 0.7);
      g[2] = force;
      g[3] = 1;
      g[7] = 0;
      m.ph = 0;
      m.b = 1;
      m.d = m.e;
    }
    let y = 0;
    if (m.b && m.ph < m.n - 1) {
      const x = m.w + m.ph;
      const j = x | 0;
      y = (t.data[j] + (t.data[j + 1] - t.data[j]) * (x - j)) * m.a;
      // la hauteur suit le câble : une note liée ou glissée glisse vraiment
      m.ph += p2(m, 1, m.c & 2 ? i[1] + g[1] : g[1]);
      m.a *= 1 - coef(m, 0, Math.min(q[2] < 5.9 ? q[2] * 0.33 : 9, fall), sr);
    }
    // la note d'avant s'étouffe en 5 ms, comme sous la main
    m.d *= 1 - 200 / sr;
    m.e = y + m.d;
    // saturation douce, puis un passe-bas qui se ferme avec la note : la corde perd d'abord ses aigus
    const push = 1 + 4 * q[7];
    const x = Math.tanh(m.e * push + 0.12 * q[7]) - Math.tanh(0.12 * q[7]);
    if (--g[7] <= 0) {
      g[7] = 16;
      if (fall < 9) g[3] *= 1 - Math.min(0.5, 16 / (sr * fall * 1.5));
      g[6] = 1 - Math.exp((-TAU * Math.min(sr * 0.4, q[6] * (0.3 + 0.75 * Math.pow(g[2], 1.3)) * (0.25 + 0.75 * g[3]))) / sr);
    }
    g[4] += (x / Math.pow(push, 0.7) - g[4]) * g[6];
    g[5] += (g[4] - g[5]) * g[6];
    o[0] = g[5] * q[5];
    o[1] = g[2];
  },
  jeu(m, i, q, o, sr) {
    // les mains d'un musicien sur un instrument enregistré : le manche d'une guitare (six cordes, aller, retour, étouffés) ou un clavier à deux mains
    const t = m.io.bank.get(900000 + q[0]);
    if (!m.l) {
      // pas, mesure, pas par mesure, depuis le dernier pas, échantillons d'un pas, attente du geste, position de la main, milieu de la main droite
      m.l = Float64Array.from([-1, -1, 16, 0, sr / 8, 0, 0, 64, 0]);
      m.voice = Array.from({ length: 18 }, () => ({ on: 0, wait: 0, at: 0, end: 0, inc: 1, amp: 0, fall: 0, lp: 1, a: 0, b: 0, str: 0, damp: 0 }));
      m.neck = null;
      m.was = "";
    }
    const g = m.l;
    g[3]++;
    if (up(m, 1, i[1])) {
      if (g[0] >= 5) g[2] = g[0] + 1;
      g[0] = -1;
      g[1]++;
    }
    const G = GESTES[clamp(Math.round(q[1]), 0, GESTES.length - 1)];
    if (up(m, 0, i[0])) {
      if (g[3] > 0.01 * sr && g[3] < sr) g[4] = g[3];
      g[3] = 0;
      g[0]++;
      // l'accord arrive parfois un bloc après le temps : les doigts l'attendent 3 ms
      g[5] = BLOCK + 1;
    }
    if (!t || !t.cuts) return (o[0] = o[1] = 0);
    if (g[5] > 0 && --g[5] === 0 && (!(m.c & 4) || i[2] > 0.5)) {
      const T = m.io.tale;
      const luck = (k) => frac(Math.sin((q[2] + 1) * 78.233 + k * 12.9898) * 43758.5453);
      const notes = [3, 4, 5].filter((k) => m.c & (1 << k)).map((k) => Math.round(i[k] * 12) + 60);
      if (!notes.length) notes.push(60, 64, 67);
      const root = m.c & 64 ? Math.round(i[6] * 12) + 60 : Math.min(...notes);
      const name = `${notes.join()}/${root}`;
      const fresh = name !== m.was;
      if (fresh) {
        m.was = name;
        m.neck = G[0] ? keys(notes, root, g) : fret(notes, root, g);
      }
      const bar = Math.max(0, g[1]);
      const len = g[2];
      const list = len === 12 && G[3] ? G[3] : G[2];
      const at = Math.max(0, g[0]);
      const lines = list.split("|");
      const say = (line) => {
        let c = line[at % line.length];
        // la quatrième mesure respire autrement : un coup léger en plus ou en moins, le même à chaque retour
        const dice = luck(((bar % 8) + 1) * 31 + at);
        if (bar % 4 === 3 && at % 4 && at > len / 2 && dice < 0.3) c = G[0] ? (c === "." ? "c" : c) : c === "." ? "u" : c === "x" ? "U" : c;
        else if (bar % 2 && /[uxcti]/.test(c) && dice > 0.86) c = ".";
        return c;
      };
      const beat = at % 4 === 0 ? (at === 0 ? 1 : 0.86) : at % 2 === 0 ? 0.72 : 0.6;
      const force = clamp(q[3] * (beat + (luck(bar * 64 + at) - 0.5) * 0.24 * (0.4 + q[4])) * (1 + 0.12 * T.peak), 0.08, 1);
      const late = (Math.random() * 0.007 + (at % 2 ? 0.003 : 0)) * q[4] * sr;
      const play = (str, pitch, wait, f, fall, tone) => {
        const z = t.cuts;
        const want = (pitch - 60) / 12;
        let k = 0;
        for (let j = 0, best = 1e9; j < z.length; j += 4) {
          const far = (z[j + 2] - want) * 12;
          const cost = (far < 0 ? -far * 1.3 : far) + Math.abs(z[j + 3] - f) * 6 + Math.random() * 0.4;
          if (cost < best) (best = cost), (k = j);
        }
        let v = m.voice[0];
        for (const x of m.voice) {
          if (!x.on) {
            v = x;
            break;
          }
          if (x.amp < v.amp && !(x.wait > 0)) v = x;
        }
        v.on = 1;
        v.wait = Math.max(1, late + wait * sr);
        v.at = z[k];
        v.end = z[k] + z[k + 1] - 2;
        v.inc = exp2(want - z[k + 2] + ((Math.random() - 0.5) * 0.08 * q[4]) / 12);
        v.amp = (0.2 + 0.8 * Math.pow(f, 1.3)) / Math.pow(Math.max(0.4, z[k + 3]), 0.7);
        v.fall = 1 - Math.exp(-1 / (Math.max(0.005, fall) * sr));
        v.lp = 1 - Math.exp((-TAU * Math.min(sr * 0.4, tone * (0.35 + 0.8 * f))) / sr);
        v.a = v.b = v.damp = 0;
        v.str = str;
      };
      const hush = (time) => {
        for (const v of m.voice) if (v.on) v.wait > 0 ? (v.on = 0) : (v.damp = 1 - Math.exp(-1 / (time * sr)));
      };
      const ring = 0.25 + 2.6 * q[7];
      if (!G[0]) {
        // une guitare : la main gauche tient l'accord, la droite va et vient
        const N = m.neck;
        const c = say(lines[0]);
        const gap = G[1] * (1.25 - 0.5 * force);
        const row = (from, to, step, f, fall, tone) => {
          let n = 0;
          for (let s = from; s !== to + step; s += step) if (N[s] !== null) play(s, N[s], n++ * gap * (0.85 + 0.3 * Math.random()), f * (1 - 0.035 * n), fall, tone);
        };
        const low = N.findIndex((x) => x !== null);
        // l'accord change : les cordes quittées se taisent
        if (fresh && c !== ".") hush(0.03);
        if (c === "D") row(low, 5, 1, force, ring, q[6]);
        else if (c === "d") row(low, Math.min(5, low + 2), 1, force * 0.85, ring, q[6] * 0.8);
        else if (c === "U") row(5, Math.max(low, 2), -1, force * 0.78, ring * 0.8, q[6] * 1.25);
        else if (c === "u") row(5, Math.max(low, 3), -1, force * 0.55, ring * 0.7, q[6] * 1.1);
        else if (c === "x") hush(0.006), row(low, 5, 1, force * 0.75, 0.014, q[6] * 0.55);
        else if (c === "p") row(low, Math.min(5, low + 2), 1, force * 0.95, 0.075, q[6] * 0.3);
        else if (c === "B") play(low, N[low], 0, force * 0.95, ring * 1.2, q[6] * 0.7);
        else if (c === "b") {
          const s = N.findIndex((x, k) => x !== null && k > low);
          play(s < 0 ? low : s, N[s < 0 ? low : s], 0, force * 0.8, ring, q[6] * 0.7);
        } else if (c === "T") for (const s of [5, 4, 3]) N[s] !== null && play(s, N[s], 0.002 * (5 - s), force * 0.72, ring, q[6]);
        else if (c > "0" && c < "5") {
          const s = 6 - Number(c);
          if (N[s] !== null) play(s, N[s], 0, force * 0.7, ring, q[6]);
        } else if (c === "-") hush(0.02);
      } else {
        // un clavier : la gauche porte, la droite répond ; la pédale change avec l'accord
        const K = m.neck;
        const pedal = G[1];
        const held = pedal ? ring * 1.4 : Math.min(ring, (g[4] / sr) * 1.7);
        const left = say(lines[0]);
        const right = say(lines[1]);
        if (fresh && (left !== "." || right !== ".")) hush(0.05);
        const a = (n, f, wait = 0, len = held) => play(100 + n, n, wait, f, len, q[6] * (0.5 + 0.5 * f));
        const l = force * 0.72;
        if (left === "W") a(K.low - 12 < 28 ? K.low : K.low - 12, l, 0, ring * 2), a(K.low, l * 0.7, 0, ring * 2);
        else if (left === "O") a(K.low, l), a(K.low + 12, l * 0.75, 0.003);
        else if (left === "1") a(K.low, l);
        else if (left === "5") a(K.fifth, l * 0.85);
        else if (left === "3") a(K.tenth, l * 0.8);
        else if (left === "8") a(K.low + 12, l * 0.85);
        else if (left === "S") a(K.fifth + 12 > 62 ? K.fifth : K.fifth + 12, l * 0.7), a(K.tenth, l * 0.75, 0.004);
        else if (left === "-") for (const v of m.voice) if (v.on && v.str < 156) v.damp = 1 - Math.exp(-1 / (0.03 * sr));
        const H = K.hand;
        const top = H[H.length - 1];
        const f = force * 0.85;
        const spread = 0.003 + 0.006 * q[4];
        if (right === "C") {
          H.forEach((n, k) => a(n, f * (k === H.length - 1 ? 1.05 : 0.85), k * spread * Math.random()));
          if (force > 0.72 && H[0] + 12 < 84) a(H[0] + 12, f * 0.8, 0.004);
        } else if (right === "c") H.forEach((n, k) => a(n, f * 0.62 * (k === H.length - 1 ? 1.1 : 0.85), k * spread * Math.random()));
        else if (right === "r") H.forEach((n, k) => a(n, f * 0.8, k * 0.045));
        else if (right === "M") a(H[bar % H.length], f), a(H[bar % H.length] + 12, f * 0.95, 0.003);
        else if (right === "m") a(H[0], f * 0.8), a(H[Math.min(1, H.length - 1)], f * 0.8, 0.003);
        else if (right === "t") a(top, f * 0.75);
        else if (right === "i") a(H[Math.floor(H.length / 2)], f * 0.6);
        else if (right === "g") a(top - 1, f * 0.45, 0, 0.05), a(top, f * 0.9, 0.06);
        else if (right > "0" && right < "5") a(H[(Number(right) - 1) % H.length] + (Number(right) > H.length ? 12 : 0), f * 0.68);
        else if (right === "-") for (const v of m.voice) if (v.on && v.str >= 156) v.damp = 1 - Math.exp(-1 / (0.03 * sr));
      }
      m.d = force;
    }
    let y = 0;
    const b = t.data;
    for (let k = 0; k < 18; k++) {
      const v = m.voice[k];
      if (!v.on) continue;
      if (v.wait > 0) {
        if (--v.wait > 0) continue;
        // une corde, une touche : la note neuve fait taire l'ancienne
        for (const w of m.voice) if (w !== v && w.on && w.str === v.str && !(w.wait > 0)) w.damp = 1 - Math.exp(-1 / (0.005 * sr));
      }
      const j = v.at | 0;
      const x = (b[j] + (b[j + 1] - b[j]) * (v.at - j)) * v.amp;
      v.at += v.inc;
      v.amp *= 1 - v.fall - v.damp;
      if (v.at >= v.end || v.amp < 1e-4) v.on = 0;
      v.a += (x - v.a) * v.lp;
      v.b += (v.a - v.b) * v.lp;
      y += v.b;
    }
    o[0] = Math.tanh(y * 0.55) * q[5];
    o[1] = m.d;
  },
  choeur(m, i, q, o, sr) {
    // quatre pupitres de vrais chanteurs : chacun va à la note de l'accord la plus proche, à son heure
    const bank = [m.io.bank.get(950000), m.io.bank.get(950001)];
    if (!m.cho) {
      m.cho = PARTS.map(([b, who, , , pan]) => who.map((w, k) => Object.assign(new Singer(w), { bank: b, wait: 0, aim: 0, side: clamp(pan + (k - 1) * 0.28, -0.9, 0.9) })));
      // attente de l'accord, rang de l'accord, voyelle de départ, d'arrivée, avancée, prochain regard
      m.l = Float64Array.from([0, 0, 0, 0, 1, 0]);
      m.at = [49, 57, 64, 69];
      m.was = "";
    }
    o[0] = o[1] = o[2] = 0;
    if (!bank[0] || !bank[0].cuts || !bank[1] || !bank[1].cuts) return;
    const g = m.l;
    const on = !(m.c & 16) || i[4] > 0.5;
    const T = m.io.tale;
    if (--g[5] <= 0) {
      // trois cents fois par seconde, on regarde l'accord
      g[5] = Math.round(sr / 300);
      const notes = [0, 1, 2].filter((k) => m.c & (1 << k)).map((k) => Math.round(i[k] * 12) + 60);
      if (!notes.length) notes.push(60, 64, 67);
      const low = m.c & 8 ? Math.round(i[3] * 12) + 60 : Math.min(...notes);
      const name = `${notes.join()}/${low}`;
      if (name !== m.next) (m.next = name), (g[0] = 1);
      else if (g[0] && name !== m.was) {
        g[0] = 0;
        m.was = name;
        m.at = choir(notes, low, m.at);
        g[1]++;
        g[2] = g[3];
        const word = Math.round(q[0]);
        g[3] = [VA, VO, VU, VU, [VA, VO, VU, VO][g[1] & 3], [VU, VA][g[1] & 1]][word] ?? VA;
        g[4] = 0;
        m.cho.forEach((part, p) =>
          part.forEach((s, k) => {
            s.wait = (0.006 + Math.random() * 0.05 * (k ? 1 : 0.5)) * sr;
            s.aim = (m.at[p] - 60) / 12;
          }),
        );
      }
      const closed = Math.round(q[0]) === 3;
      m.open = mouth(closed ? 0.12 : 0.72 + 0.28 * q[3], sr);
      m.rise = 1 / (Math.max(0.03, q[2]) * sr);
      m.fall = 1 - Math.exp(-1 / (0.22 * sr));
      m.slide = 1 - Math.exp(-1 / (0.035 * sr));
    }
    g[4] = Math.min(1, g[4] + 1 / (0.16 * sr));
    const many = clamp(Math.round(q[1]), 1, 3);
    const full = on && m.was ? (0.55 + 0.45 * q[3]) * (1 + 0.25 * T.peak) : 0;
    const lvl = (q[5] * 1.3) / Math.sqrt(many);
    for (let p = 0; p < 4; p++)
      for (let k = 0; k < many; k++) {
        const s = m.cho[p][k];
        if (s.wait > 0 && --s.wait <= 0) {
          s.goal = s.aim;
          if (!(s.note > -9) || s.amp < 0.02) s.note = s.goal - 0.04 * Math.random();
        }
        if (!(s.note > -9)) continue;
        s.amp += full > s.amp ? Math.min(m.rise, full - s.amp) : (full - s.amp) * m.fall;
        s.note += (s.goal - s.note) * m.slide;
        s.a = g[2];
        s.b = g[3];
        s.mix = g[4] * g[4] * (3 - 2 * g[4]);
        s.open = m.open;
        s.beat += s.pace / sr;
        if (s.beat >= 1) (s.beat -= 1), (s.walk = s.walk * 0.7 + (Math.random() - 0.5) * 0.007);
        const y = s.sing(bank[s.bank], sr, s.note + s.walk + Math.sin(TAU * s.beat) * 0.0075 * q[4]) * (p === 0 ? 0.9 : p === 3 ? 0.85 : 0.75);
        o[0] += y * lvl;
        o[1] += y * (1 - s.side) * lvl;
        o[2] += y * (1 + s.side) * lvl;
      }
  },
  vocal(m, i, q, o, sr) {
    // une vraie voix vocalise : une syllabe par coup, liée, avec ses ports, son vibrato qui vient, sa bouche qui s'ouvre
    const who = clamp(Math.round(q[0]), 0, 9);
    const man = who > 4 ? 1 : 0;
    const t = m.io.bank.get(950000 + man);
    if (!m.solo || m.solo.id !== who) {
      m.solo = Object.assign(new Singer(who % 5), { id: who });
      // depuis le coup, durée prévue, octave de la voix, départ bouche, chante, notes dans la phrase, forme de syllabe, ouverture, souffle
      m.l = Float64Array.from([1e9, 0.4, 0, 0, 0, 0, 0, 1, 0]);
    }
    o[0] = 0;
    if (!t || !t.cuts) return;
    const s = m.solo;
    const g = m.l;
    g[0]++;
    const luck = Math.random;
    if (up(m, 0, i[0])) {
      // SING haut annonce une phrase : on reprend son souffle. Ce n'est pas une porte, la durée vient de LEN
      const first = s.amp < 0.05 || (m.c & 4 && i[2] > 0.5 && g[5] > 3);
      g[1] = m.c & 8 ? clamp(i[3], 0.06, 12) : 2;
      g[0] = 0;
      g[4] = 1;
      g[5] = first ? 0 : g[5] + 1;
      // l'octave où cette voix est chez elle, gardée le temps de la phrase
      const home = man ? -0.25 : 0.75;
      const want = (m.c & 2 ? i[1] : 0) + q[7] / 12;
      if (first || Math.abs(want + g[2] - home) > 0.95) g[2] = Math.round(home - want);
      const kind = Math.round(q[1]);
      // 0 bouche fermée puis voyelle (ma, no), 1 i vers voyelle (ya), 2 ou vers voyelle (wa), 3 voyelle nue
      const how = kind === 0 ? (first ? 3 : 4) : kind === 1 ? 0 : kind === 2 ? 1 : kind === 3 ? 2 : kind === 4 ? 4 : first ? [0, 2, 3][(luck() * 3) | 0] : [0, 1, 2, 4, 4, 4, 4][(luck() * 7) | 0];
      const to = kind === 4 ? VU : kind === 0 ? VA : [VA, VA, VO, VE, VO][(luck() * 5) | 0];
      const last = s.mix > 0.5 ? s.b : s.a;
      s.a = how === 1 ? VI : how === 2 ? VU : how === 3 ? to : last;
      s.b = to;
      s.mix = 0;
      g[6] = how;
      g[3] = first ? -(0.03 + 0.06 * luck()) : 0;
      if (!(s.note > -9) || first) s.note = want + g[2] + g[3];
    }
    const sec = g[0] / sr;
    if (sec > g[1] * 0.97 + 0.03) g[4] = 0;
    const goal = (m.c & 2 ? i[1] : 0) + q[7] / 12 + g[2];
    s.note += (goal - s.note) * coef(m, 0, (0.02 + 0.12 * q[2]) * (g[5] ? 1 : 1.4), sr);
    // la bouche : 0,1 s pour passer d'un son à l'autre ; les notes longues se referment un peu
    const shape = Math.min(1, sec / (g[6] === 0 ? 0.05 : 0.11));
    s.mix = shape * shape * (3 - 2 * shape);
    const shut = g[6] === 0 ? Math.min(1, sec / 0.06) : 1;
    g[7] += (((g[4] ? 0.35 + 0.65 * shut : 0.8) * (0.7 + 0.3 * q[6]) - g[7]) * 90) / sr;
    s.open = mouth(g[7], sr);
    const force = g[4] ? (g[6] === 0 ? 0.8 + 0.2 * shut : 1) : 0;
    s.amp += (force - s.amp) * coef(m, 1, g[4] ? (g[5] ? 0.018 : 0.045) : 0.07, sr);
    s.beat += (s.pace + 0.4) / sr;
    if (s.beat >= 1) (s.beat -= 1), (s.walk = s.walk * 0.6 + (luck() - 0.5) * 0.006);
    const vib = clamp((sec - 0.22) / 0.45, 0, 1) * q[3];
    const wave = Math.sin(TAU * s.beat);
    const y = s.sing(t, sr, s.note + s.walk + wave * 0.034 * vib);
    // l'air qui passe
    const n = luck() - 0.5;
    const air = n - g[8];
    g[8] += air * 0.35;
    o[0] = (y * (1 + 0.1 * wave * vib) + air * 0.03 * q[4] * s.amp * g[7]) * q[5] * 1.9;
    o[1] = s.amp;
  },
  cloud(m, i, q, o, sr) {
    const t = m.io.bank.get(q[0] * 1000 + q[1]);
    o[0] = o[1] = 0;
    if (!t) return;
    const b = t.data;
    const n = b.length;
    // huit grains au plus : place, avancée, pas, durée, côté
    const g = m.l || (m.l = Array.from({ length: 8 }, () => ({ at: 0, ph: 1, step: 1, dt: 0, side: 0.5 })));
    const rate = clamp(q[4] * p2(m, 0, i[2] * 3), 0.2, 200);
    const size = clamp(q[3], 0.005, 1);
    if (--m.n <= 0) {
      m.n = (sr / rate) * (0.6 + Math.random() * 0.8);
      const f = g[m.k];
      if (f.ph >= 1) {
        f.step = exp2(i[1] + q[6] / 12);
        f.dt = 1 / (size * (0.7 + Math.random() * 0.6) * sr);
        f.at = wrap(clamp(q[2] + i[0], 0, 1) + (Math.random() - 0.5) * q[5], 1) * Math.max(1, n - (f.step / f.dt) - 2);
        f.ph = 0;
        f.side = 0.15 + Math.random() * 0.7;
      }
      m.k = (m.k + 1) & 7;
    }
    const loud = 2.6 / Math.sqrt(Math.max(1, Math.min(8, rate * size)));
    for (let k = 0; k < 8; k++) {
      const f = g[k];
      if (f.ph >= 1) continue;
      const j = f.at | 0;
      if (j >= 0 && j + 1 < n) {
        const w = 4 * f.ph * (1 - f.ph);
        const y = (b[j] + (b[j + 1] - b[j]) * (f.at - j)) * w * w * loud;
        o[0] += y * (1 - f.side);
        o[1] += y * f.side;
      }
      f.at += f.step;
      f.ph += f.dt;
    }
  },
  scrat(m, i, q, o, sr) {
    // la tension tient le disque : le son avance et recule avec elle, et se tait quand elle s'arrête
    const t = m.io.bank.get(q[0] * 1000 + q[1]);
    if (!t) return (o[0] = 0);
    const alive = q[5] > 0.5 && m.c & 4;
    const b = t.data;
    const n = b.length;
    const k = coef(m, 0, q[4], sr);
    if (alive) {
      // la main travaille le premier mot d'une phrase, puis lâche le disque : la phrase entière part sur un premier temps
      const bar = m.c & 8 ? up(m, 2, i[3]) : false;
      if (m.free > 0) {
        m.free++;
        if (m.free > m.line[1] - m.line[0]) m.hush = 1;
        // après elle, le silence ; la main revient à la mesure suivante
        if (m.hush && (bar || !(m.c & 8))) {
          m.was = m.line[0];
          m.line = null;
          m.free = m.hush = m.a = m.d = m.e = 0;
          m.figs = [];
          m.fig = null;
        }
      } else if (m.line) {
        m.b++;
        if (bar && m.b > 0.25 * sr) m.bars++;
        if (m.bars >= m.need || m.idea !== m.sung) {
          m.free = 1;
          m.a = m.d = m.e = 0;
        }
      }
    }
    const turn = alive ? (m.free > 0 ? m.free : hand(m, i[2], q[3], sr) * q[3] * sr) : i[0] * q[3] * sr;
    m.a += (turn - m.a) * k;
    const was = m.d;
    m.d += (m.a - m.d) * k;
    const v = Math.abs(m.d - was);
    if (alive && !m.line && m.fig) {
      // chaque idée prend une autre phrase : le diamant se pose sur une attaque, pas sur un silence
      m.sung = m.idea;
      const mesure = (240 / (m.io.bpm || 120)) * sr;
      m.line = pickLine(t, sr, q[2], clamp(mesure * 2, 2.4 * sr, 6 * sr), m.was);
      m.st = Math.max(0, m.line[0] - 0.006 * sr);
      // au tempo vif, deux mesures de gestes ; sinon une ou deux
      m.need = mesure < 1.7 * sr || Math.random() < 0.4 ? 2 : 1;
      m.bars = m.b = 0;
      m.e = 0;
    }
    const x = (alive ? m.st || 0 : q[2] * n) + m.d;
    const open = (m.c & 2 ? hi(m, 1, i[1]) : 1) ? (!alive ? 1 : m.free > 0 ? clamp((m.line[1] - m.line[0] - m.free) / m.line[2], 0, 1) : m.hand2[8]) : 0;
    m.e += (open * Math.min(1, v * 5) - m.e) * coef(m, 1, 0.0015, sr);
    // au bout du son, le disque glisse dans le silence au lieu de sauter à l'autre bout
    o[0] = grain(m, b, x, v) * m.e * clamp(Math.min(x, n - x) / 240, 0, 1);
  },
  platin(m, i, q, o, sr) {
    // le son qui entre se grave en continu ; MAIN haute, la main tient le disque et MOVE le fait avancer et reculer
    const N = 262144;
    const b = buf(m, N);
    const held = hi(m, 0, i[2]);
    const wide = clamp(q[0], 0.02, 2) * sr;
    const alive = q[2] > 0.5 && m.c & 16;
    // le geste part du passage pris et recule d'abord : devant, il n'y a plus de son gravé
    const move = alive ? -2 * hand(m, i[4], q[0], sr) : i[1];
    if (held && !m.b) {
      // départ sur le passage le plus fort des deux dernières secondes : la main prend une frappe, pas un silence
      const span = Math.min(m.k, 2 * sr) | 0;
      let top = -1;
      m.n = m.w;
      for (let k = 64; k < span; k += 64) {
        const at = wrap(m.w - k, N) | 0;
        const v = Math.abs(b[at]) + Math.abs(b[(at + 21) % N]);
        if (v > top && k > wide * 0.5) {
          top = v;
          m.n = at;
        }
      }
      m.d = m.a = move * wide * 0.5;
    }
    m.b = held;
    if (!held) {
      b[m.w] = i[0];
      if (++m.w >= N) m.w = 0;
      if (m.k < N) m.k++;
    }
    const c = coef(m, 0, q[1], sr);
    m.a += (move * wide * 0.5 - m.a) * c;
    const was = m.d;
    m.d += (m.a - m.d) * c;
    const open = held && (m.c & 8 ? hi(m, 1, i[3]) : true) ? (alive ? m.hand2[8] : 1) : 0;
    m.e += (open * Math.min(1, Math.abs(m.d - was) * 4) - m.e) * coef(m, 1, 0.002, sr);
    if (m.e < 1e-5) return void (o[0] = 0);
    // jamais par-dessus la tête d'écriture : le plus ancien et le plus récent s'y touchent
    const back = wrap(m.w - m.n, N);
    o[0] = grain(m, b, wrap(m.n + m.d, N), Math.abs(m.d - was)) * m.e * clamp(Math.min(back - m.d, m.k - back + m.d) / 240, 0, 1);
  },
  grano(m, i, q, o, sr) {
    // le son qui entre s'écrit sur cinq secondes de bande ; jusqu'à vingt grains le relisent. GEL arrête l'écriture
    const N = 262144;
    const b = buf(m, N);
    const g = m.l || (m.l = Array.from({ length: 20 }, () => ({ at: 0, ph: 1, step: 1, dt: 0, side: 0.5, gain: 0 })));
    const r = m.c & 2 ? i[1] : i[0];
    const held = hi(m, 0, i[5]);
    if (!held) {
      b[m.w] = softClip(((i[0] + r) * 0.5 + m.a * q[8]) * 0.7) / 0.7;
      if (++m.w >= N) m.w = 0;
      if (m.k < N) m.k++;
    }
    const size = clamp(q[1], 0.005, 2);
    let start = false;
    if (m.c & 64) start = up(m, 1, i[6]);
    else if (--m.n <= 0) {
      m.n = (sr / clamp(q[2] * p2(m, 0, i[4] * 3), 0.2, 200)) * (0.7 + Math.random() * 0.6);
      start = true;
    }
    if (start) {
      const f = g.find((x) => x.ph >= 1);
      if (f) {
        const jump = Math.random() < q[6] ? [12, 7, -12, -5][(Math.random() * 4) | 0] : 0;
        const back = Math.random() < q[7];
        const step = exp2(i[3] + (q[5] + jump) / 12);
        const len = Math.min(size * (0.8 + Math.random() * 0.4) * sr, 100000 / step);
        // recul sous la tête d'écriture : assez pour qu'un grain rapide ne la rattrape pas, jamais plus que ce qui est écrit
        const least = back ? 2 : Math.max(2, len * (step - 1) + 2);
        const most = Math.max(least, m.k - (back ? len * (step + 1) : len) - 4);
        const x = clamp(q[0] + i[2] + (Math.random() - 0.5) * q[4], 0, 1);
        f.at = wrap(m.w - least - x * (most - least), N);
        f.step = back ? -step : step;
        f.dt = 1 / len;
        f.ph = 0;
        f.side = 0.5 + (Math.random() - 0.5) * q[10];
        f.gain = m.c & 64 ? 1.1 : 1.6 / Math.sqrt(Math.max(1, Math.min(20, q[2] * size)));
      }
    }
    const c = clamp(q[3], 0.01, 0.99);
    let yl = 0;
    let yr = 0;
    for (let k = 0; k < 20; k++) {
      const f = g[k];
      if (f.ph >= 1) continue;
      const w = f.ph < c ? f.ph / c : (1 - f.ph) / (1 - c);
      const j = f.at | 0;
      const y = (b[j] + (b[j + 1 < N ? j + 1 : 0] - b[j]) * (f.at - j)) * w * w * (3 - 2 * w) * f.gain;
      yl += y * (1 - f.side);
      yr += y * f.side;
      f.at += f.step;
      if (f.at >= N) f.at -= N;
      else if (f.at < 0) f.at += N;
      f.ph += f.dt;
    }
    // le retour perd son grave et un peu d'aigu à chaque tour : il s'use au lieu de gonfler
    m.d += (yl + yr - m.d) * 0.35;
    m.e += (m.d - m.e) * 0.012;
    m.a = m.d - m.e;
    o[0] = i[0] + (yl * 1.6 - i[0]) * q[9];
    o[1] = r + (yr * 1.6 - r) * q[9];
  },
  freeze(m, i, q, o, sr) {
    // porte haute : la dernière tranche tourne en boucle, bords adoucis
    const b = buf(m, 131072);
    const h = hi(m, 0, i[1]);
    const n = clamp((q[0] * sr) | 0, 64, 100000);
    if (h && !m.b) {
      m.n = 0;
      m.k = m.w;
    }
    m.b = h;
    if (!h) {
      b[m.w] = i[0];
      if (++m.w >= 131072) m.w = 0;
    }
    m.e += (h - m.e) * 0.01;
    let y = 0;
    if (m.e > 1e-4) {
      const x = Math.min(480, n >> 2);
      const j = m.n % n;
      y = readAt(b, m.k, n - j + 1) * Math.min(1, j / x, (n - j) / x);
      m.n++;
    }
    o[0] = i[0] * (1 - m.e) + y * m.e;
  },
  verb(m, i, q, o, sr) {
    if (!m.l) m.l = [1687, 1931, 2053, 2251, 3109, 3547, 3911, 4219].map((n) => ({ b: new Float32Array(sr < 40000 ? Math.round((n * sr) / 48000) : n), w: 0, a: 0 }));
    const g = 0.7 + 0.285 * q[0];
    const dp = 1 - q[1] * 0.85;
    const l = m.l;
    let s = 0;
    for (let k = 0; k < 8; k++) s += l[k].b[l[k].w];
    s *= 0.25;
    let L = 0;
    let R = 0;
    for (let k = 0; k < 8; k++) {
      const c = l[k];
      const y = c.b[c.w];
      if (k & 1) R += k & 2 ? -y : y;
      else L += k & 2 ? -y : y;
      c.a += (y - s - c.a) * dp;
      c.b[c.w] = i[0] * 0.5 + c.a * g;
      if (++c.w >= c.b.length) c.w = 0;
    }
    o[0] = i[0] * (1 - q[2]) + L * 0.5 * q[2];
    o[1] = i[0] * (1 - q[2]) + R * 0.5 * q[2];
  },
  op(m, i, q, o, sr) {
    const f = C4 * Math.round(q[0] * 2) * 0.5 * p2(m, 0, i[0]);
    m.ph += Math.min(0.45, f / sr);
    if (m.ph >= 1) m.ph -= 1;
    m.a = (m.a + o[0]) * 0.5;
    // plus la note est haute, moins on la module, comme sur les synthés FM : sinon l'aigu devient métallique
    const soft = f > 330 ? Math.pow(330 / f, 0.6) : 1;
    o[0] = Math.sin(TAU * (m.ph + i[1] * clamp(q[1] + i[2] * 2, 0, 1.4) * soft + m.a * clamp(q[2] + i[3], 0, 1) * 0.25 * soft));
  },
  modal(m, i, q, o, sr) {
    // un corps frappé : chaque mode est une résonance à deux pôles, un bref souffle les met en mouvement
    if (!m.l) {
      m.l = new Float64Array(36); // par mode : coefficient, amortissement, deux mémoires, force
      m.n = 0;
      m.a = 0;
    }
    const l = m.l;
    const M = BODIES[clamp(Math.round(q[0]), 0, 5)];
    const N = M[0].length;
    if (up(m, 0, i[0])) {
      m.n = m.e = Math.round(sr * (0.0004 + 0.0018 * (1 - q[2])));
      m.a = 1 / m.n;
      m.k = 0;
      // la frappe tombe un peu ailleurs à chaque fois
      m.d = clamp(q[3] + (Math.random() - 0.5) * 0.14, 0.02, 0.98);
      m.w = 1;
    }
    if (!(m.beat = ((m.beat || 0) + 1) & 15) || m.k === 0) {
      const f = C4 * p2(m, 0, i[1]);
      // un maillet mou touche longtemps et atteint mal l'aigu : on lui rend le volume de la fondamentale, pas son éclat
      const z = Math.PI * f * ((m.e || 48) / sr);
      const even = Math.min(5, 1 / Math.max(0.2, Math.abs(Math.sin(z) / z))) * Math.pow(f / 262, 0.25);
      for (let k = 0; k < N; k++) {
        const g = f * M[0][k];
        // l'aigu d'un corps s'éteint plus vite que son grave
        const t = q[1] * M[2][k] * Math.min(1.5, Math.pow(262 / f, 0.5));
        const r = g < sr * 0.42 ? Math.exp(-6.9 / (t * sr)) : 0;
        l[k * 5] = 2 * r * Math.cos((TAU * g) / sr);
        l[k * 5 + 1] = -r * r;
        l[k * 5 + 4] = r ? M[1][k] * Math.pow(0.35 + 0.65 * q[2], k) * (0.45 + 0.55 * Math.abs(Math.sin(Math.PI * (k + 1) * (m.d || 0.3)))) * Math.sin((TAU * g) / sr) * even : 0;
      }
    }
    m.k = 1;
    let x = i[2] * 0.06;
    if (m.n > 0) {
      m.n--;
      x += m.a * (0.75 + 0.5 * Math.random()) * 1.1;
    }
    let y = 0;
    for (let k = 0; k < N; k++) {
      const v = l[k * 5] * l[k * 5 + 2] + l[k * 5 + 1] * l[k * 5 + 3] + x * l[k * 5 + 4];
      l[k * 5 + 3] = l[k * 5 + 2];
      l[k * 5 + 2] = Math.abs(v) < 1e-12 ? 0 : v;
      y += v;
    }
    o[0] = softClip(y * 0.8);
  },
  reed(m, i, q, o, sr) {
    // un souffle entretenu dans un tuyau (ANCHE) ou un crin sur une corde (ARCHET) : le son naît du va-et-vient, il n'y a pas d'oscillateur
    const b = buf(m, 4096);
    const bow = q[0] > 0.5;
    const p = clamp(i[1], 0, 1);
    m.a += (p - m.a) * (p > m.a ? 60 / sr : 30 / sr);
    m.n = p > 0.05 ? m.n + 1 : 0;
    const vib = 1 + 0.06 * Math.sin((m.shk ? m.shk[0] : 0) || 0) * shake(m, m.n, q[3], sr);
    const f = C4 * p2(m, 0, i[0]) * vib;
    const noise = Math.random() * 2 - 1;
    const c = 0.3 + 0.6 * q[1];
    // le filtre de la boucle retarde un peu : on raccourcit le tuyau d'autant
    const late = (1 - c) / c;
    if (bow) {
      // l'archet coupe la corde en deux : vers le chevalet, vers le sillet
      if (!m.l) m.l = new Float32Array(4096);
      const all = clamp(sr / f - late + 0.5, 8, 4090);
      const near = readAt(m.l, m.w, Math.max(2, all * 0.13));
      const far = readAt(b, m.w, Math.max(2, all * 0.87));
      m.b += (near - m.b) * c;
      const bridge = -0.97 * m.b;
      const nut = -0.995 * far;
      const slide = m.a * (0.22 + 0.03 * noise * q[2]) - (bridge + nut);
      const grip = Math.min(1, Math.pow(Math.abs((slide + 0.001) * (4.6 - 2.4 * m.a)) + 0.75, -4));
      const push = m.a > 0.002 ? slide * grip : 0;
      b[m.w] = bridge + push;
      m.l[m.w] = nut + push;
      o[0] = Math.tanh(m.b * 3.2) * 0.8;
    } else {
      const y = readAt(b, m.w, clamp(sr / f / 2 - late + 0.25, 2, 4090));
      m.b += (y - m.b) * c;
      const mouth = m.a * (0.95 + 0.25 * noise * q[2]);
      const gap = -0.95 * m.b - mouth;
      const lips = clamp(0.7 - 0.4 * gap, -1, 1);
      const in_ = mouth + gap * lips;
      b[m.w] = in_;
      o[0] = Math.tanh(in_ * 1.2) * 0.8;
    }
    if (++m.w >= 4096) m.w = 0;
    // le continu n'a rien à faire dans le son
    m.d += (o[0] - m.d) * (120 / sr);
    o[0] -= m.d;
  },
  pulsar(m, i, q, o, sr) {
    // des bouffées dans chaque période : la hauteur vient de leur retour, le timbre de leur vitesse ; ils bougent séparément
    const f = C4 * p2(m, 0, i[0]);
    m.ph += Math.min(0.45, f / sr);
    if (m.ph >= 1) {
      m.ph -= 1;
      m.a = clamp(q[0] * exp2(i[1] * 2) * (1 + 0.012 * (Math.random() - 0.5)), f, sr * 0.2) / f;
      m.b = Math.max(1, Math.min(Math.round(q[1]), Math.floor(m.a)));
    }
    const x = m.ph * (m.a || 1);
    const k = x | 0;
    const v = k < (m.b || 1) ? Math.sin(Math.PI * (x - k)) ** 2 * Math.pow(q[2], k) : 0;
    m.d += (v - m.d) * Math.min(1, (f * 0.8) / sr);
    o[0] = (v - m.d) * 1.5;
  },
  phased(m, i, q, o, sr) {
    // une horloge tordue lit un sinus : il devient scie, carré ou résonance sans passer par un filtre
    const f = C4 * p2(m, 0, i[0]);
    m.ph += Math.min(0.45, f / sr);
    if (m.ph >= 1) m.ph -= 1;
    const x = m.ph;
    const d = clamp(q[1] + i[1], 0, 1) * Math.min(1, 2400 / f);
    const kind = Math.round(q[0]);
    if (kind === 2) {
      const r = 1 + d * 11;
      const w = 1 - x;
      o[0] = (1 - Math.cos(TAU * x * r)) * w - w * 0.9;
      o[0] = o[0] * 0.9 - 0.05;
    } else {
      const e = 0.5 - 0.46 * d;
      let t;
      if (kind === 1) t = x < 0.5 ? Math.min(0.5, (x * 0.5) / e) : 0.5 + Math.min(0.5, ((x - 0.5) * 0.5) / e);
      else t = x < e ? (x * 0.5) / e : 0.5 + ((x - e) * 0.5) / (1 - e);
      o[0] = -Math.cos(TAU * t);
    }
    m.d += (o[0] - m.d) * (60 / sr);
    o[0] = (o[0] - m.d) * 0.85;
  },
  table(m, i, q, o, sr) {
    // le timbre glisse d'un dessin au suivant : POS le promène
    const T = tables();
    const f = C4 * p2(m, 0, i[0]);
    m.ph += Math.min(0.45, f / sr);
    if (m.ph >= 1) m.ph -= 1;
    const at = clamp(q[0] + i[1], 0, 1) * (T.length - 1.001);
    m.a += (at - m.a) * (200 / sr);
    const k = m.a | 0;
    const u = m.a - k;
    const rich = f < 700 ? 0 : f < 1400 ? 1 : f < 2800 ? 2 : 3;
    const x = m.ph * 1024;
    const j = x | 0;
    const z = x - j;
    const a = T[k][rich];
    const b = T[k + 1][rich];
    o[0] = ((a[j] + (a[j + 1] - a[j]) * z) * (1 - u) + (b[j] + (b[j + 1] - b[j]) * z) * u) * 0.9;
  },
  harm(m, i, q, o, sr) {
    const f = C4 * p2(m, 0, i[0]);
    m.ph += Math.min(0.45, f / sr);
    if (m.ph >= 1) m.ph -= 1;
    // sin(nx) de proche en proche : deux fonctions trigonométriques au lieu de huit
    const x = TAU * m.ph;
    const c = 2 * Math.cos(x);
    let a = 0;
    let b = Math.sin(x);
    let s = 0;
    let t = 0.5;
    for (let k = 0; k < 8; k++) {
      t += q[k];
      if (f * (k + 1) < sr * 0.45) s += q[k] * b;
      const n = c * b - a;
      a = b;
      b = n;
    }
    o[0] = (s / t) * 1.4;
  },
  chaos(m, i, q, o, sr) {
    if (!m.l) m.l = [0.1, 0, 20];
    const l = m.l;
    const h = Math.min(0.012, (q[0] * p2(m, 0, i[0] * 4)) / sr);
    const x = l[0] + h * 10 * (l[1] - l[0]);
    const y = l[1] + h * (l[0] * (28 - l[2]) - l[1]);
    l[2] = clamp(l[2] + h * (l[0] * l[1] - 2.667 * l[2]), 0, 60);
    l[0] = clamp(x, -30, 30);
    l[1] = clamp(y, -40, 40);
    o[0] = l[0] / 20;
    o[1] = l[1] / 27;
    o[2] = l[2] / 25 - 1;
  },
  quad(m, i, q, o, sr) {
    if (up(m, 0, i[1])) m.ph = 0;
    m.ph += Math.min(0.45, (q[0] * p2(m, 0, i[0] * 4)) / sr);
    if (m.ph >= 1) m.ph -= 1;
    o[0] = Math.sin(TAU * m.ph);
    o[1] = Math.cos(TAU * m.ph);
    o[2] = -o[0];
    o[3] = -o[1];
  },
  slfo(m, i, q, o) {
    // phase calée sur l'horloge reçue : q[0] tops par cycle
    m.b++;
    if (up(m, 1, i[1])) m.a = -1;
    if (up(m, 0, i[0])) {
      if (m.n) m.d = m.b;
      m.n = 1;
      m.b = 0;
      m.a++;
    }
    const n = Math.round(q[0]);
    const x = (m.a < 0 ? 0 : m.a % n) + (m.d > 0 ? Math.min(0.9999, m.b / m.d) : 0);
    shapes(o, x / n, 0, 0.5);
  },
  rnd(m, i, q, o, sr) {
    m.ph += Math.min(0.45, (q[0] * p2(m, 0, i[0] * 4)) / sr);
    if (m.ph >= 1) {
      m.ph -= 1;
      m.a = m.b;
      m.b = Math.random() * 2 - 1;
    }
    o[0] = m.a + (m.b - m.a) * m.ph * m.ph * (3 - 2 * m.ph);
    o[1] = m.b;
  },
  ar(m, i, q, o, sr) {
    const g = hi(m, 0, i[0]);
    m.e += (g - m.e) * (g ? coef(m, 0, q[0] / 4, sr) : coef(m, 1, q[1] / 4, sr));
    if (m.e < 1e-6) m.e = 0;
    o[0] = m.e;
  },
  ahd(m, i, q, o, sr) {
    if (up(m, 0, i[0])) {
      m.b = 1;
      m.n = 0;
    }
    if (m.b === 1) {
      m.e += 1 / (q[0] * sr);
      if (m.e >= 1) {
        m.e = 1;
        m.b = 2;
      }
    } else if (m.b === 2) {
      if (++m.n > q[1] * sr) m.b = 3;
    } else if (m.b === 3) {
      m.e -= m.e * coef(m, 0, q[2] / 5, sr);
      if (m.e < 1e-5) m.e = m.b = 0;
    }
    o[0] = m.e;
  },
  func(m, i, q, o, sr) {
    if (up(m, 0, i[0]) || (q[2] > 0.5 && m.b === 0)) m.b = 1;
    const k = p2(m, 0, -i[1] * 3);
    if (m.b === 1) {
      m.e += 1 / (Math.max(0.0005, q[0] * k) * sr);
      if (m.e >= 1) {
        m.e = 1;
        m.b = 2;
      }
    } else if (m.b === 2) {
      m.e -= 1 / (Math.max(0.0005, q[1] * k) * sr);
      if (m.e <= 0) {
        m.e = 0;
        m.b = 0;
        m.n = pulse(sr);
      }
    }
    // courbe : 0 ligne droite, 1 exponentielle
    o[0] = m.e * (1 - q[3] + q[3] * m.e * m.e);
    o[1] = m.n > 0 ? (m.n--, 1) : 0;
  },
  vcae(m, i, q, o) {
    const c = clamp(q[0] + i[1], 0, 1);
    o[0] = c < 0.001 ? 0 : i[0] * p2(m, 0, (c - 1) * 8) * Math.min(1, c * 20);
  },
  tube(m, i, q, o) {
    const x = i[0] * q[0] * (m.c & 2 ? clamp(i[1], 0, 2) : 1) + clamp(q[1] + i[2], -1, 1) * 0.6;
    o[0] = softClip(x) - softClip(clamp(q[1] + i[2], -1, 1) * 0.6);
  },
  lpg(m, i, q, o, sr) {
    const c = clamp(i[1] + q[0], 0, 1);
    m.e += (c - m.e) * (c > m.e ? coef(m, 0, 0.002, sr) : coef(m, 1, q[1] * (1.2 - m.e), sr));
    const g = clamp((TAU * (20 + 12000 * m.e * m.e)) / sr, 0, 0.9);
    m.a += (i[0] - m.a) * g;
    m.b += (m.a - m.b) * g;
    o[0] = m.b * Math.min(1, m.e * 1.4);
  },
  ride(m, i, q, o, sr) {
    // la main sur les tranches : chaque son revient lentement vers son volume voulu, mesuré seulement quand il joue
    if (!m.l) m.l = new Float64Array(25).map((_, k) => (k % 5 === 4 ? 1 : 0));
    const v = m.l; // par entrée : énergie des 50 dernières ms, sommet, moyenne quand ça joue, temps joué, gain
    for (let k = 0; k < 5; k++) {
      const x = i[k];
      const z = k * 5;
      v[z] += (x * x - v[z]) * 0.0004;
      o[k] = x * v[z + 4];
    }
    if (++m.n & 63) return;
    m.n = 0;
    const dt = 64 / sr;
    for (let k = 0; k < 5; k++) {
      const z = k * 5;
      const e = v[z];
      v[z + 1] = Math.max(e, v[z + 1] * (1 - dt / 12));
      if (e < 1e-6 || e < v[z + 1] * 0.06) continue;
      v[z + 3] += dt;
      // prompt au début, posé ensuite
      const c = Math.min(1, dt / Math.min(q[6], Math.max(0.15, v[z + 3])));
      v[z + 2] += (e - v[z + 2]) * c;
      // deux décibels de jeu : les nuances du morceau restent
      const gap = q[k] - 10 * Math.log10(v[z + 2] + 1e-12);
      const want = clamp(gap - clamp(gap, -2, 2), -q[5], q[5]);
      v[z + 4] += (Math.pow(10, want / 20) - v[z + 4]) * Math.min(1, dt / Math.min(0.5, 0.1 + v[z + 3] * 0.1));
    }
  },
  lev(m, i, q, o, sr) {
    const x = Math.abs(m.c & 2 ? i[1] : i[0]);
    m.e += (x - m.e) * (x > m.e ? coef(m, 0, 0.004, sr) : coef(m, 1, q[1], sr));
    const t = q[0];
    if (!(++m.beat & 3)) m.d = m.e > t ? Math.pow(t / m.e, 0.85) : 1;
    o[0] = i[0] * m.d * q[2];
  },
  ladder(m, i, q, o, sr) {
    if (!m.l) {
      m.l = new Float64Array(4);
      m.beat = 3;
    }
    if (!m.calm || !(++m.beat & 3)) m.ky[1] = 1 - exp2((1.4426950408889634 * (-TAU * clamp(q[0] * p2(m, 0, i[1] * q[2] * 6 + i[2]), 10, sr * 0.3))) / sr);
    const g = m.ky[1];
    const l = m.l;
    const res = clamp(q[1] + i[3], 0, 1);
    let x = softClip(i[0] * (1 + res) - res * 4.3 * l[3]);
    for (let k = 0; k < 4; k++) {
      l[k] += (x - l[k]) * g;
      x = l[k];
    }
    if (m.c & 8) {
      // résonance commandée : le grave qu'elle creuse est rendu
      const f = ((1 + q[1]) * (1 + 4.3 * res)) / ((1 + 4.3 * q[1]) * (1 + res));
      o[0] = l[3] * 1.5 * f;
      o[1] = l[2] * 1.4 * f;
      o[2] = l[1] * 1.2 * f;
      o[3] = (l[1] - l[3]) * 2;
      return;
    }
    o[0] = l[3] * 1.5;
    o[1] = l[2] * 1.4;
    o[2] = l[1] * 1.2;
    o[3] = (l[1] - l[3]) * 2;
  },
  acid(m, i, q, o, sr) {
    const g = 1 - exp2(1.4426950408889634 * (-TAU * clamp(q[0] * p2(m, 0, i[1] * q[2] * 6), 10, sr * 0.25)) / sr);
    if (!m.l) m.l = new Float64Array(4);
    const l = m.l;
    // résonance prise après un passe-haut : la basse reste, le sommet crie
    m.a += (l[2] - m.a) * 0.012;
    let x = softClip(i[0] * 1.5 - q[1] * 7.4 * (l[2] - m.a));
    for (let k = 0; k < 3; k++) {
      l[k] += (x - l[k]) * g;
      x = softClip(l[k]);
    }
    o[0] = softClip(l[2] * 2.2);
  },
  sallen(m, i, q, o, sr) {
    const g = 1 - exp2(1.4426950408889634 * (-TAU * clamp(q[0] * p2(m, 0, i[1] * q[2] * 6), 10, sr * 0.25)) / sr);
    const f = clamp((m.b - m.d) * q[1] * 2.6, -0.8, 0.8);
    m.d += (m.b - m.d) * g;
    m.a += (i[0] + f - m.a) * g;
    m.b += (m.a - m.b) * g;
    o[0] = m.b * 1.3;
    o[1] = i[0] + f - m.a;
  },
  vowel(m, i, q, o, sr) {
    if (!m.l) m.l = new Float64Array(9);
    const x = clamp(q[0] + i[1] * 2, 0, 3.999);
    const v = x | 0;
    const t = x - v;
    let s = 0;
    for (let k = 0; k < 3; k++) {
      const f = VOWELS[v][k] + (VOWELS[v + 1][k] - VOWELS[v][k]) * t;
      const g = (Math.PI * f) / sr;
      const r = 0.09 - k * 0.015;
      const h = (i[0] - (r + g) * m.l[k] - m.l[k + 3]) / (1 + g * (g + r));
      const b = g * h + m.l[k];
      m.l[k] = g * h + b;
      const l = g * b + m.l[k + 3];
      m.l[k + 3] = g * b + l;
      s += b * r * (3 - k);
    }
    o[0] = s;
  },
  bands(m, i, q, o, sr) {
    let x = i[0];
    let s = 0;
    if (!m.l) m.l = new Float64Array(6);
    for (let k = 0; k < 3; k++) {
      const g = 1 - exp2(1.4426950408889634 * (-TAU * BANDS[k]) / sr);
      m.l[k] += (x - m.l[k]) * g;
      m.l[k + 3] += (m.l[k] - m.l[k + 3]) * g;
      s += m.l[k + 3] * q[k];
      x -= m.l[k + 3];
    }
    o[0] = s + x * q[3];
  },
  // le mélange est mesuré sur plusieurs secondes : la correction glisse, ne pompe pas, et garde le même volume
  equal(m, i, q, o, sr) {
    if (!m.l) {
      m.l = {
        low: new Float64Array(20),
        cut: Float64Array.from(BALANCE, (f) => 1 - Math.exp((-TAU * f) / sr)),
        gain: new Float64Array(6).fill(1),
        aim: new Float64Array(6).fill(1),
        // énergies du moment puis moyennes : six bandes, le son entré, le son corrigé
        now: new Float64Array(8),
        mean: new Float64Array(8),
        level: 1,
        count: 0,
        age: 0,
      };
    }
    const e = m.l;
    const { low, cut, gain, aim, now, mean } = e;
    const two = m.c & 2 ? 2 : 1;
    for (let c = 0; c < two; c++) {
      let x = i[c];
      let s = 0;
      for (let b = 0; b < 5; b++) {
        const j = c * 10 + b;
        low[j] += (x - low[j]) * cut[b];
        low[j + 5] += (low[j] - low[j + 5]) * cut[b];
        const y = low[j + 5];
        s += y * gain[b];
        now[b] += y * y;
        x -= y;
      }
      s += x * gain[5];
      now[5] += x * x;
      now[6] += i[c] * i[c];
      now[7] += s * s;
      o[c] = s * e.level;
    }
    if (two === 1) o[1] = o[0];
    if (++e.count < 1024) return;
    // une fois tous les 1024 pas : mesure, puis visée ; les gains y vont en une seconde environ
    e.count = 0;
    const step = 1 - Math.exp(-1024 / sr);
    // presque un silence : rien à apprendre, la correction reste où elle est
    if (now[6] > 1024 * two * 1e-6) {
      const r = Math.max(1 / ++e.age, 1024 / (q[1] * sr));
      for (let b = 0; b < 8; b++) mean[b] += (now[b] - mean[b]) * r;
      const all = mean[0] + mean[1] + mean[2] + mean[3] + mean[4] + mean[5];
      // le grave se baisse autant qu'il faut, mais ne se remonte qu'à peine
      for (let b = 0; b < 6; b++) aim[b] = Math.pow(10, clamp((BALANCE_DB[b] - 10 * Math.log10(mean[b] / all + 1e-9)) * q[0], -q[2], b < 2 ? q[2] / 4 : q[2]) / 20);
      e.level += (Math.sqrt(mean[6] / mean[7]) - e.level) * step;
    }
    for (let b = 0; b < 6; b++) gain[b] += (aim[b] - gain[b]) * step;
    now.fill(0);
  },
  phaser(m, i, q, o, sr) {
    if (!m.l) m.l = new Float64Array(6);
    const t = Math.tan(Math.PI * clamp((q[0] * p2(m, 0, i[1] * 2)) / sr, 0.0005, 0.4));
    const a = (t - 1) / (t + 1);
    let x = i[0] + m.a * q[1] * 0.92;
    for (let k = 0; k < 6; k++) {
      const y = a * x + m.l[k];
      m.l[k] = x - a * y;
      x = y;
    }
    m.a = softClip(x);
    o[0] = (i[0] + x) * 0.6;
  },
  tfold(m, i, q, o, sr) {
    const d = stray(m, sr);
    const x = (i[0] * (q[0] * (1 + 0.16 * d) + i[1] * 4) + q[1] + 0.09 * d) * 0.25 + 0.25;
    const y = steady(m, 1 - 4 * Math.abs(frac(x + i[2] * 0.25) - 0.5));
    o[0] = m.c & 4 ? even(m, 1 - 4 * Math.abs(frac(x) - 0.5), y) : y;
  },
  wrap(m, i, q, o) {
    const x = (i[0] * (q[0] + i[1] * 4) + 1) * 0.5;
    const y = steady(m, frac(x + i[2] * 0.5) * 2 - 1);
    o[0] = m.c & 4 ? even(m, frac(x) * 2 - 1, y) : y;
  },
  cheby(m, i, q, o) {
    const x = clamp(i[0], -1, 1);
    let a = 1;
    let b = x;
    let s = x * q[0];
    for (let k = 1; k < 5; k++) {
      const c = 2 * x * b - a;
      a = b;
      b = c;
      s += c * q[k];
    }
    o[0] = softClip(s);
  },
  curve(m, i, q, o) {
    const x = clamp(i[0], -1, 1);
    const a = Math.abs(x);
    const y = Math.pow(a, p2(m, 0, -q[0] * 3));
    o[0] = x < 0 ? -y : y;
  },
  diode(m, i, q, o) {
    const x = i[0] * q[0];
    o[0] = m.c & 2 ? even(m, crush(x, q[1]), crush(x * p2(m, 0, clamp(i[1], -2, 2) * 3), q[1])) : crush(x, q[1]);
  },
  bits(m, i, q, o) {
    const n = p2(m, 0, q[0] - 1);
    o[0] = Math.round(clamp(i[0], -1, 1) * n) / n;
  },
  xmod(m, i, q, o) {
    // comparaison bit à bit des deux signaux, sur 8 bits
    const a = ((clamp(i[0], -1, 1) + 1) * 127.5) | 0;
    const b = ((clamp(i[1], -1, 1) + 1) * 127.5) | 0;
    o[0] = (a ^ b) / 127.5 - 1;
    o[1] = (a & b) / 127.5 - 1;
    o[2] = (a | b) / 127.5 - 1;
  },
  chorus(m, i, q, o, sr) {
    const b = buf(m, 8192);
    m.ph += q[0] / sr;
    if (m.ph >= 1) m.ph -= 1;
    b[m.w] = i[0];
    const s = Math.sin(TAU * m.ph) * q[1] * 0.004 * sr;
    const c = Math.cos(TAU * m.ph) * q[1] * 0.004 * sr;
    const t = 0.009 * sr;
    o[0] = (i[0] + readAt(b, m.w, t + s)) * 0.7;
    o[1] = (i[0] + readAt(b, m.w, t + c)) * 0.7;
    if (++m.w >= 8192) m.w = 0;
  },
  pitch(m, i, q, o, sr) {
    const b = buf(m, 16384);
    const r = p2(m, 0, q[0] / 12 + i[1]);
    const n = q[1] * 0.001 * sr;
    m.ph += (1 - r) / n;
    m.ph -= Math.floor(m.ph);
    b[m.w] = i[0];
    const e = (m.ph + 0.5) % 1;
    const g = Math.sin(Math.PI * m.ph);
    o[0] = readAt(b, m.w, 2 + m.ph * n) * g * g + readAt(b, m.w, 2 + e * n) * (1 - g * g);
    if (++m.w >= 16384) m.w = 0;
  },
  fshift(m, i, q, o, sr) {
    // deux chaînes de passe-tout en quadrature, puis multiplication par une porteuse complexe
    if (!m.l) m.l = new Float64Array(32);
    const l = m.l;
    const run = (c, x, s) => {
      for (let k = 0; k < 4; k++) {
        const j = s + k * 4;
        const y = c[k] * c[k] * (x + l[j + 3]) - l[j + 1];
        l[j + 1] = l[j];
        l[j] = x;
        l[j + 3] = l[j + 2];
        l[j + 2] = y;
        x = y;
      }
      return x;
    };
    const re = m.a;
    m.a = run(HILB_A, i[0], 0);
    const im = run(HILB_B, i[0], 16);
    m.ph += (q[0] + i[1] * 500) / sr;
    m.ph -= Math.floor(m.ph);
    const c = Math.cos(TAU * m.ph);
    const s = Math.sin(TAU * m.ph);
    o[0] = re * c - im * s;
    o[1] = re * c + im * s;
  },
  img(m, i, q, o) {
    // entrées de tension d'un module d'image : moyenne entre deux envois (voir sendCv)
    const l = m.l || (m.l = new Float64Array(5));
    for (let k = 0; k < 4; k++) l[k] += i[k];
    l[4]++;
    o[0] = i[0];
  },
  luma(m, i, q, o) {
    // valeurs mesurées sur l'image, reçues par "sense" et lissées
    for (let k = 0; k < 4; k++) o[k] = q[k];
  },
  // --- monde extérieur : MIDI et entrées audio (potards lus dans m.p : sans lissage) ---
  ain(m, i, q, o) {
    const c = m.io.in;
    const k = m.k++;
    const n = Math.round(m.p[1]) * 2;
    const l = c && c[n];
    const r = c && (c[n + 1] || (n ? null : l));
    o[0] = l ? l[k] * q[0] : 0;
    o[1] = r ? r[k] * q[0] : 0;
  },
  nin(m, i, q, o) {
    // m.a hauteur, m.b porte, m.d vélocité, m.n impulsion : posés par noteIn
    o[0] = m.a;
    o[1] = m.b;
    o[2] = m.d;
    o[3] = m.n > 0 ? (m.n--, 1) : 0;
  },
  cin(m, i, q, o, sr) {
    m.b += (m.a - m.b) * coef(m, 0, 0.004, sr);
    o[0] = m.b;
  },
  bin(m, i, q, o, sr) {
    const c = coef(m, 0, 0.004, sr);
    const l = m.l || (m.l = [0, 0, 0]);
    for (let k = 0; k < 3; k++) o[k] += (l[k] - o[k]) * c;
  },
  kin(m, i, q, o, sr) {
    const L = m.io.link;
    const x = L.ph + m.k++ * L.step;
    const h = L.run && x >= 0;
    o[0] = h && x % 1 < 0.5 ? 1 : 0;
    o[1] = h && (x * 4) % 1 < 0.5 ? 1 : 0;
    o[2] = h ? 1 : 0;
    if (m.a !== L.starts) {
      m.a = L.starts;
      m.n = pulse(sr);
    }
    o[3] = m.n > 0 ? (m.n--, 1) : 0;
  },
  nout(m, i, q, o, sr) {
    // m.a note tenue + 1 (0 = aucune), m.n attente avant lecture : la hauteur arrive parfois juste après la porte
    const gate = hi(m, 0, i[1]);
    if (gate && !m.b) m.n = (sr * 0.001) | 0;
    else if (!gate && m.b && m.a) {
      emit(m, 0, m.e, m.a - 1);
      m.a = 0;
    }
    if (gate || m.b) {
      const want = clamp(Math.round(m.p[2] + i[0] * 12), 0, 127) + 1;
      if (gate && m.n > 0) m.n--;
      else if (gate && want !== m.a) {
        // porte tenue, hauteur changée : la nouvelle note attend 6 ms de calme (pas de rafale pendant un glissement)
        if (want !== m.d) {
          m.d = want;
          m.k = m.a ? (sr * 0.006) | 0 : 0;
        }
        if (m.k > 0) m.k--;
        else {
          const ch = Math.round(m.p[1]);
          emit(m, 1, ch, want - 1, clamp(m.p[3] * (m.c & 4 ? i[2] : 1), 0.008, 1));
          if (m.a) emit(m, 0, m.e, m.a - 1);
          m.a = want;
          m.e = ch;
        }
      } else m.d = want;
    }
    m.b = gate;
    o[0] = gate;
  },
  cout(m, i, q, o, sr) {
    // au plus une valeur toutes les 8 ms, et seulement si elle change
    const x = m.p[7] > 0.5 ? (i[0] + 1) / 2 : i[0];
    o[0] = i[0];
    if (m.n > 0) return void m.n--;
    if (!(m.c & 1) || m.fading) return;
    const v = m.p[5] + (m.p[6] - m.p[5]) * clamp(x, 0, 1);
    const nrpn = m.p[2] >= 0;
    const w = nrpn ? Math.round(v * 128) : Math.round(v);
    const to = m.p[3] * 65536 + m.p[4] * 256 + m.p[2] + 1;
    if (m.a === w + 1 && m.b === to) return;
    m.a = w + 1;
    m.b = to;
    m.n = (sr * 0.008) | 0;
    emit(m, nrpn ? 3 : 2, m.p[3], m.p[4], w, m.p[2]);
  },
  bout(m, i, q, o, sr) {
    o[0] = i[0];
    if (m.n > 0) return void m.n--;
    if (m.fading) return;
    const b = Math.round(clamp(i[0], -1, 1) * 1024);
    const p = Math.round(clamp(i[1], 0, 1) * 127);
    if (m.c & 1 && m.a !== b) emit(m, 4, m.p[0], (m.a = b) / 1024);
    if (m.c & 2 && m.b !== p) emit(m, 5, m.p[0], (m.b = p) / 127);
    m.n = (sr * 0.008) | 0;
  },
  pout(m, i, q, o) {
    o[0] = i[0];
    if (up(m, 0, i[0])) emit(m, 6, m.p[0], clamp(Math.round(m.p[1] + i[1] * 16), 0, 127));
  },
  kout(m, i, q, o, sr) {
    // m.d échantillons depuis la dernière impulsion, m.e période, m.a rang de l'impulsion, m.b horloge partie.
    // Les tops de la période à venir partent d'avance, datés : ils restent réguliers même si l'appareil a du retard.
    const per = [24, 12, 6][Math.round(m.p[0])];
    const rst = up(m, 1, i[1]);
    if (rst) m.a = -1;
    m.d++;
    if (up(m, 0, i[0])) {
      m.a++;
      m.e = m.w ? m.d : 0;
      m.d = 0;
      m.w = 1;
      if (m.e) {
        // départ sur un premier temps : l'autre machine commence sa mesure avec la nôtre
        const bar = (m.a + 1) % (96 / per) === 0;
        if (!m.b && bar) {
          m.b = 1;
          emit(m, 7, m.e - sr * 0.001);
        }
        if (m.b) for (let k = 0; k < per; k++) emit(m, 8, m.e * (1 + k / per));
      }
    } else if (m.w && m.d > Math.max(m.e * 2.5, sr * 0.1) && (m.e || m.d > sr * 4)) {
      if (m.b) emit(m, 9, 0);
      m.w = m.b = m.e = 0;
      m.a = -1;
    }
    o[0] = m.g[0];
  },
  out(m, i, q, o) {
    const l = i[0] * q[0];
    const r = m.c & 2 ? i[1] * q[0] : l;
    m.b = l - m.a + 0.9985 * m.b;
    m.a = l;
    m.e = r - m.d + 0.9985 * m.e;
    m.d = r;
    o[0] = softClip(m.b);
    o[1] = softClip(m.e);
  },
};

/** Modules qui comptent leurs échantillons dans le bloc, ou qui reçoivent du MIDI. */
const COUNTED = new Set(["ain", "clock", "kin"]);
/** Message vers l'extérieur : 0 note finie, 1 note, 2 CC, 3 NRPN, 4 bend, 5 pression, 6 programme, 7 départ, 8 top, 9 arrêt. */
function emit(m, kind, a, b = 0, c = 0, d = 0) {
  if (m.io.out && m.io.out.length < 512) m.io.out.push([kind, m.id, m.io.at, a, b, c, d]);
}
/** Oublie ce qui sonnait : le fil principal relâche lui-même notes et horloge. */
function quiet(m) {
  if (m.t === "nout") m.a = m.b = m.g[0] = 0;
  else if (m.t === "cout" || m.t === "bout") m.a = m.b = m.t === "cout" ? 0 : NaN;
  else if (m.t === "kout") {
    m.b = m.w = m.e = 0;
    m.a = -1;
  }
}
/** Note reçue par NOTE IN : `of` voix jouées à tour de rôle, le module rend la voix `v` ; à une voix, la dernière note tenue gagne. */
function noteIn(m, on, note, vel) {
  const of = Math.max(m.p[1], m.p[2]);
  const V = m.l || (m.l = []);
  const say = (e, hit) => {
    m.a = (e.note - 60) / 12;
    m.d = e.vel;
    m.b = 1;
    if (hit) m.n = pulse(sampleRate);
  };
  m.w++;
  if (of <= 1) {
    const at = V.findIndex((e) => e.note === note);
    if (at >= 0) V.splice(at, 1);
    if (on) {
      V.push({ note, vel });
      if (V.length > 16) V.shift();
    }
    if (V.length) say(V[V.length - 1], on);
    else m.b = 0;
    return;
  }
  while (V.length < of) V.push({ note: -1, vel: 0, on: false, at: 0 });
  const voices = V.slice(0, of);
  if (on) {
    const free = voices.filter((e) => !e.on);
    const e = voices.find((x) => x.on && x.note === note) || (free.length ? free : voices).reduce((x, y) => (y.at < x.at ? y : x));
    Object.assign(e, { note, vel, on: true, at: m.w });
    if (V.indexOf(e) === m.p[1] - 1) say(e, true);
  } else {
    const e = voices.find((x) => x.on && x.note === note);
    if (!e) return;
    e.on = false;
    e.at = m.w;
    if (V.indexOf(e) === m.p[1] - 1) m.b = 0;
  }
}
/** Message MIDI reçu : `kind` 0 note finie, 1 note, 2 CC, 3 bend, 4 pression, 5 tout arrêter ; valeurs 0..1 (bend -1..1). */
function midiIn(m, kind, ch, a, b) {
  if (m.t !== "nin" && m.t !== "cin" && m.t !== "bin") return;
  if (m.p[0] && m.p[0] !== ch) return;
  if (m.t === "nin") {
    if (kind < 2) noteIn(m, kind === 1, a, b);
    else if (kind === 5) {
      m.l = null;
      m.b = 0;
    }
  } else if (m.t === "cin") {
    if (kind === 2 && a === m.p[1]) m.a = b;
  } else {
    const l = m.l || (m.l = [0, 0, 0]);
    if (kind === 3) l[0] = b;
    else if (kind === 4) l[1] = b;
    else if (kind === 2 && a === 1) l[2] = b;
  }
}

/** Échantillons calculés d'affilée par module ; une boucle de câbles repasse à un par un. */
const BLOCK = 32;
/** Tensions lentes : calculées une fois par bloc (1,5 kHz) puis reliées en ligne droite, sauf si une entrée est un son. */
const SLOW = new Set("lfo quad slfo rnd dc adsr ad ar ahd slew att ofs inv sum mix vca xfade curve rect minmax diff sh th asr quant near stair adc dac comp clock div mult gate tdel edge count seq euclid turing chord form note sseq oct logic not flip latch shift sel pick mtx zone bern sw route img".split(" "));
/** Entrées qui peuvent recevoir un son sans accélérer le module : il n'en prend qu'un instant ou une moyenne. */
const SAMPLED = { sh: 1, asr: 1, img: 255 };
/** Modules sans mémoire longue : au repos tant que rien d'audible ne les écoute. */
const DROWSY = new Set("vco saws sub op harm noise ring mix vca lpg xfade vcf ladder acid sallen pole vowel fold tfold wrap cheby curve sat diode clip rect rate bits xmod dcb".split(" "));
/** Mêmes entrées, même sortie : rien à refaire tant que rien ne bouge. */
const STEADY = new Set("dc att ofs inv sum mix vca xfade curve rect logic not comp".split(" "));
/** Commande de tempo : lue avec un bloc de retard, sinon l'horloge et tout ce qu'elle entraîne formeraient une seule boucle. */
const late = (m, k) => m.t === "clock" && k === 1;
const NOCUT = new Set();
/**
 * Retard assez long pour ouvrir une boucle d'effet : ce qu'il rend pendant un bloc a été écrit avant ce bloc.
 * Il est donc lu au début et écrit à la fin, et le reste de la boucle se calcule d'une traite au lieu d'un échantillon à la fois.
 */
const longDelay = (g) => g.find((m) => m.t === "delay" && m.p[0] >= 0.004 && ![m.nsrc[1], m.src[1]].some((a) => a && g.includes(a)));
/** Modules à grande mémoire, réservée avant de les brancher. */
const HEAVY = new Set("delay ping taps freeze grano platin verb comb apf flang vco saws phaser".split(" "));
/** Au-delà, un nouveau circuit se prépare pendant que l'ancien joue. */
const STAGED = 8;

/** Modules les plus courants, calculés d'une traite par bloc (même résultat que `MODULAR`). */
const WHOLE = {
  vca(m, x, q, y) {
    const a = x[0];
    const b = x[1];
    const g = q[0];
    const i = m.so[0] * BLOCK;
    const j = m.so[1] * BLOCK;
    if (m.c & 2) {
      // le volume ne saute jamais : deux pôles d'un tiers de milliseconde arrondissent l'attaque et la coupure, sans clic
      let d = m.d;
      let e = m.e;
      for (let s = 0; s < BLOCK; s++) {
        d += (clamp(b[j + s], 0, 2) - d) * SOFT;
        e += (d - e) * SOFT;
        y[s] = a[i + s] * g * e;
      }
      m.d = Math.abs(d) < 1e-9 ? 0 : d;
      m.e = Math.abs(e) < 1e-9 ? 0 : e;
    } else for (let s = 0; s < BLOCK; s++) y[s] = a[i + s] * g;
  },
  mix(m, x, q, y) {
    y.fill(0, 0, BLOCK);
    for (let k = 0; k < m.nin; k++) {
      const a = x[k];
      if (a === NONE) continue;
      const i = m.so[k] * BLOCK;
      const g = q[k] * 0.4;
      for (let s = 0; s < BLOCK; s++) y[s] += a[i + s] * g;
    }
    for (let s = 0; s < BLOCK; s++) y[s] = softClip(y[s]) * 2.5;
  },
};

/** Sature d'une traite. */
WHOLE.sat = (m, x, q, y) => {
  const a = x[0];
  const i = m.so[0] * BLOCK;
  const g = q[0];
  if (m.c & 2) {
    const b = x[1];
    const j = m.so[1] * BLOCK;
    for (let s = 0; s < BLOCK; s++) y[s] = even(m, softClip(a[i + s] * g), softClip(a[i + s] * g * p2(m, 0, clamp(b[j + s], -2, 2) * 3)));
  } else for (let s = 0; s < BLOCK; s++) y[s] = softClip(a[i + s] * g);
};

/** Entrées d'un module hors boucle, à l'échantillon `s`. */
function feed(m, s) {
  const { i: x, from, so, nin } = m;
  for (let k = 0; k < nin; k++) x[k] = from[k][so[k] * BLOCK + s];
}
/** Sorties écoutées, bornées ; une valeur non finie remet le module à zéro, jamais muet pour toujours. */
function put(r, m, s) {
  const { o, y, outs } = m;
  if (!(Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) + Math.abs(o[3]) < 8)) r.tame(m);
  if (outs & 1) y[s] = o[0];
  if (outs & 2) y[BLOCK + s] = o[1];
  if (outs & 4) y[2 * BLOCK + s] = o[2];
  if (outs & 8) y[3 * BLOCK + s] = o[3];
}
/**
 * Modules rapides les plus courants, un bloc à la fois. Une boucle écrite par type, et non une fabrique : le
 * navigateur n'optimise ensemble une boucle et son calcul que si la boucle n'en connaît qu'un.
 */
const BLOCKS = {
  vcf(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.vcf(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  ladder(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.ladder(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  vco(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.vco(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  lev(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.lev(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  strum(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.strum(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  touch(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.touch(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  pole(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.pole(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  pan(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.pan(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  delay(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.delay(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  xfade(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.xfade(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  pitch(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.pitch(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  comb(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.comb(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  smp(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.smp(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  jeu(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.jeu(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  choeur(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.choeur(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  vocal(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.vocal(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  play(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.play(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  verb(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.verb(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  acid(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.acid(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  sallen(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.sallen(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  fold(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.fold(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  grano(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.grano(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  cloud(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.cloud(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  ping(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.ping(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  noise(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.noise(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  saws(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.saws(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  sub(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.sub(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
  canto(r, m) {
    for (let s = 0; s < BLOCK; s++) {
      feed(m, s);
      MODULAR.canto(m, m.i, m.q, m.o, sampleRate);
      put(r, m, s);
      m.y[4 * BLOCK + s] = m.o[4];
    }
  },
  score(r, m) {
    for (let s = 0; s < BLOCK; s++) {
      feed(m, s);
      MODULAR.score(m, m.i, m.q, m.o, sampleRate);
      put(r, m, s);
      for (let k = 4; k < 8; k++) m.y[k * BLOCK + s] = m.out[k];
    }
  },
  ride(r, m) {
    for (let s = 0; s < BLOCK; s++) {
      feed(m, s);
      MODULAR.ride(m, m.i, m.q, m.o, sampleRate);
      put(r, m, s);
      m.y[4 * BLOCK + s] = m.o[4];
    }
  },
  op(r, m) {
    for (let s = 0; s < BLOCK; s++) feed(m, s), MODULAR.op(m, m.i, m.q, m.o, sampleRate), put(r, m, s);
  },
};

/**
 * Boucle de calcul d'un type de module. Une fermeture par type : le navigateur optimise chacune pour sa seule
 * fonction, au lieu d'un appel qui change de cible à chaque module.
 */
const looper = (f, five) => (r, m, s, end) => {
  const { i: x, q, o, y, from, so, lag, nin, outs } = m;
  const sr = sampleRate;
  const last = BLOCK - 1;
  for (; s < end; s++) {
    for (let k = 0; k < nin; k++) x[k] = from[k][so[k] * BLOCK + ((s - lag[k]) & last)];
    f(m, x, q, o, sr);
    // borne chaque sortie ; une valeur non finie remet le module à zéro, jamais muet pour toujours
    if (!(Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) + Math.abs(o[3]) < 8)) r.tame(m);
    if (outs & 1) y[s] = o[0];
    if (outs & 2) y[BLOCK + s] = o[1];
    if (outs & 4) y[2 * BLOCK + s] = o[2];
    if (outs & 8) y[3 * BLOCK + s] = o[3];
    if (five && outs & 16) y[4 * BLOCK + s] = o[4];
  }
};
const LOOPS = Object.fromEntries(Object.keys(MODULAR).map((t) => [t, looper(MODULAR[t], t === "ride" || t === "canto" || t === "score")]));

function newModule(id, t, io) {
  const m = {
    id, t, io, f: MODULAR[t], loop: LOOPS[t], steady: STEADY.has(t), whole: WHOLE[t] || null, block: BLOCKS[t] || null, calm: false, beat: 3, still: false, c: 0, hop: 1, to: [], ti: [], need: true, shut: false, asleep: false,
    i: new Float64Array(8), q: new Float64Array(12), p: new Float64Array(12), o: new Float64Array(6), y: new Float64Array(8 * BLOCK), outs: 0, lag: new Uint8Array(8), at: 0, group: 0, cut: false, dry: null,
    src: new Array(8).fill(null), so: new Uint8Array(8), sg: new Float64Array(8), nsrc: new Array(8).fill(null), nso: new Uint8Array(8), nin: 0, from: new Array(8).fill(NONE), fading: true, turning: true,
    g: new Uint8Array(4), kx: new Float64Array(4).fill(NaN), ky: new Float64Array(4),
    ph: 0, a: t === "div" || t === "count" || t === "seq" || t === "euclid" || t === "sseq" || t === "form" || t === "slfo" ? -1 : 0, b: 0, d: 0, e: 0, n: 0, k: 0, w: 0, buf: null, l: null,
    v: 0, fast: new Float32Array(SCOPE), slow: new Float32Array(SCOPE), sw: 0, sm: 0, pk: 0, fw: 0, x: 0, last: 0, want: null, dc: 0, isFast: false,
  };
  quiet(m);
  return m;
}

/** Ce que le récit (module `story`) dit à tout le circuit. */
const newTale = () => ({ on: false, rise: 0, kind: 0, peak: 0, last: 0, level: 1, cut: 20, slow: 0, end: 0, again: 0 });

class CsModular extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.mods = [];
    this.byId = new Map();
    this.play = true;
    this.level = 0;
    this.alive = true;
    this.tick = 0;
    this.turn = 0;
    this.seq = 0;
    this.take = "";
    this.groups = [];
    this.cuts = [];
    this.counted = [];
    this.naps = [];
    this.next = null;
    this.queue = [];
    this.dip = 1;
    this.life = "";
    this.beats = 0;
    this.lit = 0;
    this.ends = 0;
    this.vol = 1;
    this.now = null;
    this.arc = 0;
    this.io = { tale: newTale(), bank: new Map(), in: null, out: [], link: { on: false, seen: false, run: false, starts: 0, beat: 0, at: 0, bpm: 120, ph: 0, step: 0 } };
    this.port.onmessage = (e) => this.receive(e.data);
    const first = options && options.processorOptions && options.processorOptions.graph;
    if (first) this.receive(first);
  }

  receive(d, again = false) {
    if (d === "stop") this.alive = false;
    // son prêt (`data`) ou plus demandé par le circuit
    else if (d.k === "bank") {
      if (d.data) this.io.bank.set(d.key, d);
      else this.io.bank.delete(d.key);
    }
    else if (d.k === "play") {
      if (this.play !== !!d.v) this.mods.forEach(quiet);
      this.play = !!d.v;
      // le son s'éteint en fondu : rien ne part vers l'extérieur pendant ce temps
      this.io.out = this.play ? this.io.out || [] : null;
    } else if (d.k === "midi") for (const m of this.mods) midiIn(m, ...d.e);
    else if (d.k === "link") Object.assign(this.io.link, d.v);
    else if (d.k === "graph") this.stage(d);
    else if (this.next && !again) {
      // un circuit attend son tour : le geste s'entend tout de suite sur l'ancien, et vaudra aussi pour le nouveau
      this.queue.push(d);
      const m = this.byId.get(d.id);
      if (m && this.next.d.mods.some((s) => s.id === d.id && s.t === m.t)) this.receive(d, true);
    }
    else if (d.k === "param") {
      const m = this.byId.get(d.id);
      if (m && d.i < 12 && Number.isFinite(d.v)) {
        m.p[d.i] = d.v;
        if (m.fine) m.fine[d.i] = d.v * m.fine[d.i + 12];
        m.turning = true;
      }
    } else if (d.k === "sense") {
      const m = this.byId.get(d.id);
      if (m && m.t === "luma") {
        d.v.forEach((v, k) => (m.p[k] = v));
        m.turning = true;
      }
    }
  }

  /** Petit changement : tout de suite. Grand changement : les modules neufs sont créés peu à peu, puis un fondu bref bascule. */
  stage(d) {
    this.queue = [];
    // nouvelle prise : rien de l'ancien circuit ne survit, ni échos ni compteurs
    const anew = this.mods.length > 0 && (d.again || (d.take || "") !== this.take);
    const todo = d.mods.filter((s) => {
      const old = this.byId.get(s.id);
      return MODULAR[s.t] && (anew || !(old && old.t === s.t));
    });
    // `bar` : ce qui ajoute ou retire des modules attend la fin de la mesure (six secondes au plus)
    const clock = d.bar && this.play && this.mods.find((m) => m.t === "clock");
    const kept = new Set(d.mods.map((s) => s.id));
    const wait = clock && (todo.length || this.mods.some((m) => !kept.has(m.id))) ? 6 * sampleRate : 0;
    if (!this.mods.length || (todo.length <= STAGED && !wait && !anew)) {
      this.next = null;
      this.graph(d);
      return;
    }
    this.next = { d, todo, made: new Map(), wait, clock, ready: false };
  }

  /** Avance la préparation d'un cran par appel du navigateur (2,7 ms). */
  prepare() {
    const { d, todo, made } = this.next;
    for (let left = 4; left > 0 && todo.length; left--) {
      const s = todo.pop();
      const m = newModule(s.id, s.t, this.io);
      if (HEAVY.has(s.t)) {
        s.p.forEach((v, k) => (m.q[k] = v));
        m.f(m, m.i, m.q, m.o, sampleRate);
        left--;
      }
      made.set(s.id, m);
    }
    if (todo.length) return;
    const { clock } = this.next;
    // bascule juste avant le premier temps : le fondu descend avant, le temps fort tombe dans le circuit neuf
    if (!this.next.ready && this.next.wait > 0) {
      this.next.wait -= 128;
      const left = ((4 - clock.ph) / (clock.q[0] / 60)) * sampleRate;
      this.next.ready = left < sampleRate * 0.012 || left > sampleRate * 13;
    } else this.next.ready = true;
    if (!this.next.ready || (this.dip > 0 && this.level > 0)) return;
    this.next = null;
    this.graph(d, made);
    const q = this.queue;
    this.queue = [];
    for (const e of q) this.receive(e);
  }

  graph(d, made) {
    const anew = d.again || (d.take || "") !== this.take;
    this.now = d;
    if (anew || !d.mods.some((s) => s.t === "story")) {
      this.io.tale = newTale();
      this.vol = this.low = 0;
    }
    if (anew && !d.again) this.port.postMessage({ ids: [], end: 0 });
    this.take = d.take || "";
    this.life = d.life || "";
    if (anew) this.beats = this.lit = 0;
    // une note tenue sur une machine externe s'arrête avec l'ancien circuit
    if (anew) for (const m of this.mods) if (m.t === "nout" && m.a) emit(m, 0, m.e, m.a - 1);
    const byId = new Map();
    const mods = [];
    for (const s of d.mods) {
      if (!Object.prototype.hasOwnProperty.call(MODULAR, s.t)) continue;
      const old = this.byId.get(s.id);
      const keep = !anew && old && old.t === s.t;
      const m = keep ? old : (made && made.get(s.id)) || newModule(s.id, s.t, this.io);
      s.p.forEach((v, k) => {
        m.p[k] = v;
        if (!keep) m.q[k] = v;
      });
      m.v = s.v || 0;
      // petites variations : cible de chaque réglage, puis son écart du moment
      m.h = s.h || null;
      // main : graine de la frappe et part de la force ; le compte des notes recommence avec le morceau
      if (!keep || !m.hand || !s.s || m.hand[0] !== s.s[0]) m.hand = s.s ? [s.s[0], s.s[1], 0, 1, 1, 0.5] : null;
      else m.hand[1] = s.s[1];
      if (!keep) m.seed = [...(this.take + s.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7) * 0.61;
      if (!m.h) m.fine = null;
      else {
        if (!m.fine) (m.fine = new Float64Array(24)).fill(1, 12);
        for (let k = 0; k < 12; k++) m.fine[k] = m.p[k] * (m.fine[k + 12] = m.h[k] ? m.fine[k + 12] : 1);
      }
      m.turning = m.fading = true;
      m.want = new Array(8).fill(null);
      byId.set(s.id, m);
      mods.push(m);
    }
    for (const [from, o, to, i] of d.cab) {
      const a = byId.get(from);
      const b = byId.get(to);
      if (a && b) b.want[i] = [a, o];
    }
    // changement de câble : fondu de 3 ms vers zéro, bascule, remontée
    for (const m of mods) {
      m.c = 0;
      for (let k = 0; k < 8; k++) {
        const w = m.want[k];
        if (w) m.c |= 1 << k;
        m.nsrc[k] = w ? w[0] : null;
        m.nso[k] = w ? w[1] : 0;
      }
      m.nin = 8;
      while (m.nin && !m.nsrc[m.nin - 1] && !m.src[m.nin - 1]) m.nin--;
    }
    // module retiré : sa dernière valeur tient le temps du fondu
    for (const m of this.mods) if (byId.get(m.id) !== m) for (let k = 0; k < 6; k++) m.y.fill(m.y[(k + 1) * BLOCK - 1], k * BLOCK, (k + 1) * BLOCK);
    this.byId = byId;
    this.arrange(mods);
    this.seq = d.n || 0;
  }

  /** Range les modules de la source vers la sortie ; ceux qui se bouclent forment un groupe calculé échantillon par échantillon. */
  arrange(mods) {
    let groups = this.sort(mods, NOCUT);
    const cuts = new Set(groups.filter((g) => g.length > 1).map(longDelay).filter(Boolean));
    if (cuts.size) groups = this.sort(mods, cuts);
    for (const m of mods) {
      const cut = cuts.has(m);
      if (cut && !m.cut) m.dry = new Float64Array(BLOCK);
      m.cut = cut;
    }
    this.cuts = [...cuts];
    this.groups = groups;
    this.mods = groups.flat();
    this.counted = this.mods.filter((m) => COUNTED.has(m.t));
    this.mods.forEach((m, j) => (m.at = j));
    groups.forEach((g, j) => g.forEach((m) => (m.group = j)));
    for (const m of mods) {
      m.outs = 1 << m.v;
      for (let k = 0; k < 8; k++) this.delay(m, k);
    }
    for (const m of mods) for (let k = 0; k < 8; k++) for (const [a, o] of [[m.nsrc[k], m.nso[k]], [m.src[k], m.so[k]]]) if (a) a.outs |= 1 << o;
    for (const m of mods) if (m.t === "out") m.outs = 3;
    this.pace();
  }

  /** Groupes de modules, de la source vers la sortie. L'entrée des retards de `cuts` ne compte pas : elle est écrite en fin de bloc. */
  sort(mods, cuts) {
    const groups = [];
    const seen = new Map();
    const open = [];
    let count = 0;
    const visit = (m) => {
      const me = { low: count, n: count++, on: true };
      seen.set(m, me);
      open.push(m);
      for (let k = 0; k < 8; k++) {
        const src = m.nsrc[k];
        if (!src || late(m, k) || (k === 0 && cuts.has(m))) continue;
        const it = seen.get(src);
        if (!it) me.low = Math.min(me.low, visit(src).low);
        else if (it.on) me.low = Math.min(me.low, it.n);
      }
      if (me.low === me.n) {
        const g = [];
        let x;
        do {
          x = open.pop();
          seen.get(x).on = false;
          g.push(x);
        } while (x !== m);
        groups.push(g.sort((a, b) => mods.indexOf(a) - mods.indexOf(b)));
      }
      return me;
    };
    for (const m of mods) if (!seen.has(m)) visit(m);
    return groups;
  }

  /** Choisit la cadence de chaque module, et qui écoute ceux qui peuvent dormir. */
  pace() {
    const mods = this.mods;
    const each = (m, f) => {
      for (let k = 0; k < 8; k++) {
        if (m.nsrc[k]) f(m.nsrc[k], k);
        if (m.src[k] && m.src[k] !== m.nsrc[k]) f(m.src[k], k);
      }
    };
    for (const m of mods) m.to = [];
    for (const m of mods) m.ti = [];
    for (const m of mods) each(m, (a, k) => (a.to.push(m), a.ti.push(k)));
    const hop = new Map();
    for (const m of mods) {
      let slow = SLOW.has(m.t) && this.groups[m.group].length === 1;
      if (slow) each(m, (a, k) => {
        if (!late(m, k) && (hop.get(a) || a.hop) === 1 && !(a.t === "noise" ? SAMPLED[m.t] : (SAMPLED[m.t] || 0) & (1 << k))) slow = false;
      });
      hop.set(m, slow ? BLOCK : 1);
    }
    // un bruit seulement échantillonné n'a pas besoin d'aller vite
    for (const m of mods) if (m.t === "noise" && m.to.length && m.to.every((b) => hop.get(b) > 1)) hop.set(m, BLOCK);
    for (const [m, h] of hop) {
      if (m.hop !== h) {
        // compteurs et coefficients comptent en pas : remis à l'échelle
        m.kx.fill(NaN);
        m.n = Math.ceil((m.n * m.hop) / h);
        if (m.t === "tdel" || m.t === "edge") m.k = Math.ceil((m.k * m.hop) / h);
        m.hop = h;
      }
    }
    for (const m of mods) {
      m.still = false;
      m.calm = true;
      for (const k of [1, 2]) for (const a of [m.nsrc[k], m.src[k]]) if (a && a.hop === 1) m.calm = false;
    }
    this.naps = mods.filter((m) => m.hop === 1 && DROWSY.has(m.t) && this.groups[m.group].length === 1).reverse();
    for (const m of mods) {
      m.need = true;
      m.shut = m.asleep = false;
    }
  }

  /** Voix fermée par son amplificateur : ce qui n'alimente qu'elle se repose. */
  nap() {
    for (const m of this.naps) {
      let need = false;
      for (let k = 0; k < m.to.length && !need; k++) need = m.to[k].need && !(m.to[k].shut && m.ti[k] === 0);
      m.need = need || !m.to.length || m.fading;
      const gate = m.t === "vca" || m.t === "lpg";
      if (gate) {
        const v = m.c & 2 ? m.from[1][m.so[1] * BLOCK + BLOCK - 1] : 0;
        m.shut = !m.fading && (m.t === "vca" ? (m.c & 2) > 0 && Math.abs(v) < 1e-4 : m.e < 1e-4 && v + m.q[0] < 1e-4);
      }
      const asleep = !m.need || m.shut;
      if (asleep && !m.asleep) {
        m.y.fill(0);
        m.o.fill(0);
      }
      m.asleep = asleep;
    }
  }

  /** Dans une boucle, un module plus loin dans l'ordre est lu avec un échantillon de retard. */
  delay(m, k) {
    const a = m.src[k];
    m.lag[k] = a && this.byId.get(a.id) === a && a.group === m.group && a.at >= m.at ? 1 : 0;
  }

  /** Calcule un module, échantillons `s` à `end`. */
  run(m, s, end, fade) {
    if (m.asleep) return;
    if (m.hop > 1) return this.runSlow(m, fade);
    if (m.cut) return this.readDelay(m);
    if (m.whole && !m.fading && end - s === BLOCK) return m.whole(m, m.from, m.q, m.y);
    if (m.block && !m.fading && end - s === BLOCK) return m.block(this, m);
    if (!m.fading && m.loop) return m.loop(this, m, s, end);
    const { i: x, q, o, y, f, outs } = m;
    for (; s < end; s++) {
      if (m.fading) this.cross(m, fade, s);
      else for (let k = 0; k < m.nin; k++) x[k] = m.from[k][m.so[k] * BLOCK + ((s - m.lag[k]) & (BLOCK - 1))];
      f(m, x, q, o, sampleRate);
      // borne chaque sortie ; une valeur non finie remet le module à zéro, jamais muet pour toujours
      if (!(Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) + Math.abs(o[3]) < 8)) this.tame(m);
      if (outs & 1) y[s] = o[0];
      if (outs & 2) y[BLOCK + s] = o[1];
      if (outs & 4) y[2 * BLOCK + s] = o[2];
      if (outs & 8) y[3 * BLOCK + s] = o[3];
      if (outs > 15) for (let k = 4; k < 6; k++) y[k * BLOCK + s] = o[k];
    }
  }

  /** Début de bloc d'un retard qui ouvre une boucle : seulement ce qui est déjà en mémoire. */
  readDelay(m) {
    const { q, y, dry } = m;
    const b = buf(m, 131072);
    const cv = m.nin > 1 ? m.from[1] : NONE;
    const at = m.so[1] * BLOCK;
    const g = m.fading ? m.sg[1] : 1;
    for (let s = 0; s < BLOCK; s++) {
      const t = clamp(q[0] * p2(m, 0, cv[at + s] * g) * sampleRate, BLOCK + 2, 131070);
      m.d = m.d === 0 ? t : Math.max(BLOCK + 2, m.d + (t - m.d) * 0.0006);
      const v = readAt(b, (m.w + s) & 131071, m.d);
      y[s] = v;
      y[BLOCK + s] = dry[s] * (1 - q[2]) + v * q[2];
    }
    m.o[0] = y[BLOCK - 1];
    m.o[1] = y[2 * BLOCK - 1];
  }

  /** Fin de bloc : le son revenu par la boucle entre dans le retard. */
  writeDelay(m, fade) {
    const { i: x, q, y, dry } = m;
    const b = buf(m, 131072);
    for (let s = 0; s < BLOCK; s++) {
      if (m.fading) this.cross(m, fade, s);
      else x[0] = m.from[0][m.so[0] * BLOCK + s];
      const v = Math.abs(x[0]) < 8 ? x[0] : 0;
      dry[s] = v;
      b[m.w] = softClip((v + y[s] * q[1]) * 0.5) * 2;
      m.w = (m.w + 1) & 131071;
    }
  }

  /** Un pas pour tout le bloc ; les sorties rejoignent la nouvelle valeur en ligne droite. */
  runSlow(m, fade) {
    const { i: x, o, y, from, so, nin, outs } = m;
    const last = BLOCK - 1;
    if (m.fading) this.cross(m, fade * BLOCK, last);
    else {
      let same = m.still && !m.turning;
      for (let k = 0; k < nin; k++) {
        const v = from[k][so[k] * BLOCK + last];
        if (v !== x[k]) {
          x[k] = v;
          same = false;
        }
      }
      if (same) return;
    }
    let moved = m.fading || m.turning;
    m.f(m, x, m.q, o, sampleRate / BLOCK);
    if (!(Math.abs(o[0]) + Math.abs(o[1]) + Math.abs(o[2]) + Math.abs(o[3]) < 8)) this.tame(m);
    for (let k = 0; k < 6; k++) {
      if (!(outs & (1 << k))) continue;
      const at = k * BLOCK;
      const v = o[k];
      const from0 = y[at + last];
      if (from0 === v) {
        if (y[at] !== v) {
          y.fill(v, at, at + BLOCK);
          moved = true;
        }
      } else {
        moved = true;
        const d = (v - from0) / BLOCK;
        for (let s = 0; s < last; s++) y[at + s] = from0 + d * (s + 1);
        y[at + last] = v;
      }
    }
    m.still = m.steady && !moved;
  }

  /** Horloge reçue : position au début du bloc, rapprochée en douceur de celle annoncée (les messages arrivent avec un peu de gigue). */
  follow(n) {
    const k = this.io.link;
    if (!k.run) return void (k.step = 0);
    const inc = k.bpm / 60 / sampleRate;
    k.ph += k.step * n;
    const want = k.beat + ((currentTime - k.at) * k.bpm) / 60;
    const gap = want - k.ph;
    if (k.fresh || Math.abs(gap) > 0.2) {
      k.ph = want;
      k.step = inc;
      k.fresh = false;
    } else k.step = Math.max(0, inc + gap / (0.15 * sampleRate));
  }

  process(inputs, outputs) {
    const out = outputs[0];
    this.io.in = inputs[0] && inputs[0].length ? inputs[0] : null;
    this.follow(out[0].length);
    for (const m of this.counted) m.k = 0;
    if (this.life) this.breathe(out[0].length);
    if (this.next) this.prepare();
    const L = out[0];
    const R = out[1] || out[0];
    const mods = this.mods;
    const n = L.length;
    const goal = this.play ? 1 : 0;
    if (!goal && this.level < 1e-4) {
      this.level = 0;
      return this.alive;
    }
    const outs = mods.filter((m) => m.t === "out");
    const T = this.io.tale;
    const M = this.hush || (this.hush = new Float64Array(4));
    if (!(this.vol >= 0)) this.vol = 1;
    const fade = 1 / (sampleRate * 0.003);
    for (let base = 0; base < n; base += BLOCK) {
      for (let j = 0; j < mods.length; j++) if (mods[j].turning) this.smooth(mods[j]);
      this.io.at = base;
      this.nap();
      for (const g of this.groups) {
        if (g.length === 1) this.run(g[0], 0, BLOCK, fade);
        else for (let s = 0; s < BLOCK; s++) for (let j = 0; j < g.length; j++) this.run(g[j], s, s + 1, fade);
      }
      for (const m of this.cuts) this.writeDelay(m, fade);
      // circuit prêt : descente en 8 ms, bascule, remontée en 20 ms
      const slope = this.next && this.next.ready ? -1 / (sampleRate * 0.008) : 1 / (sampleRate * 0.02);
      for (let s = 0; s < BLOCK; s++) {
        this.level += (goal - this.level) * 0.002;
        this.dip = clamp(this.dip + slope, 0, 1);
        const g = this.level * this.dip;
        // plusieurs modules OUT : ils s'ajoutent, chacun avec sa propre saturation
        let l = 0;
        let r = 0;
        for (let j = 0; j < outs.length; j++) {
          l += outs[j].y[s];
          r += outs[j].y[BLOCK + s];
        }
        if (T.on) {
          // montée, sommet, fin : le niveau et le grave de l'ensemble
          this.vol += (T.level - this.vol) * (T.level < this.vol ? 400 : 1200) / sampleRate;
          const c = (TAU * T.cut) / sampleRate;
          M[0] += (l - M[0]) * c;
          M[1] += (r - M[1]) * c;
          M[2] += (l - M[0] - M[2]) * c;
          M[3] += (r - M[1] - M[3]) * c;
          // sous 25 Hz de coupure, le grave passe entier
          const w = clamp((T.cut - 20) / 20, 0, 1);
          l -= w * (M[0] + M[2]);
          r -= w * (M[1] + M[3]);
          l *= this.vol;
          r *= this.vol;
        }
        L[base + s] = l * g;
        if (R !== L) R[base + s] = r * g;
      }
      for (let j = 0; j < mods.length; j++) {
        const m = mods[j];
        if (m.hop > 1 || m.asleep) {
          // tension lente : un relevé tous les quatre blocs suffit, chacun son tour
          if ((((base / BLOCK) | 0) & 3) === (j & 3)) this.scope(m, BLOCK - 1, BLOCK);
        }
        // courbe d'un son déjà complète pour cet envoi : plus rien à relever
        // et les sons se relaient : un envoi sur trois chacun
        else if (m.isFast ? (j + this.turn) % 3 === 0 && (m.fw < SCOPE || m.x < 2) : true) for (let s = 0; s < BLOCK; s += 4) this.scope(m, s, 1);
      }
    }
    if (this.io.out && this.io.out.length) {
      this.port.postMessage({ ids: [], ev: this.io.out, t: currentTime, sr: sampleRate });
      this.io.out = [];
    }
    if (T.end === 1) {
      T.end = 2;
      this.port.postMessage({ ids: [], end: ++this.ends });
    }
    if (T.again === 1 && !this.next) {
      // personne n'a changé de morceau : il recommence, compteurs à zéro, avec les réglages du moment
      T.again = 2;
      this.stage({ ...this.now, again: true, mods: this.now.mods.map((s) => ({ ...s, p: [...(this.byId.get(s.id)?.p.slice(0, s.p.length) ?? s.p)] })) });
    }
    if (++this.tick % 5 === 0) this.sendCv();
    if (this.tick >= 15) {
      this.tick = 0;
      this.send();
    }
    return this.alive;
  }

  /**
   * Jeu : chaque réglage s'écarte un peu de sa valeur, sans arrêt. Deux ondes lentes et propres à lui (quelques secondes),
   * et un arc commun : la phrase de 8 mesures, la section de 32, et l'intensité du morceau quand un module la donne.
   * Un module sur 24 à chaque appel (2,7 ms) : chacun est revu une quinzaine de fois par seconde.
   */
  breathe(n) {
    const mods = this.mods;
    const clock = mods.find((m) => m.t === "clock");
    this.beats += ((clock ? clock.q[0] : 90) / 60) * (n / sampleRate);
    const swell = (x, top) => (x < top ? 0.5 - 0.5 * Math.cos((Math.PI * x) / top) : 0.5 + 0.5 * Math.cos((Math.PI * (x - top)) / (1 - top))) * 2 - 1;
    const from = this.byId.get(this.life);
    const phrase = swell((this.beats / 32) % 1, 0.65);
    const part = swell((this.beats / 128) % 1, 0.75);
    this.arc = from ? 0.45 * (clamp(from.y[BLOCK - 1], 0, 1) * 2 - 1) + 0.33 * phrase + 0.22 * part : 0.6 * phrase + 0.4 * part;
    const t = this.beats * 0.65;
    const turn = this.lit++ % 24;
    for (let j = turn; j < mods.length; j += 24) {
      const m = mods[j];
      if (!m.h || m.asleep) continue;
      for (let k = 0; k < m.h.length; k++) {
        const w = m.h[k];
        if (!w) continue;
        const s = m.seed + k * 1.713;
        const own = 0.6 * Math.sin(t * (0.31 + 0.23 * frac(s)) + s * 5) + 0.4 * Math.sin(t * (1.3 + 0.9 * frac(s * 3.7)) + s * 9);
        const z = 1 + 0.065 * (w - 2) * this.arc + 0.032 * own;
        m.fine[k + 12] = z;
        m.fine[k] = m.p[k] * z;
      }
      m.turning = true;
    }
  }

  smooth(m) {
    let left = false;
    const goal = m.fine || m.p;
    for (let k = 0; k < 12; k++) {
      const e = goal[k] - m.q[k];
      if (e === 0) continue;
      if (Math.abs(e) < (m.fine ? 1e-5 + 1e-4 * Math.abs(goal[k]) : 1e-5)) m.q[k] = goal[k];
      else {
        m.q[k] += e * 0.154;
        left = true;
      }
    }
    m.turning = left;
  }

  /** Câbles en train de changer : fondu de l'ancien vers zéro, bascule, montée du nouveau. */
  cross(m, fade, s) {
    let left = false;
    for (let k = 0; k < m.nin; k++) {
      if (m.src[k] !== m.nsrc[k] || m.so[k] !== m.nso[k]) {
        left = true;
        m.sg[k] -= fade;
        if (!m.src[k] || m.sg[k] <= 0) {
          m.src[k] = m.nsrc[k];
          m.so[k] = m.nso[k];
          m.from[k] = m.src[k] ? m.src[k].y : NONE;
          this.delay(m, k);
          m.sg[k] = 0;
        }
      } else if (m.src[k] && m.sg[k] < 1) {
        m.sg[k] = Math.min(1, m.sg[k] + fade);
        left = true;
      }
      m.i[k] = m.from[k][m.so[k] * BLOCK + ((s - m.lag[k]) & (BLOCK - 1))] * m.sg[k];
    }
    m.fading = left;
  }

  tame(m) {
    for (let k = 0; k < 6; k++) {
      const v = m.o[k];
      if (v > -8 && v < 8) continue;
      m.o[k] = v > 0 ? 8 : v < 0 ? -8 : 0;
      if (v !== v) {
        m.a = m.b = m.d = m.e = m.ph = 0;
        if (m.buf) m.buf.fill(0);
        m.l = null;
      }
    }
  }

  /** Écran de façade : trace rapide (~5 ms, calée sur un front) ou lente (~2 s, crêtes). */
  scope(m, at, w) {
    const v = m.y[m.v * BLOCK + at];
    m.dc += (v - m.dc) * 0.002;
    const s = v > m.dc ? 1 : 0;
    if (s && !m.last) {
      m.x++;
      if (m.fw >= SCOPE) m.fw = -1;
    }
    m.last = s;
    if (m.fw === -1) m.fw = 0;
    if (m.fw < SCOPE) m.fast[m.fw++] = v;
    if (Math.abs(v) >= Math.abs(m.pk)) m.pk = v;
    if ((m.sm += w) >= 375) {
      m.sm = 0;
      m.slow[m.sw] = m.pk;
      m.pk = 0;
      m.sw = (m.sw + 1) % SCOPE;
    }
  }

  /** Tensions des modules d'image (~75 fois par seconde). */
  sendCv() {
    const list = this.mods.filter((m) => m.t === "img" && m.nin && m.l);
    if (!list.length) return;
    const cv = new Float32Array(list.length * 4);
    list.forEach((m, j) => {
      for (let k = 0; k < 4; k++) cv[j * 4 + k] = m.l[k] / (m.l[4] || 1);
      m.l.fill(0);
    });
    this.port.postMessage({ ids: list.map((m) => m.id), cv }, [cv.buffer]);
  }

  send() {
    const n = this.mods.length;
    const data = new Float32Array(n * SCOPE);
    const ids = [];
    this.mods.forEach((m, j) => {
      // plus de 2 passages par envoi (~37 ms) : signal audio
      if (!m.isFast || (j + this.turn) % 3 === 0) {
        m.isFast = m.isFast ? m.x > 0 : m.x > 1;
        m.x = 0;
      }
      ids.push(m.id);
      if (m.isFast) data.set(m.fast, j * SCOPE);
      else for (let k = 0; k < SCOPE; k++) data[j * SCOPE + k] = m.slow[(m.sw + k) % SCOPE];
    });
    this.turn++;
    this.port.postMessage({ ids, data, n: this.next ? this.next.d.n : this.seq }, [data.buffer]);
  }
}

registerProcessor("cs-modular", CsModular);
