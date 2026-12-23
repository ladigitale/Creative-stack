import { LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { set } from "@supersoniks/concorde/core/utils/PublisherProxy";
import { listenDp, plain } from "../../shared/audio/dp";
import { CounterTrigger } from "../../shared/media/control";
import { ParamOverlay, readParams, realChanges, snapshot, type ParamSpecs } from "../../shared/live-params";
import { CLUSTER_LIMITS, ClusterRun, encodeCluster, nearestRows, place, prepareCluster, type ClusterData, type ClusterResult, type ClusterStage } from "./cluster-core";
import { toNumber, type Row } from "./data";
import { rowsOf } from "./rows";

const tagName = "sonic-cluster";

/** Réglages lus dans `control` et `params` (nom de propriété → validation). */
export const CLUSTER_PARAMS: ParamSpecs = {
  fields: { kind: "string", max: 4000 },
  groups: { kind: "number", min: CLUSTER_LIMITS.groups[0], max: CLUSTER_LIMITS.groups[1], int: true },
  map: { kind: "enum", values: ["umap", "pca"] },
  neighbors: { kind: "number", min: CLUSTER_LIMITS.neighbors[0], max: CLUSTER_LIMITS.neighbors[1], int: true },
  spread: { kind: "number", min: 0, max: 1 },
  isolation: { kind: "number", min: 1, max: 100 },
  seed: { kind: "number", min: -2147483648, max: 2147483647, int: true },
  nearest: { kind: "number", min: 1, max: 50, int: true },
  reach: { kind: "number", min: 0, max: 2 },
};
const COMPUTED = ["fields", "groups", "map", "neighbors", "spread", "seed"];
const PATHS = ["dataProvider", "idField", "control", "params", "pointFrom", "inputFrom"];

/** Une ligne rangée : ses colonnes de `keep`, puis ces champs. */
export type ClusterItem = Record<string, unknown> & {
  id: string;
  /** Place sur la carte, 0 à 1 : ce qui se ressemble est proche. Les axes n'ont pas de sens propre. */
  x: number;
  y: number;
  /** 0 = le plus grand groupe. */
  group: number;
  /** 1 = comme ses voisins, 2 = deux fois plus à l'écart. */
  outlier: number;
  isolated: 0 | 1;
};

export type ClusterGroup = {
  group: number;
  count: number;
  /** Centre du groupe sur la carte. */
  x: number;
  y: number;
  /** Moyenne des colonnes numériques. */
  mean: Record<string, number>;
  /** Ce qui le distingue : écart à la moyenne générale, en écarts types, du plus marqué au moins marqué. */
  traits: { field: string; gap: number; mean: number }[];
};

export type ClusterState = {
  status: "empty" | "running" | "done" | "error";
  error: string | null;
  count: number;
  stage: ClusterStage["stage"] | null;
  progress: number;
  /** Colonnes prises en compte, et celles laissées de côté avec la raison. */
  fields: string[];
  ignored: { name: string; reason: string }[];
  groupCount: number;
  groups: ClusterGroup[];
  isolated: number;
  /** Netteté des groupes, −1 à 1 ; au-dessus de 0,5 ils sont bien séparés. */
  quality: number | null;
  settings: Record<string, unknown>;
};

export type ClusterNear = {
  /** Ligne la plus proche ; `null` si rien à portée. */
  id: string | null;
  /** Augmente à chaque changement de `id`, et quand `n` augmente dans `point-from` (même endroit frappé deux fois) : à brancher sur un `trigger`. */
  count: number;
  /** `[{ sample: id }]` : à brancher tel quel sur `events` de `sonic-sampler`. */
  events: { sample: string }[];
  group: number | null;
  distance: number | null;
  /** Place sur la carte : celle du point, ou celle estimée pour une ligne nouvelle (`input-from`). */
  x: number | null;
  y: number | null;
  outlier: number | null;
  isolated: 0 | 1;
  /** Lignes les plus proches, de la plus proche à la plus lointaine. */
  items: string[];
};

/**
 * Range des lignes **sans étiquettes** : ce qui se ressemble est regroupé et posé côte à côte sur une carte, ce qui ne
 * ressemble à rien est signalé. Sons décrits par `sonic-audio-describe`, clients, mesures, vecteurs d'images : toute
 * colonne de nombres ou de vecteurs. `point-from` rend la ligne la plus proche d'un point de la carte (doigt, main),
 * `input-from` situe une ligne nouvelle sans refaire le calcul. Tout se passe dans la page, par petites étapes.
 */
@customElement(tagName)
export class SonicCluster extends LitElement {
  /** Lignes `[{…}]`, `{ rows | items | data }` ou texte CSV. */
  @property({ type: String, attribute: "data-provider" }) dataProvider = "";
  /** Colonnes à comparer, avec un poids facultatif : `timbre*3, brightness`. Vide : toutes les colonnes de nombres et de vecteurs. */
  @property({ type: String }) fields = "";
  /** Colonne qui identifie une ligne (sinon son rang). Des identifiants stables gardent la carte en place quand des lignes arrivent. */
  @property({ type: String, attribute: "id-field" }) idField = "id";
  /** Colonnes recopiées dans la sortie. */
  @property({ type: String }) keep = "";
  @property({ type: String, attribute: "out-data-provider" }) outDataProvider = "";
  @property({ type: String, attribute: "state-provider" }) stateProvider = "";
  /** Compteurs `run`, `stop` ; et les réglages. */
  @property({ type: String }) control = "";
  @property({ type: String }) params = "";
  /** Point `{ x, y }` de la carte (0 à 1) dont on veut la ligne la plus proche. */
  @property({ type: String, attribute: "point-from" }) pointFrom = "";
  /** Ligne nouvelle à situer (mêmes colonnes que les données). */
  @property({ type: String, attribute: "input-from" }) inputFrom = "";
  /** Reçoit la réponse à `point-from` ou `input-from`. */
  @property({ type: String, attribute: "near-provider" }) nearProvider = "";

  /** Nombre de groupes ; 0 : choisi tout seul (8 au plus). */
  @property({ type: Number }) groups = 0;
  /** `umap` : garde les voisinages ; `pca` : projection simple, instantanée. */
  @property({ type: String }) map: "umap" | "pca" = "umap";
  @property({ type: Number }) neighbors = 12;
  /** Aération de la carte, 0 (grappes serrées) à 1. */
  @property({ type: Number }) spread = 0.3;
  /** Une ligne est isolée au-delà de cet écart à ses voisins. */
  @property({ type: Number }) isolation = 1.6;
  @property({ type: Number }) seed = 1;
  /** Nombre de lignes dans `items` de `near-provider`. */
  @property({ type: Number }) nearest = 5;
  /** Distance au-delà de laquelle `point-from` ne rend rien (2 : jamais). */
  @property({ type: Number }) reach = 2;

  private rows: Row[] = [];
  private ids: string[] = [];
  private data: ClusterData | null = null;
  private result: ClusterResult | null = null;
  private run_: ClusterRun | null = null;
  private places: { x: number; y: number }[] = [];
  private groupInfo: ClusterGroup[] = [];
  /** Dernières positions brutes et groupe par identifiant : la carte évolue sans tout chambouler. */
  private memory = new Map<string, [number, number, number]>();
  private error: string | null = null;
  private near: ClusterNear = { id: null, count: 0, events: [], group: null, distance: null, x: null, y: null, outlier: null, isolated: 0, items: [] };

  private overlay = new ParamOverlay(this);
  private fromControl: Record<string, unknown> = {};
  private fromParams: Record<string, unknown> = {};
  private triggers = { run: new CounterTrigger(), stop: new CounterTrigger() };
  private unsubs: (() => void)[] = [];
  private sent: Record<string, string> = {};
  private timer = 0;
  private lastOut = 0;
  private seen = "";
  /** Réglages de la carte en mémoire : s'ils changent, elle se reforme. */
  private shape = "";
  private strike = NaN;
  private point: unknown = null;
  private input: unknown = null;

  createRenderRoot(): HTMLElement | ShadowRoot { return this; }

  connectedCallback(): void {
    super.connectedCallback();
    this.style.display = "none";
    if (this.hasUpdated) this.listen();
  }

  disconnectedCallback(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [];
    // Calcul interrompu : à refaire au retour dans la page.
    if (this.run_ || this.timer) delete this.sent.data;
    this.halt();
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<PropertyKey, unknown>): void {
    super.willUpdate(changed);
    this.overlay.guard(changed);
  }

  protected updated(changed: Map<PropertyKey, unknown>): void {
    if (!this.isConnected) return;
    const keys = realChanges(this, changed);
    if (keys.some((k) => PATHS.includes(k)) || !this.unsubs.length) { this.listen(); return; }
    const now = this.settingsKey();
    if (now !== this.seen) this.schedule();
    else if (keys.some((k) => ["keep", "isolation", "outDataProvider", "stateProvider"].includes(k))) { this.write(); this.publish(); }
    if (keys.includes("nearest") || keys.includes("reach")) this.locate();
  }

  private settingsKey(): string { return JSON.stringify(COMPUTED.map((k) => (this as unknown as Record<string, unknown>)[k])); }

  /* ---------------- API ---------------- */

  getState(): ClusterState { return this.buildState(); }
  getItems(): ClusterItem[] { return this.items(); }

  /** Refait le calcul depuis zéro (carte comprise). */
  run(): void { this.memory.clear(); this.compute(); }

  /** Arrête la carte où elle en est. */
  stop(): void { if (this.run_) { this.halt(); this.settle(); } }

  /* ---------------- écoute ---------------- */

  private listen(): void {
    for (const u of this.unsubs) u();
    this.unsubs = [() => {}];
    this.triggers = { run: new CounterTrigger(), stop: new CounterTrigger() };
    this.fromControl = this.fromParams = {};
    this.point = this.input = null;
    const on = (path: string, handler: (v: unknown) => void) => { if (path.trim()) this.unsubs.push(listenDp(path.trim(), handler)); };
    const apply = () => this.overlay.set({ ...this.fromControl, ...this.fromParams });
    on(this.params, (v) => { this.fromParams = readParams(CLUSTER_PARAMS, v); apply(); });
    on(this.control, (v) => {
      const c = v && typeof v === "object" ? (v as Record<string, unknown>) : {};
      this.fromControl = readParams(CLUSTER_PARAMS, c);
      apply();
      for (const name of ["run", "stop"] as const) if (name in c && this.triggers[name].feed(c[name])) this[name]();
    });
    apply();
    on(this.dataProvider, (v) => this.onData(v));
    on(this.pointFrom, (v) => { this.point = v; this.locate(); });
    on(this.inputFrom, (v) => { this.input = v; this.locate(); });
    this.publish();
  }

  private onData(v: unknown): void {
    const json = JSON.stringify(v ?? null) + this.idField;
    if (json === this.sent.data) return;
    this.sent.data = json;
    try { this.rows = v === null || v === undefined || v === "" ? [] : rowsOf(v).rows; } catch (e) {
      this.rows = [];
      this.fail(e);
      return;
    }
    const used = new Set<string>();
    this.ids = this.rows.map((r, i) => {
      const own = r[this.idField], base = own === undefined || own === null || own === "" ? String(i) : String(own);
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}#${n}`;
      used.add(id);
      return id;
    });
    this.schedule();
  }

  /** Plusieurs réglages ou lignes changés à la suite : un seul calcul. */
  private schedule(): void {
    this.halt();
    this.seen = this.settingsKey();
    this.timer = window.setTimeout(() => this.compute(), 30);
  }

  private halt(): void { clearTimeout(this.timer); this.timer = 0; this.run_ = null; }

  private fail(e: unknown): void {
    this.halt();
    this.error = e instanceof Error ? e.message : "erreur inattendue";
    this.data = this.result = null;
    this.places = [];
    this.groupInfo = [];
    this.write();
    this.locate();
    this.publish();
  }

  /* ---------------- calcul ---------------- */

  private compute(): void {
    this.halt();
    this.seen = this.settingsKey();
    this.error = null;
    const before = new Map([...this.memory].map(([id, m]) => [id, m[2]]));
    try { this.data = prepareCluster(this.rows, this.fields, this.idField); } catch (e) { this.fail(e); return; }
    const known = new Float64Array(this.rows.length * 2);
    this.ids.forEach((id, i) => { const p = this.memory.get(id); known[i * 2] = p?.[0] ?? NaN; known[i * 2 + 1] = p?.[1] ?? NaN; });
    const shape = [this.fields, this.map, this.neighbors, this.spread, this.seed].join("|"), reshape = shape !== this.shape;
    this.shape = shape;
    const run = new ClusterRun(this.data, { groups: this.groups, map: this.map, neighbors: this.neighbors, spread: this.spread, seed: this.seed, reshape }, this.memory.size ? known : null);
    this.run_ = run;
    this.publish();
    const tick = () => {
      this.timer = 0;
      if (this.run_ !== run) return;
      const t0 = performance.now();
      try { do run.step(); while (!run.done && performance.now() - t0 < 10); } catch (e) { this.fail(e); return; }
      if (run.stage.stage === "map" || run.done) {
        if (this.result !== run.result) { this.result = run.result; this.sameNames(before); }
        if (run.done) { this.run_ = null; this.settle(); return; }
        if (performance.now() - this.lastOut > 80) this.show();
      }
      this.publish();
      this.timer = window.setTimeout(tick, 0);
    };
    this.timer = window.setTimeout(tick, 0);
  }

  /** Un groupe garde son numéro (donc sa couleur) d'un calcul à l'autre quand la plupart de ses lignes y restent. */
  private sameNames(before: Map<string, number>): void {
    const r = this.result!, d = this.data!;
    if (!before.size || r.k < 2) return;
    const votes: { from: number; to: number; n: number }[] = [];
    r.group.forEach((g, i) => {
      const was = before.get(this.ids[i]);
      if (was === undefined || was >= r.k) return;
      const v = votes.find((o) => o.from === g && o.to === was);
      if (v) v.n++; else votes.push({ from: g, to: was, n: 1 });
    });
    const to = new Array<number>(r.k).fill(-1);
    for (const v of votes.sort((a, b) => b.n - a.n)) if (to[v.from] < 0 && !to.includes(v.to)) to[v.from] = v.to;
    for (let g = 0; g < r.k; g++) if (to[g] < 0) to[g] = to.includes(g) ? to.map((_, i) => i).find((i) => !to.includes(i))! : g;
    const centers = r.centers.slice();
    to.forEach((t, g) => r.centers.set(centers.subarray(g * d.dim, (g + 1) * d.dim), t * d.dim));
    r.group = r.group.map((g) => to[g]);
  }

  private show(): void {
    this.lastOut = performance.now();
    this.places = place(this.result!.pos);
    this.describe();
    this.write();
    this.locate();
  }

  private settle(): void {
    if (this.result) {
      this.show();
      const p = this.result.pos;
      this.memory = new Map(this.ids.map((id, i) => [id, [p[i * 2], p[i * 2 + 1], this.result!.group[i]]]));
    }
    this.publish();
  }

  private describe(): void {
    const r = this.result!, nums = this.data!.fields.filter((f) => f.kind === "num");
    this.groupInfo = Array.from({ length: r.k }, (_, group) => {
      const idx = [...r.group.keys()].filter((i) => r.group[i] === group), avg = (f: (i: number) => number) => idx.reduce((s, i) => s + f(i), 0) / Math.max(1, idx.length);
      const mean: Record<string, number> = {}, traits: ClusterGroup["traits"] = [];
      for (const f of nums) {
        const vals = idx.map((i) => toNumber(this.rows[i][f.name])).filter((v) => !Number.isNaN(v));
        if (!vals.length) continue;
        const m = vals.reduce((s, v) => s + v, 0) / vals.length, gap = (m - f.mean[0]) / f.std;
        mean[f.name] = Number(m.toPrecision(6));
        if (Math.abs(gap) >= 0.5) traits.push({ field: f.name, gap: Number(gap.toFixed(2)), mean: mean[f.name] });
      }
      traits.sort((a, b) => Math.abs(b.gap) - Math.abs(a.gap));
      return { group, count: idx.length, x: Number(avg((i) => this.places[i].x).toFixed(4)), y: Number(avg((i) => this.places[i].y).toFixed(4)), mean, traits: traits.slice(0, 5) };
    });
  }

  private items(): ClusterItem[] {
    const r = this.result;
    if (!r || this.places.length !== this.ids.length || r.group.length !== this.ids.length) return [];
    const keep = this.keep.split(",").map((s) => s.trim()).filter(Boolean);
    return this.ids.map((id, i) => ({
      ...Object.fromEntries(keep.filter((k) => Object.prototype.hasOwnProperty.call(this.rows[i], k)).map((k) => [k, this.rows[i][k]])),
      id, ...this.places[i], group: r.group[i], outlier: Number(r.outlier[i].toFixed(3)), isolated: r.outlier[i] > this.isolation ? 1 : 0,
    }));
  }

  /* ---------------- situer un point ou une ligne nouvelle ---------------- */

  private locate(): void {
    const path = this.nearProvider.trim();
    if (!path) return;
    const none: ClusterNear = { ...this.near, id: null, events: [], group: null, distance: null, x: null, y: null, outlier: null, isolated: 0, items: [] };
    const next = (this.inputFrom.trim() ? this.nearInput() : this.nearPoint()) ?? none;
    const n = toNumber((this.point as { n?: unknown } | null)?.n), again = n > this.strike;
    this.strike = n;
    next.events = next.id === null ? [] : [{ sample: next.id }];
    next.count = this.near.count + (next.id !== null && (again || next.id !== this.near.id) ? 1 : 0);
    if (JSON.stringify(next) === JSON.stringify(this.near)) return;
    this.near = next;
    set(path, plain(next));
  }

  private ready(): boolean { return !!this.result && this.ids.length > 0 && this.places.length === this.ids.length; }

  private nearPoint(): ClusterNear | null {
    const p = this.point as { x?: unknown; y?: unknown } | null, x = toNumber(p?.x), y = toNumber(p?.y);
    if (!this.ready() || Number.isNaN(x) || Number.isNaN(y)) return null;
    const flat = new Float64Array(this.places.length * 2);
    this.places.forEach((q, i) => { flat[i * 2] = q.x; flat[i * 2 + 1] = q.y; });
    const best = nearestRows(flat, this.places.length, 2, Float64Array.of(x, y), 0, this.nearest);
    if (best[0].d > this.reach) return null;
    const i = best[0].i, out = this.result!.outlier[i];
    return { id: this.ids[i], count: 0, events: [], group: this.result!.group[i], distance: Number(best[0].d.toFixed(4)), x, y, outlier: Number(out.toFixed(3)), isolated: out > this.isolation ? 1 : 0, items: best.map((b) => this.ids[b.i]) };
  }

  private nearInput(): ClusterNear | null {
    const d = this.data, r = this.result, row = this.input;
    if (!this.ready() || !d || !r || d.n !== this.ids.length || !row || typeof row !== "object" || Array.isArray(row)) return null;
    const q = new Float64Array(d.dim);
    if (!encodeCluster(d.fields, row as Row, q)) return null;
    const best = nearestRows(d.X, d.n, d.dim, q, 0, Math.max(this.nearest, Math.min(d.n, this.neighbors)));
    // Place : moyenne des voisins, les plus proches comptant le plus.
    const w = best.map((b) => 1 / (b.d + 1e-6) ** 2), sum = w.reduce((s, v) => s + v, 0);
    const at = (c: "x" | "y") => Number((best.reduce((s, b, i) => s + this.places[b.i][c] * w[i], 0) / sum).toFixed(4));
    const group = nearestRows(r.centers, r.k, d.dim, q, 0, 1)[0].i;
    // Isolement : distance aux voisins rapportée à celle qu'ils ont entre eux.
    const mean = (l: { d: number }[]) => l.reduce((s, b) => s + b.d, 0) / Math.max(1, l.length), k = Math.min(d.n - 1, this.neighbors);
    const usual = k > 0 ? best.slice(0, 5).reduce((s, b) => s + mean(nearestRows(d.X, d.n, d.dim, d.X, b.i * d.dim, k, b.i)), 0) / Math.min(5, best.length) : 0;
    const outlier = usual > 1e-9 ? mean(best.slice(0, k)) / usual : 1;
    return { id: this.ids[best[0].i], count: 0, events: [], group, distance: Number(best[0].d.toFixed(4)), x: at("x"), y: at("y"), outlier: Number(outlier.toFixed(3)), isolated: outlier > this.isolation ? 1 : 0, items: best.slice(0, this.nearest).map((b) => this.ids[b.i]) };
  }

  /* ---------------- sorties ---------------- */

  private write(): void {
    const items = this.items(), json = JSON.stringify(items) + this.outDataProvider;
    if (json === this.sent.items) return;
    this.sent.items = json;
    if (this.outDataProvider.trim()) set(this.outDataProvider.trim(), plain(items));
  }

  private buildState(): ClusterState {
    const r = this.result, run = this.run_, ready = !!r && this.places.length > 0;
    return {
      status: this.error ? "error" : run || this.timer ? "running" : this.rows.length ? "done" : "empty",
      error: this.error, count: this.rows.length, stage: run?.stage.stage ?? null, progress: run ? Number(run.stage.progress.toFixed(2)) : this.rows.length ? 1 : 0,
      fields: this.data?.fields.map((f) => f.name) ?? [], ignored: this.data?.ignored ?? [],
      groupCount: ready ? r.k : 0, groups: ready ? this.groupInfo : [],
      isolated: ready ? r.outlier.reduce((s, v) => s + (v > this.isolation ? 1 : 0), 0) : 0,
      quality: ready && r.quality !== null ? Number(r.quality.toFixed(3)) : null, settings: snapshot(this, CLUSTER_PARAMS),
    };
  }

  private lastState = 0;
  private publish(): void {
    if (!this.isConnected) return;
    // Pendant le calcul, l'état avance au plus dix fois par seconde ; la fin part toujours.
    if (this.run_ && performance.now() - this.lastState < 100) return;
    this.lastState = performance.now();
    const state = this.buildState(), json = JSON.stringify(state) + this.stateProvider;
    if (json === this.sent.state) return;
    this.sent.state = json;
    if (this.stateProvider.trim()) set(this.stateProvider.trim(), plain(state));
    this.dispatchEvent(new CustomEvent("cluster-state", { detail: state, bubbles: true, composed: true }));
  }

  render() { return null; }
}

export default SonicCluster;
