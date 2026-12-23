import type { OnnxModel } from "../../shared/onnx";
import { Adam, Net, type Activation } from "./net";

export const NEURAL_FORMAT = "sonic-neural/1";
export const NEURAL_LIMITS = { fields: 64, examples: 5000, hidden: [1, 64], layers: [1, 3], epochs: [1, 5000], lr: [0.0001, 0.2] } as const;

/** Exemple : ce qui entre, et ce que le réseau doit répondre (clé = nom du champ, chemin pointé accepté). */
export type NeuralExample = { input: Record<string, number>; output: Record<string, number> };
/** Champ et étendue vue dans les exemples ; `min === max` : entrée jamais variée (ignorée) ou sortie constante. */
export type NeuralField = { name: string; min: number; max: number };
export type NeuralModel = {
  format: typeof NEURAL_FORMAT;
  activation: Activation;
  inputs: NeuralField[];
  outputs: NeuralField[];
  dims: number[];
  /** Poids de chaque couche (entrée × sortie, rangés par entrée), puis biais. */
  weights: number[][];
  biases: number[][];
};
export type NeuralSettings = { hiddenUnits: number; layers: number; activation: Activation; learningRate: number; epochs: number; seed: number };

/** Nombre fini, ou `NaN` (un texte numérique et un booléen sont acceptés ; vide, `null` et objet non). */
export function toNumber(v: unknown): number {
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : NaN;
  if (typeof v !== "string" || !v.trim()) return NaN;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

const own = (o: unknown, k: string): unknown => (o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k) ? (o as Record<string, unknown>)[k] : undefined);

/** Valeur d'un champ : clé exacte, sinon chemin pointé (`right.x`, `fingers.0`). */
export function readField(o: unknown, name: string): unknown {
  const direct = own(o, name);
  return direct !== undefined ? direct : name.split(".").reduce(own, o);
}

/** Copie de `base` où chaque champ (chemin pointé) est posé. Les clés `__proto__`… sont refusées. */
export function writeFields(base: unknown, values: Record<string, number>): Record<string, unknown> {
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object";
  const copy = (v: unknown): Record<string, unknown> => (Array.isArray(v) ? (v.slice() as unknown as Record<string, unknown>) : isObj(v) ? { ...v } : {});
  const root = copy(Array.isArray(base) ? {} : base);
  for (const [name, value] of Object.entries(values)) {
    const keys = name.split(".");
    if (!validName(name)) continue;
    let at = root;
    for (const k of keys.slice(0, -1)) at = at[k] = copy(own(at, k));
    at[keys[keys.length - 1]] = value;
  }
  return root;
}

const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
export const validName = (n: string): boolean => n.length > 0 && n.length <= 120 && !n.split(".").some((k) => !k || FORBIDDEN.has(k));

/** `"a, b.c"` → `["a", "b.c"]`, sans doublon. */
export function fieldNames(spec: string): string[] {
  return [...new Set(spec.split(",").map((s) => s.trim()).filter(validName))].slice(0, NEURAL_LIMITS.fields);
}

/** Champs numériques de premier niveau d'un objet (champs par défaut quand `inputs` / `outputs` est vide). */
export function numericKeys(o: unknown): string[] {
  if (!o || typeof o !== "object" || Array.isArray(o)) return [];
  return Object.entries(o).filter(([k, v]) => validName(k) && !Number.isNaN(toNumber(v))).map(([k]) => k).slice(0, NEURAL_LIMITS.fields);
}

export function pickNumbers(o: unknown, names: string[]): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const n of names) {
    const v = toNumber(readField(o, n));
    if (Number.isNaN(v)) return null;
    out[n] = v;
  }
  return out;
}

/**
 * Exemples venus de l'extérieur : `{ input: {…}, output: {…} }`, ou lignes à plat (`{ x, y, cutoff }`, CSV) où
 * les champs sont pris par leur nom. Une ligne incomplète est écartée.
 */
export function readExamples(rows: unknown[], inputs: string[], outputs: string[]): NeuralExample[] {
  const out: NeuralExample[] = [];
  for (const row of rows) {
    if (out.length >= NEURAL_LIMITS.examples) break;
    const nested = !!own(row, "input") && typeof own(row, "input") === "object";
    const i = nested ? own(row, "input") : row, o = nested ? own(row, "output") : row;
    const input = pickNumbers(i, inputs.length ? inputs : nested ? numericKeys(i) : []);
    const output = pickNumbers(o, outputs.length ? outputs : nested ? numericKeys(o) : []);
    if (input && output && Object.keys(input).length && Object.keys(output).length) out.push({ input, output });
  }
  return out;
}

function ranges(names: string[], rows: Record<string, number>[]): NeuralField[] {
  return names.map((name) => {
    let min = Infinity, max = -Infinity;
    for (const r of rows) { min = Math.min(min, r[name]); max = Math.max(max, r[name]); }
    return { name, min, max };
  });
}

/** Valeur ramenée à [-1, 1] sur l'étendue vue ; 0 si le champ n'a jamais varié. */
const scale = (f: NeuralField, v: number): number => (f.max > f.min ? (2 * (v - f.min)) / (f.max - f.min) - 1 : 0);
const unscale = (f: NeuralField, v: number): number => f.min + ((v + 1) / 2) * (f.max - f.min);

/** Réseau utilisable : poids et étendues des champs. */
export class Neural {
  constructor(readonly net: Net, readonly inputs: NeuralField[], readonly outputs: NeuralField[]) {}

  /** Réponse à une entrée. `margin` : dépassement permis hors de l'étendue apprise (0 = aucun, 0,5 = moitié en plus). */
  run(input: Record<string, number>, margin = 0): Record<string, number> {
    const x = Float64Array.from(this.inputs, (f) => scale(f, input[f.name]));
    const y = this.net.predictRaw(x, [0]);
    const lim = 1 + 2 * margin;
    return Object.fromEntries(this.outputs.map((f, i) => [f.name, unscale(f, Math.min(lim, Math.max(-lim, y[i])))]));
  }

  /** Nombre de poids et de biais. */
  get size(): number {
    return this.net.dims.slice(1).reduce((n, d, l) => n + d * (this.net.dims[l] + 1), 0);
  }

  toModel(): NeuralModel {
    const r = (v: number) => Number(v.toPrecision(7));
    return {
      format: NEURAL_FORMAT, activation: this.net.activation, inputs: this.inputs, outputs: this.outputs, dims: this.net.dims.slice(),
      weights: this.net.W.map((w) => Array.from(w, r)), biases: this.net.b.map((b) => Array.from(b, r)),
    };
  }

  /** Description ONNX : entrée `x` [N, entrées] et sortie `y` [N, sorties] dans les unités d'origine. */
  toOnnx(margin = 0, title = "Réseau"): OnnxModel {
    const { net, inputs, outputs } = this;
    const last = net.W.length - 1;
    const names = (f: NeuralField[]) => f.map((x) => x.name).join(", ");
    const varies = (f: NeuralField) => f.max > f.min;
    const nodes: OnnxModel["nodes"] = [
      { op: "Mul", inputs: ["x", "in_scale"], outputs: ["x1"] },
      { op: "Add", inputs: ["x1", "in_offset"], outputs: ["a"] },
    ];
    const tensors: NonNullable<OnnxModel["tensors"]> = [
      { name: "in_scale", shape: [inputs.length], data: inputs.map((f) => (varies(f) ? 2 / (f.max - f.min) : 0)) },
      { name: "in_offset", shape: [inputs.length], data: inputs.map((f) => (varies(f) ? -1 - (2 * f.min) / (f.max - f.min) : 0)) },
    ];
    let from = "a";
    net.W.forEach((w, l) => {
      tensors.push({ name: `w${l}`, shape: [net.dims[l], net.dims[l + 1]], data: Array.from(w) }, { name: `b${l}`, shape: [net.dims[l + 1]], data: Array.from(net.b[l]) });
      nodes.push({ op: "Gemm", inputs: [from, `w${l}`, `b${l}`], outputs: [`z${l}`] });
      from = `z${l}`;
      if (l < last) { nodes.push({ op: net.activation === "tanh" ? "Tanh" : "Relu", inputs: [from], outputs: [`a${l}`] }); from = `a${l}`; }
    });
    tensors.push(
      { name: "low", shape: [], data: [-1 - 2 * margin] }, { name: "high", shape: [], data: [1 + 2 * margin] },
      { name: "out_scale", shape: [outputs.length], data: outputs.map((f) => (f.max - f.min) / 2) },
      { name: "out_offset", shape: [outputs.length], data: outputs.map((f) => (f.max + f.min) / 2) },
    );
    nodes.push(
      { op: "Clip", inputs: [from, "low", "high"], outputs: ["y1"] },
      { op: "Mul", inputs: ["y1", "out_scale"], outputs: ["y2"] },
      { op: "Add", inputs: ["y2", "out_offset"], outputs: ["y"] },
    );
    return {
      name: "sonic_neural", doc: `${title}. Entrées x : ${names(inputs)}. Sorties y : ${names(outputs)}.`,
      inputs: [{ name: "x", shape: ["N", inputs.length] }], outputs: [{ name: "y", shape: ["N", outputs.length] }], tensors, nodes,
    };
  }
}

/** Valide un modèle venu d'un DataProvider ou d'un fichier ; lève une erreur lisible. */
export function loadNeural(raw: unknown): Neural {
  const m = raw as NeuralModel | null;
  if (!m || typeof m !== "object" || m.format !== NEURAL_FORMAT) throw new Error("format de modèle inconnu");
  if (m.activation !== "tanh" && m.activation !== "relu") throw new Error("activation inconnue");
  const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
  const fields = (f: unknown): f is NeuralField[] =>
    Array.isArray(f) && f.length > 0 && f.length <= NEURAL_LIMITS.fields && f.every((x) => x && typeof x.name === "string" && validName(x.name) && num(x.min) && num(x.max) && x.max >= x.min);
  if (!fields(m.inputs) || !fields(m.outputs)) throw new Error("champs du modèle invalides");
  const d = m.dims;
  if (!Array.isArray(d) || d.length < 2 || d.length > NEURAL_LIMITS.layers[1] + 2 || d.some((x) => !Number.isInteger(x) || x < 1 || x > NEURAL_LIMITS.fields)) throw new Error("architecture invalide");
  if (d[0] !== m.inputs.length || d[d.length - 1] !== m.outputs.length) throw new Error("architecture incohérente avec les champs");
  if (!Array.isArray(m.weights) || !Array.isArray(m.biases) || m.weights.length !== d.length - 1 || m.biases.length !== d.length - 1) throw new Error("poids invalides");
  const net = new Net(d.slice(), 1, m.activation);
  for (let l = 0; l < d.length - 1; l++) {
    const w = m.weights[l], b = m.biases[l];
    if (!Array.isArray(w) || !Array.isArray(b) || w.length !== d[l] * d[l + 1] || b.length !== d[l + 1] || !w.every(num) || !b.every(num)) throw new Error("poids invalides");
    net.W[l] = Float64Array.from(w);
    net.b[l] = Float64Array.from(b);
  }
  const copy = (f: NeuralField): NeuralField => ({ name: f.name, min: f.min, max: f.max });
  return new Neural(net, m.inputs.map(copy), m.outputs.map(copy));
}

const BATCH = 16;
/** Avec peu d'exemples, un passage ne ferait qu'un pas : une époque en fait au moins autant. */
const MIN_STEPS = 4;
/** Perte sous laquelle continuer n'apporte rien d'audible ni de visible. */
const GOOD_ENOUGH = 2e-5;

/** Apprentissage de plusieurs sorties continues, avancé une époque à la fois. */
export class NeuralTrainer {
  readonly neural: Neural;
  epoch = 0;
  /** Perte moyenne de la dernière époque. */
  loss = NaN;
  readonly curve: { epoch: number; loss: number }[] = [];
  private readonly adam: Adam;
  private readonly X: Float64Array;
  private readonly Y: Float64Array;
  private readonly order: number[];

  /** `from` : réseau dont repartir s'il a la même forme (l'apprentissage continue au lieu de recommencer). */
  constructor(examples: NeuralExample[], inputs: string[], outputs: string[], readonly settings: NeuralSettings, from?: Neural | null) {
    if (!inputs.length) throw new Error("aucune entrée : renseigner inputs");
    if (!outputs.length) throw new Error("aucune sortie : renseigner outputs");
    const rows = examples.filter((e) => pickNumbers(e.input, inputs) && pickNumbers(e.output, outputs));
    if (!rows.length) throw new Error("aucun exemple pour ces champs");
    const fin = ranges(inputs, rows.map((r) => r.input)), fout = ranges(outputs, rows.map((r) => r.output));
    const dims = [inputs.length, ...Array<number>(settings.layers).fill(settings.hiddenUnits), outputs.length];
    const net = new Net(dims, settings.seed, settings.activation);
    if (from && from.net.activation === net.activation && from.net.dims.join() === dims.join()) {
      net.W = from.net.W.map((w) => w.slice());
      net.b = from.net.b.map((b) => b.slice());
    }
    this.neural = new Neural(net, fin, fout);
    this.X = Float64Array.from(rows.flatMap((r) => fin.map((f) => scale(f, r.input[f.name]))));
    this.Y = Float64Array.from(rows.flatMap((r) => fout.map((f) => scale(f, r.output[f.name]))));
    const repeat = Math.max(1, Math.ceil((MIN_STEPS * BATCH) / rows.length));
    const all = rows.map((_, i) => i);
    this.order = rows.length >= MIN_STEPS * BATCH ? all : Array.from({ length: repeat }, () => all).flat();
    this.adam = new Adam(net, { task: "regression", lr: settings.learningRate, weightDecay: 1e-5, batch: BATCH, seed: settings.seed });
  }

  get done(): boolean {
    return this.epoch >= this.settings.epochs || this.loss < GOOD_ENOUGH;
  }

  step(): void {
    this.loss = this.adam.epoch(this.X, this.Y, this.order);
    if (!Number.isFinite(this.loss)) throw new Error("apprentissage instable : baisser learning-rate");
    this.epoch++;
    this.curve.push({ epoch: this.epoch, loss: this.loss });
    // Courbe bornée : au-delà de 200 points, un sur deux est retiré.
    if (this.curve.length > 200) for (let i = this.curve.length - 2; i > 0; i -= 2) this.curve.splice(i, 1);
  }

  /** Part de l'étendue des sorties bien rendue sur les exemples : 1 = exact (1 − écart moyen / étendue). */
  precision(): number {
    const n = this.X.length / this.neural.inputs.length;
    const out = this.neural.net.predictRaw(this.X, Array.from({ length: n }, (_, i) => i));
    let s = 0;
    for (let i = 0; i < out.length; i++) s += Math.abs(Math.min(1, Math.max(-1, out[i])) - this.Y[i]) / 2;
    return 1 - s / out.length;
  }
}
