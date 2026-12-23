import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { dp, set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { flag, ParamOverlay, readParams, realChanges, snapshot, type ParamSpecs } from "../../shared/live-params";
import type { Activation } from "./net";
import { NEURAL_LIMITS, NeuralTrainer, fieldNames, loadNeural, numericKeys, pickNumbers, readExamples, readField, toNumber, writeFields, type Neural, type NeuralExample } from "./neural-core";
import { rowsOf } from "./rows";

const tagName = "sonic-neural";

/** Réglages lus dans `control` et `params` (nom de propriété → validation). */
export const NEURAL_PARAMS: ParamSpecs = {
  hiddenUnits: { kind: "number", min: NEURAL_LIMITS.hidden[0], max: NEURAL_LIMITS.hidden[1], int: true },
  layers: { kind: "number", min: NEURAL_LIMITS.layers[0], max: NEURAL_LIMITS.layers[1], int: true },
  activation: { kind: "enum", values: ["tanh", "relu"] },
  learningRate: { kind: "number", min: NEURAL_LIMITS.lr[0], max: NEURAL_LIMITS.lr[1] },
  epochs: { kind: "number", min: NEURAL_LIMITS.epochs[0], max: NEURAL_LIMITS.epochs[1], int: true },
  seed: { kind: "number", min: -2147483648, max: 2147483647, int: true },
  smoothMs: { kind: "number", min: 0, max: 5000 },
  margin: { kind: "number", min: 0, max: 1 },
  sampleMs: { kind: "number", min: 10, max: 10000 },
};
const PATHS = ["inputFrom", "inputs", "when", "targetFrom", "outputs", "examples", "model", "control", "params", "outDataProvider"];
const COUNTERS = ["clear", "undo", "record", "reset", "train", "stop", "export"] as const;

export type NeuralState = {
  /** `empty` (ni exemple ni modèle), `ready` (exemples sans modèle), `training`, `done` (modèle prêt), `error`. */
  status: "empty" | "ready" | "training" | "done" | "error";
  error: string | null;
  /** Nombre d'exemples. */
  count: number;
  /** `1` si des exemples ont changé depuis le dernier apprentissage. */
  stale: 0 | 1;
  /** `1` si toutes les entrées sont là (et `when` vrai). */
  present: 0 | 1;
  playing: 0 | 1;
  recording: 0 | 1;
  epoch: number;
  epochs: number;
  progress: number;
  loss: number | null;
  /** Part de l'étendue des sorties bien rendue sur les exemples (0 à 1). */
  precision: number | null;
  curve: { epoch: number; loss: number }[];
  /** `active` à 0 : entrée jamais variée dans les exemples, donc sans effet. */
  inputs: { name: string; value: number | null; min: number; max: number; active: 0 | 1 }[];
  outputs: { name: string; value: number | null; min: number; max: number }[];
  /** Nombre de poids et de biais du modèle. */
  size: number;
  settings: Record<string, unknown>;
};

/**
 * Petit réseau de neurones à plusieurs sorties continues, appris **par l'exemple** dans la page : on montre une
 * entrée (une main, un curseur, un capteur, le niveau d'un son : tout champ numérique d'un DataProvider), on règle
 * les sorties voulues, `control.record` retient la paire. Le réseau relie ensuite les exemples et publie ses sorties
 * à chaque changement de l'entrée dans `out-data-provider`, prêtes à piloter un synthé, un shader, une scène.
 *
 * Tout passe par DataProvider : entrées, sorties visées, exemples et modèle (lus et écrits), réglages, commandes,
 * état, description ONNX. Rien ne quitte le navigateur.
 */
@customElement(tagName)
export class SonicNeural extends LitElement {
  /** DataProvider des entrées. Vide : chaque champ de `inputs` est un chemin complet (`main.right.x, souris.y`). */
  @property({ type: String, attribute: "input-from" }) inputFrom = "";
  /** Champs d'entrée séparés par des virgules, chemins pointés acceptés. Vide : ceux du premier exemple. */
  @property({ type: String }) inputs = "";
  /** Champ (même règle que `inputs`) à vrai quand l'entrée est valable, ex. `right.present`. */
  @property({ type: String }) when = "";
  /** DataProvider des valeurs voulues, lues à l'enregistrement d'un exemple (des curseurs…). */
  @property({ type: String, attribute: "target-from" }) targetFrom = "";
  @property({ type: String }) outputs = "";
  /** DataProvider où les sorties sont fusionnées (les autres clés restent). */
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  @property({ type: String, attribute: "state-provider" }) stateProvider = "";
  /** DataProvider des exemples, lu et écrit : `[{ input: {…}, output: {…} }]`, lignes à plat ou CSV acceptés. */
  @property({ type: String }) examples = "";
  /** DataProvider du modèle (JSON), lu et écrit. */
  @property({ type: String }) model = "";
  /** DataProvider recevant `{ name, onnx }` à chaque `control.export`, pour `sonic-media-download`. */
  @property({ type: String, attribute: "export-provider" }) exportProvider = "";
  /** Compteurs `record, undo, clear, train, stop, reset, export` ; `recording`, `play` (vrai / faux) ; réglages. */
  @property({ type: String }) control = "";
  @property({ type: String }) params = "";
  /** Clé de mémoire locale des exemples et du modèle. Vide : pas de sauvegarde. */
  @property({ type: String }) storage = "";
  /** Apprend dès que les exemples ou la forme du réseau changent. */
  @property({ type: Boolean, attribute: "auto-train" }) autoTrain = false;

  @property({ type: Number, attribute: "hidden-units" }) hiddenUnits = 16;
  @property({ type: Number }) layers = 1;
  @property({ type: String }) activation: Activation = "tanh";
  @property({ type: Number, attribute: "learning-rate" }) learningRate = 0.02;
  @property({ type: Number }) epochs = 400;
  @property({ type: Number }) seed = 1;
  /** Temps de glissement des sorties (ms). */
  @property({ type: Number, attribute: "smooth-ms" }) smoothMs = 0;
  /** Dépassement permis hors des valeurs montrées (0 : jamais ; 0,5 : moitié d'étendue en plus). */
  @property({ type: Number }) margin = 0;
  /** Écart entre deux exemples pendant `control.recording` (ms). */
  @property({ type: Number, attribute: "sample-ms" }) sampleMs = 100;

  private list: NeuralExample[] = [];
  private neural: Neural | null = null;
  private trainer: NeuralTrainer | null = null;
  private error: string | null = null;
  private stale = false;
  private playing = true;
  private recording = false;
  private stats: { epoch: number; loss: number | null; precision: number | null; curve: NeuralState["curve"] } = { epoch: 0, loss: null, precision: null, curve: [] };

  private inputValue: unknown = undefined;
  private absolute: Record<string, unknown> = {};
  private targetValue: unknown = undefined;
  private goal: Record<string, number> | null = null;
  private current: Record<string, number> | null = null;

  private unsubs: (() => void)[] = [];
  private triggers = new Map<string, CounterTrigger>();
  private overlay = new ParamOverlay(this);
  private fromControl: Record<string, unknown> = {};
  private fromParams: Record<string, unknown> = {};
  private sent: Record<string, string> = {};
  private exports = 0;
  private trainTimer = 0;
  private slideTimer = 0;
  private recordTimer = 0;
  private stateTimer = 0;
  private lastState = -Infinity;
  private lastSlide = 0;
  private pending = false;
  private writing = false;
  private starting = false;
  private seen = { shape: "", rate: "" };

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    if (this.hasUpdated) this.start();
  }

  disconnectedCallback(): void {
    this.unlisten();
    if (this.trainer) this.stale = true;
    this.halt();
    for (const t of [this.slideTimer, this.recordTimer, this.stateTimer]) clearTimeout(t);
    this.slideTimer = this.recordTimer = this.stateTimer = 0;
    this.recording = false;
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.overlay.guard(changed);
  }

  protected firstUpdated(): void { this.starting = true; this.start(); }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (!this.isConnected || this.starting) { this.starting = false; return; }
    const keys = realChanges(this, changed);
    if (keys.includes("storage")) this.loadStored();
    if (keys.some((k) => PATHS.includes(k))) this.listen();
    this.settingsChanged();
    if (keys.includes("margin") || keys.includes("smoothMs")) this.schedule();
    this.publish();
  }

  private start(): void {
    const stored = this.loadStored();
    // La mémoire locale prime sur la valeur de départ des DataProviders `examples` et `model`, et la remplace.
    if (stored) for (const k of ["examples", "model"] as const) if (this[k].trim()) this.sent[k] = JSON.stringify(plain(dp(this[k].trim()).get()));
    this.listen();
    this.seen = this.settingKeys();
    if (this.list.length && this.examples.trim() && (stored || !this.sent.examples)) {
      this.sent.examples = JSON.stringify(this.list);
      set(this.examples.trim(), plain(this.list));
    }
    this.changedModel();
    if (!this.neural && !this.trainer) this.maybeTrain();
    this.publish(true);
  }

  private settingKeys(): { shape: string; rate: string } {
    return { shape: [this.hiddenUnits, this.layers, this.activation, this.seed].join(), rate: [this.epochs, this.learningRate].join() };
  }

  /** Un modèle rechargé au démarrage n'est pas réappris : seul un vrai changement de réglage compte. */
  private settingsChanged(): void {
    const before = this.seen, now = (this.seen = this.settingKeys());
    if (before.shape !== now.shape) this.reshape();
    else if (before.rate !== now.rate) this.maybeTrain();
  }

  /* ---------------- API ---------------- */

  getState(): NeuralState { return this.buildState(); }

  /** Retient l'entrée et les sorties voulues du moment. Rend faux (avec `state.error`) si l'une manque. */
  record(): boolean {
    const names = this.names();
    const input = this.present() ? pickNumbers(this.source(), names.inputs) : null;
    const output = pickNumbers(this.targetValue, names.outputs);
    const why = !this.targetFrom.trim() ? "target-from manquant : où lire les sorties voulues ?"
      : !names.inputs.length || !input ? "exemple non retenu : entrée absente ou non numérique"
      : !names.outputs.length || !output ? "exemple non retenu : sortie voulue absente ou non numérique"
      : this.list.length >= NEURAL_LIMITS.examples ? `pas plus de ${NEURAL_LIMITS.examples} exemples` : null;
    if (why) { this.error = why; this.publish(); return false; }
    this.error = null;
    this.setExamples([...this.list, { input: input!, output: output! }]);
    return true;
  }

  /** Retire le dernier exemple. */
  undo(): void { if (this.list.length) this.setExamples(this.list.slice(0, -1)); }

  /** Efface les exemples et le modèle. */
  clear(): void { this.error = null; this.forget(); this.setExamples([]); }

  /** Oublie ce qui est appris, garde les exemples (et réapprend avec `auto-train`). */
  reset(): void { this.error = null; this.forget(); this.changedModel(); this.maybeTrain(); this.publish(); }

  /** Apprend, en repartant du modèle courant s'il a la même forme. */
  train(): void {
    this.halt();
    const n = this.names();
    try {
      this.trainer = new NeuralTrainer(this.list, n.inputs, n.outputs, {
        hiddenUnits: this.hiddenUnits, layers: this.layers, activation: this.activation, learningRate: this.learningRate, epochs: this.epochs, seed: this.seed,
      }, this.neural);
    } catch (e) { this.fail(e); return; }
    this.error = null;
    this.stale = false;
    this.stats = { epoch: 0, loss: null, precision: null, curve: [] };
    this.publish(true);
    this.tick(this.trainer);
  }

  /** Arrête l'apprentissage en gardant ce qui est appris. */
  stop(): void { if (this.trainer) this.finish(this.trainer); }

  /** Réponse du modèle à une entrée donnée, sans rien publier. */
  predict(input: Record<string, number>): Record<string, number> | null { return this.neural?.run(input, this.margin) ?? null; }

  /** Écrit la description ONNX du modèle dans `export-provider`. */
  exportOnnx(): boolean {
    if (!this.neural) { this.error = "rien à exporter : aucun modèle appris"; this.publish(); return false; }
    this.exports++;
    this.error = null;
    if (this.exportProvider.trim()) set(this.exportProvider.trim(), { name: "reseau", onnx: this.neural.toOnnx(this.margin, `sonic-neural, export ${this.exports}`) });
    this.publish();
    return true;
  }

  /* ---------------- écoute ---------------- */

  private unlisten(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
  }

  private on(path: string, handler: (v: unknown) => void): void {
    if (path.trim()) this.unsubs.push(listenDp(path.trim(), handler));
  }

  private listen(): void {
    this.unlisten();
    this.triggers.clear();
    this.inputValue = this.targetValue = undefined;
    this.absolute = {};
    this.goal = this.current = null;
    // Réglages d'abord (la forme du réseau en dépend), modèle en dernier : enregistré, il évite un réapprentissage.
    this.on(this.params, (v) => { this.fromParams = readParams(NEURAL_PARAMS, v); this.applySettings(); });
    if (!this.params.trim()) this.fromParams = {};
    if (!this.control.trim()) this.fromControl = {};
    this.on(this.control, (v) => this.onControl(v));
    this.applySettings();
    this.on(this.targetFrom, (v) => { this.targetValue = v; });
    if (this.inputFrom.trim()) this.on(this.inputFrom, (v) => { this.inputValue = v; this.schedule(); });
    else for (const name of new Set([...fieldNames(this.inputs), ...fieldNames(this.when)])) this.on(name, (v) => { this.absolute[name] = v; this.schedule(); });
    this.on(this.examples, (v) => this.onExamples(v));
    this.on(this.model, (v) => this.onModel(v));
  }

  private onControl(v: unknown): void {
    if (!v || typeof v !== "object") return;
    const c = v as Record<string, unknown>;
    this.fromControl = readParams(NEURAL_PARAMS, c);
    this.applySettings();
    const play = flag(c.play), rec = flag(c.recording);
    if (play !== undefined && play !== this.playing) { this.playing = play; this.current = null; this.schedule(); this.publish(); }
    if (rec !== undefined && rec !== this.recording) {
      this.recording = rec;
      clearTimeout(this.recordTimer);
      if (rec) this.recordLoop(); else this.publish();
    }
    for (const name of COUNTERS) {
      if (!(name in c)) continue;
      let t = this.triggers.get(name);
      if (!t) this.triggers.set(name, (t = new CounterTrigger()));
      if (!t.feed(c[name])) continue;
      if (name === "export") this.exportOnnx(); else this[name]();
    }
  }

  private recordLoop(): void {
    if (!this.recording) return;
    if (this.present()) this.record();
    this.recordTimer = window.setTimeout(() => this.recordLoop(), Math.max(10, this.sampleMs || 100));
  }

  private onExamples(v: unknown): void {
    if (this.sent.examples === JSON.stringify(v) || !(typeof v === "string" || Array.isArray(v))) return;
    let next: NeuralExample[];
    try {
      const { rows } = rowsOf(v);
      next = readExamples(rows, fieldNames(this.inputs), fieldNames(this.outputs));
      if (rows.length && !next.length) throw new Error("aucun exemple utilisable : champs inputs / outputs introuvables");
    } catch (e) { this.fail(e); return; }
    this.sent.examples = JSON.stringify(v);
    this.error = null;
    if (JSON.stringify(next) === JSON.stringify(this.list)) return;
    this.setExamples(next, false);
  }

  private onModel(v: unknown): void {
    if (!v || typeof v !== "object" || !("format" in v) || this.sent.model === JSON.stringify(v)) return;
    try { this.neural = loadNeural(v); } catch (e) { this.fail(e); return; }
    this.sent.model = JSON.stringify(v);
    this.halt();
    this.error = null;
    this.stale = false;
    this.stats = { epoch: 0, loss: null, precision: null, curve: [] };
    this.save();
    this.schedule();
    this.publish();
  }

  private applySettings(): void { this.overlay.set({ ...this.fromControl, ...this.fromParams }); }

  /* ---------------- exemples et apprentissage ---------------- */

  private names(): { inputs: string[]; outputs: string[] } {
    const first = this.list[0];
    const inputs = fieldNames(this.inputs), outputs = fieldNames(this.outputs);
    return {
      inputs: inputs.length ? inputs : first ? Object.keys(first.input) : numericKeys(this.inputValue),
      outputs: outputs.length ? outputs : first ? Object.keys(first.output) : numericKeys(this.targetValue),
    };
  }

  private setExamples(next: NeuralExample[], write = true): void {
    this.list = next;
    this.stale = true;
    if (!next.length) this.forget();
    if (write && this.examples.trim()) {
      this.sent.examples = JSON.stringify(next);
      set(this.examples.trim(), plain(next));
    }
    this.changedModel();
    this.maybeTrain();
    this.publish();
  }

  private forget(): void {
    this.halt();
    this.neural = null;
    this.goal = this.current = null;
    this.stats = { epoch: 0, loss: null, precision: null, curve: [] };
  }

  /** Réseau d'une autre forme : l'ancien ne vaut plus, sauf s'il n'y a pas d'exemples pour en refaire un. */
  private reshape(): void {
    if (!this.list.length) return;
    this.stale = true;
    if (this.autoTrain) { this.forget(); this.train(); }
  }

  private maybeTrain(): void { if (this.autoTrain && this.list.length) this.train(); }

  private tick(t: NeuralTrainer): void {
    this.trainTimer = window.setTimeout(() => {
      if (t !== this.trainer) return;
      const t0 = performance.now();
      try { do t.step(); while (!t.done && performance.now() - t0 < 8); } catch (e) { this.halt(); this.fail(e); return; }
      this.neural = t.neural; // le modèle répond déjà pendant qu'il apprend
      this.stats = { epoch: t.epoch, loss: t.loss, precision: t.precision(), curve: t.curve.slice() };
      this.schedule();
      if (t.done) this.finish(t); else { this.publish(); this.tick(t); }
    }, 0);
  }

  private finish(t: NeuralTrainer): void {
    this.halt();
    if (t.epoch) this.neural = t.neural; else this.stale = true;
    this.changedModel();
    this.schedule();
    this.publish(true);
  }

  private halt(): void { clearTimeout(this.trainTimer); this.trainer = null; }

  /** Publie le modèle (`null` s'il est oublié) et sauvegarde. */
  private changedModel(): void {
    const path = this.model.trim();
    if (path && !this.trainer) {
      const m = this.neural?.toModel() ?? null;
      const json = JSON.stringify(m);
      if (json !== (this.sent.model ?? "null")) { this.sent.model = json; set(path, m); }
    }
    this.save();
  }

  private fail(e: unknown): void { this.error = e instanceof Error ? e.message : "erreur inattendue"; this.publish(); }

  /* ---------------- sorties ---------------- */

  private source(): unknown { return this.inputFrom.trim() ? this.inputValue : this.absolute; }

  private present(): boolean {
    const w = this.when.trim();
    if (!w) return true;
    const v = readField(this.source(), w);
    return typeof v === "string" ? v !== "" && v !== "0" && v !== "false" : typeof v === "number" ? v !== 0 && !Number.isNaN(v) : v === true;
  }

  /** Regroupe les changements d'un même tour (plusieurs champs d'entrée écrits à la suite). */
  private schedule(): void {
    // `writing` : une sortie rebranchée sur une entrée ne se relance pas elle-même sans fin.
    if (this.pending || this.writing) return;
    this.pending = true;
    queueMicrotask(() => { this.pending = false; if (this.isConnected) this.compute(); });
  }

  private compute(): void {
    const n = this.neural;
    const input = n && this.present() ? pickNumbers(this.source(), n.inputs.map((f) => f.name)) : null;
    // Entrée perdue (main sortie du cadre) : la dernière réponse est gardée.
    if (n && input) {
      this.goal = n.run(input, this.margin);
      if (this.playing) this.slide();
    }
    this.publish();
  }

  /** Rejoint la réponse visée, d'un coup ou en `smooth-ms`. */
  private slide(): void {
    const goal = this.goal;
    if (!goal) return;
    if (!(this.smoothMs > 0)) { clearTimeout(this.slideTimer); this.slideTimer = 0; this.current = goal; this.write(); return; }
    if (this.slideTimer) return;
    if (!this.current) {
      const now = this.outDataProvider.trim() ? plain(dp(this.outDataProvider.trim()).get()) : null;
      this.current = Object.fromEntries(Object.entries(goal).map(([k, v]) => { const from = toNumber(readField(now, k)); return [k, Number.isNaN(from) ? v : from]; }));
    }
    this.lastSlide = performance.now();
    const step = () => {
      this.slideTimer = 0;
      const to = this.goal, from = this.current;
      if (!to || !from || !this.playing) return;
      const now = performance.now(), k = 1 - Math.exp((-3 * (now - this.lastSlide)) / Math.max(1, this.smoothMs));
      this.lastSlide = now;
      let moving = false;
      const next: Record<string, number> = {};
      for (const f of this.neural?.outputs ?? []) {
        const b = to[f.name], a = from[f.name] ?? b;
        const near = Math.abs(b - a) <= Math.max(1e-9, (f.max - f.min) * 1e-3);
        next[f.name] = near ? b : a + (b - a) * k;
        if (!near) moving = true;
      }
      this.current = next;
      this.write();
      this.publish();
      if (moving) this.slideTimer = window.setTimeout(step, 16);
    };
    this.slideTimer = window.setTimeout(step, 16);
  }

  private write(): void {
    const path = this.outDataProvider.trim();
    if (!path || !this.current) return;
    const before = plain(dp(path).get());
    const next = writeFields(before, this.current);
    if (JSON.stringify(next) !== JSON.stringify(before)) {
      this.writing = true;
      try { set(path, next); } finally { this.writing = false; }
    }
    this.dispatchEvent(new CustomEvent("neural-output", { detail: { ...this.current }, bubbles: true, composed: true }));
  }

  /* ---------------- état ---------------- */

  private buildState(): NeuralState {
    const names = this.names(), src = this.source(), on = this.present(), n = this.neural;
    const val = (v: unknown) => { const x = toNumber(v); return Number.isNaN(x) ? null : x; };
    const inputs = (n?.inputs ?? names.inputs.map((name) => ({ name, min: 0, max: 0 }))).map((f) => ({ ...f, value: val(readField(src, f.name)), active: (f.max > f.min ? 1 : 0) as 0 | 1 }));
    const epochs = this.epochs;
    return {
      status: this.error ? "error" : this.trainer ? "training" : n ? "done" : this.list.length ? "ready" : "empty",
      error: this.error, count: this.list.length, stale: this.stale && this.list.length ? 1 : 0,
      present: on && inputs.length > 0 && inputs.every((i) => i.value !== null) ? 1 : 0,
      playing: this.playing ? 1 : 0, recording: this.recording ? 1 : 0,
      epoch: this.stats.epoch, epochs, progress: this.trainer ? this.stats.epoch / epochs : n ? 1 : 0,
      loss: this.stats.loss, precision: this.stats.precision, curve: this.stats.curve, inputs,
      outputs: (n?.outputs ?? names.outputs.map((name) => ({ name, min: 0, max: 0 }))).map((f) => ({ ...f, value: this.current?.[f.name] ?? null })),
      size: n?.size ?? 0, settings: snapshot(this, NEURAL_PARAMS),
    };
  }

  /** L'état part au plus dix fois par seconde ; les sorties, elles, partent à chaque changement. */
  private publish(now = false): void {
    if (!this.isConnected) return;
    const wait = this.lastState + 100 - performance.now();
    if (!now && wait > 0) {
      if (!this.stateTimer) this.stateTimer = window.setTimeout(() => { this.stateTimer = 0; this.publish(true); }, wait);
      return;
    }
    clearTimeout(this.stateTimer);
    this.stateTimer = 0;
    this.lastState = performance.now();
    const state = this.buildState(), json = JSON.stringify(state);
    if (json === this.sent.state) return;
    this.sent.state = json;
    if (this.stateProvider.trim()) set(this.stateProvider.trim(), state);
    this.dispatchEvent(new CustomEvent("neural-state", { detail: state, bubbles: true, composed: true }));
  }

  /* ---------------- mémoire locale ---------------- */

  private storageKey(): string | null { const k = this.storage.trim(); return k ? `concorde-neural:${k}` : null; }

  /** Vrai si des exemples ou un modèle ont été retrouvés. */
  private loadStored(): boolean {
    const key = this.storageKey();
    if (!key) return false;
    try {
      const raw = JSON.parse(localStorage.getItem(key) ?? "null") as { examples?: unknown; model?: unknown } | null;
      if (!raw) return false;
      if (Array.isArray(raw.examples)) this.list = readExamples(raw.examples, fieldNames(this.inputs), fieldNames(this.outputs));
      if (raw.model) this.neural = loadNeural(raw.model);
      else this.stale = this.list.length > 0;
      return this.list.length > 0 || !!this.neural;
    } catch { return false; /* mémoire locale indisponible ou abîmée : on repart de zéro */ }
  }

  private save(): void {
    const key = this.storageKey();
    if (!key) return;
    try {
      if (!this.list.length && !this.neural) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify({ examples: this.list, model: this.neural?.toModel() ?? null }));
    } catch { /* quota ou mode privé : tout reste valable pour la session */ }
  }

  render() { return null; }
}

export default SonicNeural;
